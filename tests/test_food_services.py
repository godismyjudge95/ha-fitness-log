"""Food catalog services write items and recompute day totals."""

from __future__ import annotations

from datetime import date

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.fitness_log.const import DOMAIN


async def _import_rice(hass: HomeAssistant) -> None:
    await hass.services.async_call(
        DOMAIN,
        "import_catalog",
        {
            "foods": [
                {
                    "name": "White rice, cooked",
                    "status": "approved",
                    "aliases": ["White rice (~1 cup)"],
                    "portions": [
                        {
                            "unit": "cup",
                            "amount": 1,
                            "calories": 245,
                            "protein_g": 4,
                            "carbs_g": 53,
                            "fat_g": 0.4,
                            "fiber_g": 0.6,
                        }
                    ],
                }
            ]
        },
        blocking=True,
        return_response=True,
    )


async def test_lookup_and_log_scales_quantity(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    await _import_rice(hass)
    lookup = await hass.services.async_call(
        DOMAIN,
        "lookup_food",
        {"query": "white rice"},
        blocking=True,
        return_response=True,
    )
    assert lookup["matches"][0]["name"] == "White rice, cooked"
    logged = await hass.services.async_call(
        DOMAIN,
        "log_item",
        {
            "date": "2026-12-16",
            "food": "white rice",
            "unit": "cup",
            "quantity": 0.75,
            "logged_by": "fitness-bot",
            "client_id": "rice-1",
        },
        blocking=True,
        return_response=True,
    )
    assert logged["written"] is True
    assert logged["item"]["calories"] == pytest.approx(183.75)
    assert logged["day"]["calories"] == 184
    assert logged["day"]["protein_g"] == 3.0
    record = setup_entry.runtime_data.store.get(date(2026, 12, 16))
    assert record["calories"] == 184
    again = await hass.services.async_call(
        DOMAIN,
        "log_item",
        {
            "date": "2026-12-16",
            "food": "white rice",
            "quantity": 1,
            "client_id": "rice-1",
        },
        blocking=True,
        return_response=True,
    )
    assert again["duplicate"] is True
    assert again["item"]["id"] == logged["item"]["id"]


async def test_log_new_food_creates_needs_review(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    logged = await hass.services.async_call(
        DOMAIN,
        "log_item",
        {
            "date": "2026-12-16",
            "item": "Cottage cheese",
            "unit": "cup",
            "quantity": 1,
            "calories": 220,
            "protein_g": 26,
            "carbs_g": 8,
            "fat_g": 10,
            "fiber_g": 0,
        },
        blocking=True,
        return_response=True,
    )
    assert logged["written"] is True
    assert logged["warning"] == "needs_review"
    assert logged["created_food"]["status"] == "needs_review"
    review = await hass.services.async_call(
        DOMAIN, "review_foods", {}, blocking=True, return_response=True
    )
    assert review["foods"][0]["name"] == "Cottage cheese"
    approved = await hass.services.async_call(
        DOMAIN,
        "approve_food",
        {"food_id": logged["created_food"]["food_id"]},
        blocking=True,
        return_response=True,
    )
    assert approved["food"]["status"] == "approved"


async def test_ambiguous_food_writes_nothing(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    await hass.services.async_call(
        DOMAIN,
        "import_catalog",
        {
            "foods": [
                {
                    "name": "Greek yogurt with maple syrup",
                    "portions": [
                        {
                            "unit": "bowl",
                            "amount": 1,
                            "calories": 215,
                            "protein_g": 15,
                            "fiber_g": 0,
                        }
                    ],
                },
                {
                    "name": "Homemade Greek yogurt with syrup",
                    "portions": [
                        {
                            "unit": "bowl",
                            "amount": 1,
                            "calories": 355,
                            "protein_g": 20,
                            "fiber_g": 0,
                        }
                    ],
                },
            ]
        },
        blocking=True,
        return_response=True,
    )
    result = await hass.services.async_call(
        DOMAIN,
        "log_item",
        {"date": "2026-12-16", "food": "yogurt"},
        blocking=True,
        return_response=True,
    )
    assert result["written"] is False
    assert result["reason"] == "ambiguous"
    assert len(result["matches"]) >= 2
    assert setup_entry.runtime_data.catalog.items_for_date("2026-12-16") == []


async def test_unit_mismatch_does_not_convert(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    await _import_rice(hass)
    with pytest.raises(ServiceValidationError, match="unit_mismatch"):
        await hass.services.async_call(
            DOMAIN,
            "log_item",
            {"date": "2026-12-16", "food": "white rice", "unit": "bowl", "quantity": 1},
            blocking=True,
            return_response=True,
        )


async def test_set_day_calories_blocked_when_items_exist(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    await _import_rice(hass)
    await hass.services.async_call(
        DOMAIN,
        "log_item",
        {"date": "2026-12-16", "food": "white rice", "quantity": 1},
        blocking=True,
        return_response=True,
    )
    with pytest.raises(ServiceValidationError, match="log_item"):
        await hass.services.async_call(
            DOMAIN,
            "set_day",
            {"date": "2026-12-16", "calories": 10},
            blocking=True,
        )
    await hass.services.async_call(
        DOMAIN,
        "set_day",
        {"date": "2026-12-16", "weight_lbs": 200.8},
        blocking=True,
    )
    record = setup_entry.runtime_data.store.get(date(2026, 12, 16))
    assert record["calories"] == 245
    assert record["weight_lbs"] == 200.8


async def test_import_items_keeps_logged_macros(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    result = await hass.services.async_call(
        DOMAIN,
        "import_items",
        {
            "items": [
                {
                    "date": "2026-12-14",
                    "time": "12:30",
                    "item": "3 eggs",
                    "servings": "3",
                    "calories": 275,
                    "protein_g": 18,
                    "carbs_g": 2,
                    "fat_g": 20,
                    "fiber_g": 0,
                    "client_id": "csv:1",
                },
                {
                    "date": "2026-12-14",
                    "time": "17:50",
                    "item": "3 eggs",
                    "servings": "3",
                    "calories": 265,
                    "protein_g": 18,
                    "fiber_g": 0,
                    "client_id": "csv:2",
                },
                {
                    "date": "2026-10-24",
                    "item": "Unlogged meals (worst-case estimate)",
                    "calories": 2750,
                    "protein_g": 100,
                    "fiber_g": 0,
                    "client_id": "csv:3",
                },
            ]
        },
        blocking=True,
        return_response=True,
    )
    assert result["imported"] == 3
    assert result["placeholders"] == 1
    assert result["foods_created"] == 1
    day = await hass.services.async_call(
        DOMAIN,
        "get_food_day",
        {"date": "2026-12-14"},
        blocking=True,
        return_response=True,
    )
    assert day["calories"] == 540
    assert day["protein_g"] == 36.0
    eggs = setup_entry.runtime_data.catalog.find_by_normalized("3 eggs")
    assert eggs is not None
    assert eggs["status"] == "needs_review"
    again = await hass.services.async_call(
        DOMAIN,
        "import_items",
        {
            "items": [
                {
                    "date": "2026-12-14",
                    "item": "3 eggs",
                    "calories": 275,
                    "protein_g": 18,
                    "fiber_g": 0,
                    "client_id": "csv:1",
                }
            ]
        },
        blocking=True,
        return_response=True,
    )
    assert again["skipped"] == 1
    assert again["imported"] == 0


async def test_delete_item_recomputes_day(
    hass: HomeAssistant, setup_entry: MockConfigEntry
) -> None:
    await _import_rice(hass)
    first = await hass.services.async_call(
        DOMAIN,
        "log_item",
        {"date": "2026-12-16", "food": "white rice", "quantity": 1},
        blocking=True,
        return_response=True,
    )
    await hass.services.async_call(
        DOMAIN,
        "log_item",
        {"date": "2026-12-16", "food": "white rice", "quantity": 0.5},
        blocking=True,
        return_response=True,
    )
    deleted = await hass.services.async_call(
        DOMAIN,
        "delete_item",
        {"item_id": first["item"]["id"]},
        blocking=True,
        return_response=True,
    )
    assert deleted["day"]["calories"] == 122
    day = await hass.services.async_call(
        DOMAIN,
        "get_food_day",
        {"date": "2026-12-16"},
        blocking=True,
        return_response=True,
    )
    assert day["item_count"] == 1
