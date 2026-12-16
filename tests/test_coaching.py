"""Coaching merge and services."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
import voluptuous as vol

from custom_components.fitness_log.coaching import CoachingError, merge_coaching
from custom_components.fitness_log.const import DOMAIN


def test_merge_keeps_omitted_fields() -> None:
    existing = merge_coaching({}, {"padding_percent": 10, "notes": "keep"})
    out = merge_coaching(existing, {"padding_min_cal": 25})
    assert out["padding_percent"] == 10
    assert out["notes"] == "keep"
    assert out["padding_min_cal"] == 25
    assert out["private_goals_visible_to"] == "daniel"


def test_merge_rejects_unknown_field() -> None:
    with pytest.raises(CoachingError, match="unknown field"):
        merge_coaching({}, {"secret_token": "no"})


async def test_get_and_set_coaching(hass: HomeAssistant, setup_entry: MockConfigEntry) -> None:
    first = await hass.services.async_call(
        DOMAIN, "get_coaching", {}, blocking=True, return_response=True
    )
    assert first["coaching"]["padding_percent"] == 10
    assert first["coaching"]["exercise_credit"] == 0.75
    assert first["coaching"]["private_goals_visible_to"] == "daniel"
    assert first["targets"]["calorie_budget"] == 1750
    assert first["coaching"]["workout_plan"] == ""

    written = await hass.services.async_call(
        DOMAIN,
        "set_coaching",
        {
            "notes": "Show private goals only to Daniel.",
            "workout_plan": "2 rounds of push-ups",
            "daily_defaults": ["Mango peach V8 Energy"],
        },
        blocking=True,
        return_response=True,
    )
    assert written["coaching"]["notes"].startswith("Show private")
    assert written["coaching"]["workout_plan"] == "2 rounds of push-ups"
    assert written["coaching"]["daily_defaults"] == ["Mango peach V8 Energy"]
    assert written["coaching"]["padding_percent"] == 10
    assert written["coaching"]["updated"]

    again = await hass.services.async_call(
        DOMAIN, "get_coaching", {}, blocking=True, return_response=True
    )
    assert again["coaching"]["workout_plan"] == "2 rounds of push-ups"


async def test_set_coaching_rejects_unknown_field(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(DOMAIN, "set_coaching", {"token": "no"}, blocking=True)
