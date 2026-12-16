"""Normalize names, scale portions, and rank lookup hits."""

from __future__ import annotations

import pytest

from custom_components.fitness_log.food import (
    FoodError,
    day_food_totals,
    is_placeholder_name,
    lookup_foods,
    normalize_name,
    pick_food_for_log,
    resolve_portion,
    scaled_macros,
)


def test_placeholder_names() -> None:
    assert is_placeholder_name("Unlogged meals (worst-case estimate)")
    assert is_placeholder_name("Possible extra item he forgot")
    assert not is_placeholder_name("3 eggs")


def test_normalize_name_collapses_case_and_noise() -> None:
    assert normalize_name("  Greek Yogurt  with maple syrup ") == "greek yogurt with maple syrup"
    assert normalize_name("White rice (~1/2 cup)") == "white rice (1/2 cup)"
    assert normalize_name("Coffee & oat milk") == "coffee and oat milk"


def test_scaled_macros_multiplies_same_unit() -> None:
    portion = {
        "amount": 1,
        "calories": 245,
        "protein_g": 4,
        "carbs_g": 53,
        "fat_g": 0.4,
        "fiber_g": 0.6,
    }
    out = scaled_macros(portion, 0.75)
    assert out["calories"] == pytest.approx(183.75)
    assert out["protein_g"] == pytest.approx(3)
    assert out["fiber_g"] == pytest.approx(0.45)


def test_scaled_macros_keeps_null() -> None:
    portion = {
        "amount": 1,
        "calories": 110,
        "protein_g": 10,
        "carbs_g": None,
        "fat_g": None,
        "fiber_g": 0,
    }
    out = scaled_macros(portion, 2)
    assert out["calories"] == 220
    assert out["carbs_g"] is None
    assert out["fiber_g"] == 0


def test_scaled_macros_rejects_zero_quantity() -> None:
    with pytest.raises(FoodError, match="quantity"):
        scaled_macros({"amount": 1, "calories": 1, "protein_g": 1, "fiber_g": 0}, 0)


def test_day_food_totals_rounds() -> None:
    items = [
        {"calories": 75.4, "protein_g": 0.2, "fiber_g": 0},
        {"calories": 95.4, "protein_g": 1.0, "fiber_g": 0},
        {"calories": 275, "protein_g": 18, "fiber_g": 0},
    ]
    totals = day_food_totals(items)
    assert totals == {"calories": 446, "protein_g": 19.2, "fiber_g": 0.0}
    assert day_food_totals([]) is None


def test_resolve_portion_does_not_convert_units() -> None:
    food = {
        "default_portion_id": 1,
        "portions": [
            {"id": 1, "unit": "cup", "amount": 1, "calories": 245},
            {"id": 2, "unit": "bowl", "amount": 1, "calories": 400},
        ],
    }
    assert resolve_portion(food, unit="bowl")["id"] == 2
    with pytest.raises(FoodError, match="unit_mismatch"):
        resolve_portion(food, unit="gram")
    with pytest.raises(FoodError, match="unit_mismatch"):
        resolve_portion(food, portion_id=1, unit="bowl")


def _food(food_id: int, name: str, aliases: list[str] | None = None) -> dict:
    return {
        "id": food_id,
        "name": name,
        "normalized_name": normalize_name(name),
        "status": "approved",
        "aliases": [
            {"alias": alias, "normalized": normalize_name(alias), "portion_id": None}
            for alias in aliases or []
        ],
        "portions": [],
    }


def test_lookup_yogurt_and_rice() -> None:
    foods = [
        _food(1, "Greek yogurt with maple syrup"),
        _food(2, "Homemade Greek yogurt with syrup"),
        _food(3, "White rice, cooked", aliases=["White rice (~1 cup)"]),
        _food(4, "Ground beef with green beans and soy-style sauce over rice"),
        _food(5, "Coffee with oat milk and 2 tsp sugar"),
    ]
    yogurt = lookup_foods(foods, "yogurt")
    assert [row["food"]["id"] for row in yogurt][:2] == [1, 2]
    rice = lookup_foods(foods, "rice")
    rice_ids = [row["food"]["id"] for row in rice]
    assert 3 in rice_ids
    assert 4 in rice_ids


def test_pick_food_for_log_rejects_close_rivals() -> None:
    foods = [
        _food(1, "Greek yogurt with maple syrup"),
        _food(2, "Homemade Greek yogurt with syrup"),
    ]
    matches = lookup_foods(foods, "yogurt")
    assert pick_food_for_log(matches) is None
    exact = lookup_foods(foods, "Greek yogurt with maple syrup")
    picked = pick_food_for_log(exact)
    assert picked is not None
    assert picked["id"] == 1
