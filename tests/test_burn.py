"""Burn formula, weight interpolation, predicted loss, and projections."""

from __future__ import annotations

from datetime import date
from itertools import pairwise

import pytest

from custom_components.fitness_log.burn import (
    BodyProfile,
    age_on,
    burn_check,
    formula_burn,
    project,
    weight_at,
)

PROFILE = BodyProfile(height_in=69, birth_date=date(1990, 6, 1), sex="male", activity=1.375)


def test_age_turns_on_the_birthday() -> None:
    assert age_on(date(2026, 5, 31), date(1990, 6, 1)) == 35
    assert age_on(date(2026, 6, 1), date(1990, 6, 1)) == 36


def test_formula_burn_is_mifflin_st_jeor_times_activity() -> None:
    # 200 lb = 90.718 kg, 69 in = 175.26 cm, age 36.
    bmr = 10 * 200 * 0.45359237 + 6.25 * 175.26 - 5 * 36 + 5
    assert formula_burn(200, date(2026, 12, 10), PROFILE) == pytest.approx(bmr * 1.375)
    female = BodyProfile(69, date(1990, 6, 1), "female", 1.375)
    assert formula_burn(200, date(2026, 12, 10), female) == pytest.approx((bmr - 166) * 1.375)


def test_weight_at_interpolates_and_holds_the_ends() -> None:
    points = [(date(2026, 10, 1), 210.0), (date(2026, 10, 11), 200.0)]
    assert weight_at(points, date(2026, 9, 1)) == 210.0
    assert weight_at(points, date(2026, 10, 6)) == pytest.approx(205.0)
    assert weight_at(points, date(2026, 11, 1)) == 200.0


def test_burn_check_counts_complete_food_days_before_the_latest_weigh_in() -> None:
    points = [(date(2026, 10, 1), 210.0), (date(2026, 10, 4), 209.0)]
    days = [
        {"date": "2026-10-01", "calories": 1800},
        {"date": "2026-10-02", "calories": 1800, "exercise_cal": 300},
        {"date": "2026-10-03", "calories": 1500, "food_partial": True},
        {"date": "2026-10-04", "calories": 1800},
    ]
    result = burn_check(days, date(2026, 10, 10), points, 210.0, PROFILE)
    assert result["days"] == 2
    burn_1 = formula_burn(210.0, date(2026, 10, 1), PROFILE)
    burn_2 = formula_burn(weight_at(points, date(2026, 10, 2)), date(2026, 10, 2), PROFILE)
    expected = (burn_1 - 1800 + burn_2 + 300 - 1800) / 3500
    assert result["predicted"] == pytest.approx(expected)
    assert result["actual"] == pytest.approx(1.0)
    implied = (1.0 * 3500 + (1800 + 1500)) / 2
    assert result["ratio"] == pytest.approx(implied / ((burn_1 + burn_2) / 2))


def test_project_stops_at_the_goal() -> None:
    weights = project(201.0, date(2026, 12, 10), 200.0, 1750, PROFILE, 1.0)
    assert weights[0] == 201.0
    assert weights[-1] == 200.0
    assert all(a > b for a, b in pairwise(weights))


def test_project_stops_after_the_limit_without_a_deficit() -> None:
    weights = project(201.0, date(2026, 12, 10), 200.0, 9000, PROFILE, 1.0)
    assert len(weights) == 1500
