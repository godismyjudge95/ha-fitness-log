"""Services write the store and refresh today entities."""

from __future__ import annotations

from datetime import date

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
import voluptuous as vol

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
        DOMAIN,
        "set_ideas",
        {
            "title": "Sat Dec 12 to Fri Dec 18",
            "meals": [
                {
                    "name": "Breakfast",
                    "items": [
                        {
                            "text": "Egg McMuffin",
                            "tag": "favorite",
                            "calories": 495,
                            "protein_g": 36,
                        }
                    ],
                }
            ],
        },
        blocking=True,
    )
    assert hass.states.get("sensor.fitness_food_ideas").state == "set"
    ideas = setup_entry.runtime_data.store.ideas()
    assert ideas["meals"][0]["items"][0]["calories"] == 495
    assert ideas["updated"]


async def test_set_ideas_needs_meals_or_markdown(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(DOMAIN, "set_ideas", {"title": "x"}, blocking=True)


async def test_set_ideas_rejects_an_unknown_tag(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(
            DOMAIN,
            "set_ideas",
            {"meals": [{"name": "Lunch", "items": [{"text": "Soup", "tag": "failed"}]}]},
            blocking=True,
        )


async def test_set_day_stores_activity_detail(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    await hass.services.async_call(
        DOMAIN,
        "set_day",
        {
            "date": "2026-12-13",
            "steps": 8000,
            "distance_mi": 3.2,
            "active_min": 48,
            "avg_hr": 118,
            "activity_type": "walk",
        },
        blocking=True,
    )
    response = await hass.services.async_call(
        DOMAIN,
        "get_days",
        {"start_date": "2026-12-13", "end_date": "2026-12-13"},
        blocking=True,
        return_response=True,
    )
    assert response["days"][0]["distance_mi"] == 3.2
    assert response["days"][0]["active_min"] == 48
    assert response["days"][0]["avg_hr"] == 118
    assert response["days"][0]["activity_type"] == "walk"


async def test_set_day_stores_exercise_credit_and_partial_flag(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    await hass.services.async_call(
        DOMAIN,
        "set_day",
        {"date": "2026-12-10", "exercise_cal": 225, "food_partial": True},
        blocking=True,
    )
    record = setup_entry.runtime_data.store.get(date(2026, 12, 10))
    assert record["exercise_cal"] == 225
    assert record["food_partial"] is True
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "set_day", {"date": "2026-12-10", "exercise_cal": -5}, blocking=True
        )
