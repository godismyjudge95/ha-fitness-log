"""Day upsert, unset, steps merge, and date keys."""

from __future__ import annotations

import pytest

from custom_components.fitness_log.validate import DayValidationError, merge_day


def test_partial_upsert_leaves_omitted_fields() -> None:
    existing = {"date": "2026-12-14", "calories": 1630, "protein_g": 79, "water": True}
    out = merge_day(existing, {"date": "2026-12-14", "weight_lbs": 200.8})
    assert out["calories"] == 1630
    assert out["protein_g"] == 79
    assert out["water"] is True
    assert out["weight_lbs"] == 200.8


def test_unset_clears_fields() -> None:
    existing = {
        "date": "2026-12-15",
        "wake": "2026-12-15T06:02:00-05:00",
        "water": True,
        "water_at": "2026-12-15T06:05:00-05:00",
        "calories": 1,
    }
    out = merge_day(existing, {"date": "2026-12-15"}, unset=["wake", "water", "calories"])
    assert "wake" not in out
    assert "water" not in out
    assert "water_at" not in out
    assert "calories" not in out


def test_steps_merge_max_keeps_higher() -> None:
    existing = {"date": "2026-12-13", "steps": 8000}
    lower = merge_day(existing, {"date": "2026-12-13", "steps": 6120}, steps_merge="max")
    assert lower["steps"] == 8000
    higher = merge_day(existing, {"date": "2026-12-13", "steps": 9000}, steps_merge="max")
    assert higher["steps"] == 9000


def test_steps_merge_force_overwrites() -> None:
    existing = {"date": "2026-12-13", "steps": 8000}
    out = merge_day(existing, {"date": "2026-12-13", "steps": 100}, steps_merge="force")
    assert out["steps"] == 100


def test_recomputes_time_in_bed_on_upsert() -> None:
    out = merge_day(
        {"date": "2026-12-16"},
        {
            "date": "2026-12-16",
            "bedtime": "2026-12-15T23:10:00-05:00",
            "wake": "2026-12-16T06:02:00-05:00",
        },
    )
    assert out["time_in_bed_min"] == 412


def test_activity_fields() -> None:
    out = merge_day(
        {"date": "2026-12-13"},
        {
            "date": "2026-12-13",
            "steps": 8000,
            "distance_mi": 3.2,
            "active_min": 48,
            "avg_hr": 118,
            "activity_type": "walk",
        },
    )
    assert out["distance_mi"] == 3.2
    assert out["active_min"] == 48
    assert out["avg_hr"] == 118
    assert out["activity_type"] == "walk"


def test_rejects_out_of_range_calories() -> None:
    with pytest.raises(DayValidationError, match="calories"):
        merge_day({"date": "2026-12-14"}, {"date": "2026-12-14", "calories": 20000})


def test_rejects_unknown_field() -> None:
    with pytest.raises(DayValidationError, match="unknown field"):
        merge_day({"date": "2026-12-14"}, {"date": "2026-12-14", "goal_weight": 180})


def test_food_defaults_budget_when_calories_set() -> None:
    out = merge_day({"date": "2026-12-14"}, {"date": "2026-12-14", "calories": 1630})
    assert out["calorie_budget"] == 1750
    assert "protein_goal" not in out
    out_p = merge_day(out, {"date": "2026-12-14", "protein_g": 79})
    assert out_p["protein_goal"] == 120
