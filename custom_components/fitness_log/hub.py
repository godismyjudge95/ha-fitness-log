"""Runtime data for one Fitness Log config entry."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import date, datetime, time
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.util import dt as dt_util

from .burn import BodyProfile
from .coaching_store import CoachingStore
from .const import (
    CONF_ACTIVITY,
    CONF_BIRTH_DATE,
    CONF_CALORIE_BUDGET,
    CONF_DAY_START,
    CONF_FIBER_GOAL,
    CONF_GOAL_DATE,
    CONF_GOAL_WEIGHT,
    CONF_HEIGHT_IN,
    CONF_NOTIFY,
    CONF_PROTEIN_GOAL,
    CONF_QUIET_GOAL_MIN,
    CONF_SEX,
    CONF_START_WEIGHT,
    CONF_STEPS_ENTITY,
    CONF_WAKE_GRACE_MIN,
    CONF_WAKE_TARGET,
    DEFAULT_ACTIVITY,
    DEFAULT_CALORIE_BUDGET,
    DEFAULT_DAY_START,
    DEFAULT_FIBER_GOAL,
    DEFAULT_HABITS_START,
    DEFAULT_PROTEIN_GOAL,
    DEFAULT_QUIET_GOAL_MIN,
    DEFAULT_WAKE_GRACE_MIN,
    DEFAULT_WAKE_TARGET,
    DOMAIN,
    SIGNAL_UPDATED,
)
from .food_store import FoodCatalog
from .progress import habits_start
from .store import FitnessStore
from .tap import parse_date, parse_hhmm

type FitnessLogConfigEntry = ConfigEntry[FitnessLog]


@dataclass(frozen=True)
class FitnessOptions:
    """Resolved options with defaults."""

    wake_target: time
    wake_grace_min: int
    quiet_goal_min: int
    calorie_budget: int
    protein_goal: int
    fiber_goal: int
    day_start: time
    start_weight: float | None
    goal_weight: float | None
    goal_date: date | None
    notify: str | None
    steps_entity: str | None
    habits_from: date
    profile: BodyProfile | None


def _profile(raw: Any) -> BodyProfile | None:
    """Body profile for the burn formula, or None until height, birth date, and sex are set."""
    height = raw.get(CONF_HEIGHT_IN)
    sex = raw.get(CONF_SEX)
    try:
        birth = parse_date(raw[CONF_BIRTH_DATE]) if raw.get(CONF_BIRTH_DATE) else None
    except ValueError:
        birth = None
    if not height or birth is None or sex not in ("male", "female"):
        return None
    return BodyProfile(
        height_in=float(height),
        birth_date=birth,
        sex=sex,
        activity=float(raw.get(CONF_ACTIVITY) or DEFAULT_ACTIVITY),
    )


def options_from_entry(entry: ConfigEntry) -> FitnessOptions:
    """Read options, filling defaults for missing keys."""
    raw = entry.options
    goal_date_raw = raw.get(CONF_GOAL_DATE)
    try:
        goal_date = parse_date(goal_date_raw) if goal_date_raw else None
    except ValueError:
        goal_date = None
    start_weight = raw.get(CONF_START_WEIGHT)
    goal_weight = raw.get(CONF_GOAL_WEIGHT)
    return FitnessOptions(
        wake_target=parse_hhmm(raw.get(CONF_WAKE_TARGET, DEFAULT_WAKE_TARGET), DEFAULT_WAKE_TARGET),
        wake_grace_min=int(raw.get(CONF_WAKE_GRACE_MIN, DEFAULT_WAKE_GRACE_MIN)),
        quiet_goal_min=int(raw.get(CONF_QUIET_GOAL_MIN, DEFAULT_QUIET_GOAL_MIN)),
        calorie_budget=int(raw.get(CONF_CALORIE_BUDGET, DEFAULT_CALORIE_BUDGET)),
        protein_goal=int(raw.get(CONF_PROTEIN_GOAL, DEFAULT_PROTEIN_GOAL)),
        fiber_goal=int(raw.get(CONF_FIBER_GOAL, DEFAULT_FIBER_GOAL)),
        day_start=parse_hhmm(raw.get(CONF_DAY_START, DEFAULT_DAY_START), DEFAULT_DAY_START),
        start_weight=float(start_weight) if start_weight not in (None, "") else None,
        goal_weight=float(goal_weight) if goal_weight not in (None, "") else None,
        goal_date=goal_date,
        notify=raw.get(CONF_NOTIFY) or None,
        steps_entity=raw.get(CONF_STEPS_ENTITY) or None,
        habits_from=habits_start(raw.get("habits_start", DEFAULT_HABITS_START)),
        profile=_profile(raw),
    )


class FitnessLog:
    """Store, options, and listeners for the integration."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.store = FitnessStore(hass)
        self.catalog = FoodCatalog(hass)
        self.coaching = CoachingStore(hass)
        self._listeners: list[Callable[[], None]] = []

    @property
    def options(self) -> FitnessOptions:
        return options_from_entry(self.entry)

    async def async_load(self) -> None:
        await self.store.async_load()
        await self.catalog.async_load()
        await self.coaching.async_load()

    @callback
    def async_add_listener(self, listener: Callable[[], None]) -> CALLBACK_TYPE:
        self._listeners.append(listener)
        return lambda: self._listeners.remove(listener)

    @callback
    def async_notify(self) -> None:
        for listener in list(self._listeners):
            listener()
        async_dispatcher_send(self.hass, SIGNAL_UPDATED)

    def today(self, now: datetime | None = None) -> date:
        """Logical fitness date for now."""
        from .tap import logical_date

        stamp = now or dt_util.now()
        return logical_date(stamp, self.options.day_start)

    def today_record(self, now: datetime | None = None) -> dict[str, Any]:
        return self.store.get(self.today(now))

    def device_info(self) -> DeviceInfo:
        return DeviceInfo(
            identifiers={(DOMAIN, self.entry.entry_id)},
            name="Fitness log",
            manufacturer="Fitness Log",
        )
