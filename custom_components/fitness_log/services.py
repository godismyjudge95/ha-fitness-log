"""Services: tap, set_day, import_days, get_days, set_ideas, set_workouts."""

from __future__ import annotations

from typing import Any

from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util
import voluptuous as vol

from .coaching_services import async_register_coaching_services
from .const import (
    DOMAIN,
    EVENT_TAP,
    IDEA_TAGS,
    MAX_GET_DAYS,
    SERVICE_GET_DAYS,
    SERVICE_IMPORT_DAYS,
    SERVICE_SET_DAY,
    SERVICE_SET_IDEAS,
    SERVICE_SET_WORKOUTS,
    SERVICE_TAP,
    STEPS_MERGE_FORCE,
    STEPS_MERGE_MAX,
    TAP_EVENTS,
)
from .food_services import async_register_food_services
from .hub import FitnessLog, FitnessLogConfigEntry
from .statistics import import_days
from .tap import apply_tap, derived_fields, parse_date, parse_iso_datetime
from .validate import DayValidationError, merge_day, require_date

TAP_SCHEMA = vol.Schema(
    {
        vol.Required("event"): vol.In(TAP_EVENTS),
        vol.Optional("minutes"): vol.All(vol.Coerce(int), vol.Range(min=1, max=240)),
        vol.Optional("at"): cv.string,
    }
)
SET_DAY_SCHEMA = vol.Schema({vol.Required("date"): cv.string}, extra=vol.ALLOW_EXTRA)
GET_DAYS_SCHEMA = vol.Schema(
    {vol.Required("start_date"): cv.string, vol.Required("end_date"): cv.string}
)
IMPORT_SCHEMA = vol.Schema({vol.Required("days"): vol.All(list, [dict])})
IDEA_ITEM_SCHEMA = vol.Schema(
    {
        vol.Required("text"): cv.string,
        vol.Optional("tag"): vol.In(IDEA_TAGS),
        vol.Optional("calories"): vol.All(vol.Coerce(int), vol.Range(min=0)),
        vol.Optional("protein_g"): vol.All(vol.Coerce(float), vol.Range(min=0)),
    }
)
IDEAS_SCHEMA = vol.All(
    vol.Schema(
        {
            vol.Optional("title"): cv.string,
            vol.Optional("note"): cv.string,
            vol.Optional("meals"): [
                vol.Schema(
                    {vol.Required("name"): cv.string, vol.Required("items"): [IDEA_ITEM_SCHEMA]}
                )
            ],
            vol.Optional("markdown"): cv.string,
            vol.Optional("updated"): cv.string,
        }
    ),
    cv.has_at_least_one_key("meals", "markdown"),
)
WORKOUTS_SCHEMA = vol.Schema({vol.Required("workouts"): vol.All(list, [dict])})


def _entry(hass: HomeAssistant) -> FitnessLogConfigEntry:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        raise ServiceValidationError("Fitness Log is not set up")
    return entries[0]


def _log(hass: HomeAssistant) -> FitnessLog:
    return _entry(hass).runtime_data


async def _after_write(
    hass: HomeAssistant, data: FitnessLog, records: list[dict[str, Any]]
) -> None:
    await data.store.async_save()
    options = data.options
    import_days(
        hass,
        records,
        wake_target=options.wake_target,
        wake_grace_min=options.wake_grace_min,
    )
    data.async_notify()


def _derived(data: FitnessLog, record: dict[str, Any]) -> dict[str, Any]:
    options = data.options
    return derived_fields(
        record,
        wake_target=options.wake_target,
        wake_grace_min=options.wake_grace_min,
        quiet_goal_min=options.quiet_goal_min,
    )


@callback
def async_register_services(hass: HomeAssistant) -> None:
    """Register the services once."""

    async def tap(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        now = dt_util.now()
        at_raw = call.data.get("at")
        at = parse_iso_datetime(at_raw) if at_raw else now
        if at is None:
            raise ServiceValidationError("at must be an ISO datetime")
        if at.tzinfo is None:
            at = at.replace(tzinfo=now.tzinfo)
        event = call.data["event"]
        minutes = call.data.get("minutes")
        options = data.options
        probe = apply_tap(
            {},
            event,
            at,
            minutes=minutes,
            day_start=options.day_start,
            quiet_goal_min=options.quiet_goal_min,
        )
        result = apply_tap(
            data.store.get(probe.date),
            event,
            at,
            minutes=minutes,
            day_start=options.day_start,
            quiet_goal_min=options.quiet_goal_min,
        )
        if result.accepted:
            stored = data.store.put(result.record)
            await _after_write(hass, data, [stored])
        hass.bus.async_fire(
            EVENT_TAP,
            IDEA_TAGS,
            {
                "event": event,
                "accepted": result.accepted,
                "message": result.message,
                "date": result.date.isoformat(),
                "at": at.isoformat(),
            },
        )
        return {
            "accepted": result.accepted,
            "message": result.message,
            "date": result.date.isoformat(),
        }

    async def set_day(call: ServiceCall) -> None:
        data = _log(hass)
        payload = dict(call.data)
        unset = payload.pop("unset", None) or []
        if isinstance(unset, str):
            unset = [unset]
        steps_merge = payload.pop("steps_merge", STEPS_MERGE_MAX) or STEPS_MERGE_MAX
        if payload.pop("force", None):
            steps_merge = STEPS_MERGE_FORCE
        try:
            day = require_date(payload.get("date"))
            if data.catalog.items_for_date(day.isoformat()) and any(
                key in payload for key in ("calories", "protein_g", "fiber_g")
            ):
                raise ServiceValidationError("this date has food items; use log_item")
            merged = merge_day(
                data.store.get(day), payload, unset=list(unset), steps_merge=str(steps_merge)
            )
        except DayValidationError as err:
            raise ServiceValidationError(str(err)) from err
        stored = data.store.put(merged)
        await _after_write(hass, data, [stored])

    async def import_days_service(call: ServiceCall) -> None:
        data = _log(hass)
        touched: list[dict[str, Any]] = []
        try:
            for raw in call.data["days"]:
                payload = dict(raw)
                day = require_date(payload.get("date"))
                merged = merge_day(data.store.get(day), payload, steps_merge=STEPS_MERGE_FORCE)
                touched.append(data.store.put(merged))
        except DayValidationError as err:
            raise ServiceValidationError(str(err)) from err
        await _after_write(hass, data, touched)

    async def get_days(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        try:
            start = parse_date(call.data["start_date"])
            end = parse_date(call.data["end_date"])
        except ValueError as err:
            raise ServiceValidationError("start_date and end_date must be YYYY-MM-DD") from err
        if end < start:
            raise ServiceValidationError("end_date must be on or after start_date")
        if (end - start).days + 1 > MAX_GET_DAYS:
            raise ServiceValidationError(f"at most {MAX_GET_DAYS} days per call")
        days = [_derived(data, record) for record in data.store.days_between(start, end)]
        return {"days": days}

    async def set_ideas(call: ServiceCall) -> None:
        data = _log(hass)
        ideas = dict(call.data)
        ideas.setdefault("updated", dt_util.now().isoformat())
        data.store.set_ideas(ideas)
        await data.store.async_save()
        data.async_notify()

    async def set_workouts(call: ServiceCall) -> None:
        data = _log(hass)
        data.store.set_workouts(list(call.data["workouts"]))
        await data.store.async_save()
        data.async_notify()

    hass.services.async_register(
        DOMAIN, SERVICE_TAP, tap, schema=TAP_SCHEMA, supports_response=SupportsResponse.OPTIONAL
    )
    hass.services.async_register(DOMAIN, SERVICE_SET_DAY, set_day, schema=SET_DAY_SCHEMA)
    hass.services.async_register(
        DOMAIN, SERVICE_IMPORT_DAYS, import_days_service, schema=IMPORT_SCHEMA
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_GET_DAYS,
        get_days,
        schema=GET_DAYS_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(DOMAIN, SERVICE_SET_IDEAS, set_ideas, schema=IDEAS_SCHEMA)
    hass.services.async_register(DOMAIN, SERVICE_SET_WORKOUTS, set_workouts, schema=WORKOUTS_SCHEMA)
    async_register_food_services(hass)
    async_register_coaching_services(hass)
