"""Services write the store and refresh today entities."""

from __future__ import annotations

from datetime import date

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.fitness_log.const import DOMAIN


async def test_tap_water_sets_today(hass: HomeAssistant, setup_entry: MockConfigEntry) -> None:
    response = await hass.services.async_call(
        DOMAIN,
        "tap",
        {"event": "water", "at": "2026-12-15T06:05:00-05:00"},
        blocking=True,
        return_response=True,
    )
    assert response["accepted"] is True
    state = hass.states.get("binary_sensor.fitness_water_today")
    data = setup_entry.runtime_data
    record = data.store.get(date(2026, 12, 15))
    assert record.get("water") is True
    assert state is not None


async def test_set_day_and_get_days(hass: HomeAssistant, setup_entry: MockConfigEntry) -> None:
    await hass.services.async_call(
        DOMAIN,
        "set_day",
        {"date": "2026-12-14", "calories": 1630, "protein_g": 79, "fiber_g": 1},
        blocking=True,
    )
    response = await hass.services.async_call(
        DOMAIN,
        "get_days",
        {"start_date": "2026-12-14", "end_date": "2026-12-14"},
        blocking=True,
        return_response=True,
    )
    assert response["days"][0]["calories"] == 1630
    assert response["days"][0]["protein_g"] == 79


async def test_steps_merge_max(hass: HomeAssistant, setup_entry: MockConfigEntry) -> None:
    await hass.services.async_call(
        DOMAIN, "set_day", {"date": "2026-12-13", "steps": 8000}, blocking=True
    )
    await hass.services.async_call(
        DOMAIN,
        "set_day",
        {"date": "2026-12-13", "steps": 100, "steps_merge": "max"},
        blocking=True,
    )
    response = await hass.services.async_call(
        DOMAIN,
        "get_days",
        {"start_date": "2026-12-13", "end_date": "2026-12-13"},
        blocking=True,
        return_response=True,
    )
    assert response["days"][0]["steps"] == 8000


async def test_import_days(hass: HomeAssistant, setup_entry: MockConfigEntry) -> None:
    await hass.services.async_call(
        DOMAIN,
        "import_days",
        {
            "days": [
                {"date": "2026-10-17", "weight_lbs": 210.7},
                {"date": "2026-12-12", "weight_lbs": 200.8},
            ]
        },
        blocking=True,
    )
    assert hass.states.get("sensor.fitness_weight_latest").state == "200.8"


async def test_sleep_bed_then_wake_time_in_bed(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    await hass.services.async_call(
        DOMAIN,
        "tap",
        {"event": "sleep", "at": "2026-12-15T23:10:00-05:00"},
        blocking=True,
        return_response=True,
    )
    await hass.services.async_call(
        DOMAIN,
        "tap",
        {"event": "sleep", "at": "2026-12-16T06:02:00-05:00"},
        blocking=True,
        return_response=True,
    )
    response = await hass.services.async_call(
        DOMAIN,
        "get_days",
        {"start_date": "2026-12-16", "end_date": "2026-12-16"},
        blocking=True,
        return_response=True,
    )
    assert response["days"][0]["time_in_bed_min"] == 412


async def test_set_ideas(hass: HomeAssistant, setup_entry: MockConfigEntry) -> None:
    await hass.services.async_call(
        DOMAIN, "set_ideas", {"markdown": "## Eggs\n- omelette"}, blocking=True
    )
    assert hass.states.get("sensor.fitness_food_ideas").state == "set"
    assert "Eggs" in hass.states.get("sensor.fitness_food_ideas").attributes["markdown"]
