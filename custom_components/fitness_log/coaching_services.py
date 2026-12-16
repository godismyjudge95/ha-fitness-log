"""Coaching memory services for Fitness Bot and other agents."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util
import voluptuous as vol

from .coaching import CoachingError, merge_coaching
from .const import (
    DOMAIN,
    SERVICE_GET_COACHING,
    SERVICE_SET_COACHING,
)
from .hub import FitnessLog, FitnessLogConfigEntry

SET_SCHEMA = vol.Schema(
    {
        vol.Optional("padding_round_up"): cv.boolean,
        vol.Optional("padding_percent"): vol.All(vol.Coerce(int), vol.Range(min=0, max=50)),
        vol.Optional("padding_min_cal"): vol.All(vol.Coerce(int), vol.Range(min=0, max=500)),
        vol.Optional("daily_defaults"): [cv.string],
        vol.Optional("exercise_credit"): vol.All(vol.Coerce(float), vol.Range(min=0, max=1)),
        vol.Optional("food_tags"): [cv.string],
        vol.Optional("notes"): cv.string,
        vol.Optional("private_goals_visible_to"): cv.string,
        vol.Optional("workout_plan"): cv.string,
    }
)


def _log(hass: HomeAssistant) -> FitnessLog:
    entries: list[FitnessLogConfigEntry] = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        raise ServiceValidationError("Fitness Log is not set up")
    return entries[0].runtime_data


def _payload(data: FitnessLog) -> dict[str, Any]:
    options = data.options
    coaching = data.coaching.get()
    profile = None
    if options.profile is not None:
        profile = {
            "height_in": options.profile.height_in,
            "birth_date": options.profile.birth_date.isoformat(),
            "sex": options.profile.sex,
            "activity": options.profile.activity,
        }
    return {
        "coaching": coaching,
        "targets": {
            "calorie_budget": options.calorie_budget,
            "protein_goal": options.protein_goal,
            "fiber_goal": options.fiber_goal,
            "start_weight": options.start_weight,
            "goal_weight": options.goal_weight,
            "goal_date": options.goal_date.isoformat() if options.goal_date else None,
        },
        "profile": profile,
        "private_goals_visible_to": coaching.get("private_goals_visible_to"),
    }


def async_register_coaching_services(hass: HomeAssistant) -> None:
    """Register get_coaching and set_coaching."""

    async def get_coaching(_call: ServiceCall) -> ServiceResponse:
        return _payload(_log(hass))

    async def set_coaching(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        try:
            merged = merge_coaching(data.coaching.get(), dict(call.data))
        except CoachingError as err:
            raise ServiceValidationError(str(err)) from err
        merged["updated"] = dt_util.now().isoformat()
        data.coaching.put(merged)
        await data.coaching.async_save()
        data.async_notify()
        return _payload(data)

    hass.services.async_register(
        DOMAIN,
        SERVICE_GET_COACHING,
        get_coaching,
        schema=vol.Schema({}),
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_COACHING,
        set_coaching,
        schema=SET_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
