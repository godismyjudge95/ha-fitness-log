"""Date-keyed store for daily fitness records, food ideas, and workouts."""

from __future__ import annotations

from collections.abc import Callable
from copy import deepcopy
from datetime import date
from typing import Any

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import STORAGE_KEY, STORAGE_VERSION
from .tap import empty_day, isoformat, parse_iso_datetime, time_in_bed_min

type Days = dict[str, dict[str, Any]]

_EMPTY: dict[str, Any] = {"days": {}, "ideas": None, "workouts": []}


def _normalize_day(record: dict[str, Any]) -> dict[str, Any]:
    """Keep only known fields and recompute time in bed when both times exist."""
    out = {k: v for k, v in record.items() if v is not None}
    if "date" in out and not isinstance(out["date"], str):
        out["date"] = str(out["date"])
    bedtime = parse_iso_datetime(out["bedtime"]) if isinstance(out.get("bedtime"), str) else None
    wake = parse_iso_datetime(out["wake"]) if isinstance(out.get("wake"), str) else None
    if bedtime is not None:
        out["bedtime"] = isoformat(bedtime)
    if wake is not None:
        out["wake"] = isoformat(wake)
    if bedtime is not None or wake is not None:
        minutes = time_in_bed_min(bedtime, wake)
        if minutes is None:
            out.pop("time_in_bed_min", None)
        else:
            out["time_in_bed_min"] = minutes
    return out


class FitnessStore:
    """One record per local calendar date, plus ideas and workouts."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._days: Days = {}
        self._ideas: dict[str, Any] | None = None
        self._workouts: list[dict[str, Any]] = []
        self._listeners: list[Callable[[], None]] = []

    async def async_load(self) -> None:
        """Restore from disk."""
        data = await self._store.async_load() or {}
        raw_days = data.get("days") or {}
        self._days = {
            key: _normalize_day(dict(value))
            for key, value in raw_days.items()
            if isinstance(value, dict)
        }
        ideas = data.get("ideas")
        self._ideas = dict(ideas) if isinstance(ideas, dict) else None
        workouts = data.get("workouts") or []
        self._workouts = [dict(item) for item in workouts if isinstance(item, dict)]

    async def async_save(self) -> None:
        """Write the store to disk."""
        await self._store.async_save(
            {"days": self._days, "ideas": self._ideas, "workouts": self._workouts}
        )

    @callback
    def async_add_listener(self, listener: Callable[[], None]) -> CALLBACK_TYPE:
        """Call `listener` after a write."""
        self._listeners.append(listener)
        return lambda: self._listeners.remove(listener)

    def _changed(self) -> None:
        for listener in list(self._listeners):
            listener()

    def get(self, day: date) -> dict[str, Any]:
        """Return a copy of the day record, or an empty one."""
        key = day.isoformat()
        if key in self._days:
            return deepcopy(self._days[key])
        return empty_day(day)

    def has(self, day: date) -> bool:
        """True when this date has a stored record."""
        return day.isoformat() in self._days

    def put(self, record: dict[str, Any]) -> dict[str, Any]:
        """Replace the record for record['date']. Returns the stored copy."""
        key = record["date"]
        stored = _normalize_day(record)
        stored["date"] = key
        if _is_empty_day(stored):
            self._days.pop(key, None)
            self._changed()
            return empty_day(date.fromisoformat(key))
        self._days[key] = stored
        self._changed()
        return deepcopy(stored)

    def days_between(self, start: date, end: date) -> list[dict[str, Any]]:
        """Stored records from start to end inclusive, oldest first."""
        out: list[dict[str, Any]] = []
        for key in sorted(self._days):
            if start.isoformat() <= key <= end.isoformat():
                out.append(deepcopy(self._days[key]))
        return out

    def all_days(self) -> list[dict[str, Any]]:
        """Every stored day, oldest first."""
        return [deepcopy(self._days[key]) for key in sorted(self._days)]

    def latest_weight(self) -> dict[str, Any] | None:
        """The newest day that has a weight, or None."""
        for key in sorted(self._days, reverse=True):
            record = self._days[key]
            if record.get("weight_lbs") is not None:
                return deepcopy(record)
        return None

    def first_weight(self) -> dict[str, Any] | None:
        """The oldest day that has a weight, or None."""
        for key in sorted(self._days):
            record = self._days[key]
            if record.get("weight_lbs") is not None:
                return deepcopy(record)
        return None

    def ideas(self) -> dict[str, Any] | None:
        """The last food-ideas snapshot."""
        return deepcopy(self._ideas) if self._ideas else None

    def set_ideas(self, markdown: str, updated: str | None = None) -> dict[str, Any]:
        """Replace the food-ideas snapshot."""
        self._ideas = {"markdown": markdown, "updated": updated}
        self._changed()
        return deepcopy(self._ideas)

    def workouts(self) -> list[dict[str, Any]]:
        """The workout list."""
        return deepcopy(self._workouts)

    def set_workouts(self, items: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Replace the workout list."""
        self._workouts = [dict(item) for item in items]
        self._changed()
        return deepcopy(self._workouts)


def _is_empty_day(record: dict[str, Any]) -> bool:
    """True when the record has no fields besides date."""
    return all(key == "date" for key in record)
