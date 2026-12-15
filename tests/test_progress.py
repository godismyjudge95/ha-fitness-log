"""Streaks, habit grid, and weight projection."""

from __future__ import annotations

from datetime import date, datetime, time
from zoneinfo import ZoneInfo

from custom_components.fitness_log.burn import BodyProfile
from custom_components.fitness_log.progress import (
    activity_rows,
    calorie_series,
    food_rows,
    habit_grid,
    heatmap_days,
    last7_calories,
    meal_stats,
    streak,
    water_met,
    weekly_rows,
    weight_projection,
)
from custom_components.fitness_log.tap import parse_hhmm

TZ = ZoneInfo("America/New_York")
WAKE = parse_hhmm("06:00", "06:00")
HABITS = date(2026, 12, 15)
PROFILE = BodyProfile(height_in=69, birth_date=date(1990, 6, 1), sex="male", activity=1.375)


def test_streak_counts_consecutive_days_ending_yesterday_before_cutoff() -> None:
    days = [
        {"date": "2026-12-13", "water": True},
        {"date": "2026-12-14", "water": True},
        {"date": "2026-12-15", "water": True},
    ]
    now = datetime(2026, 12, 16, 10, 0, tzinfo=TZ)
    assert (
        streak(
            days,
            date(2026, 12, 16),
            water_met,
            habits_from=HABITS,
            now=now,
            break_today_after=time(14, 0),
        )
        == 1
    )


def test_missing_day_breaks_streak() -> None:
    days = [
        {"date": "2026-12-15", "water": True},
        {"date": "2026-12-17", "water": True},
    ]
    assert streak(days, date(2026, 12, 17), water_met, habits_from=HABITS) == 1


def test_sleep_app_notes_do_not_count() -> None:
    days = [
        {"date": "2026-12-15", "water": True, "notes": "[sleep app] guessed"},
        {"date": "2026-12-16", "water": True},
    ]
    assert streak(days, date(2026, 12, 16), water_met, habits_from=HABITS) == 1


def test_habit_grid_fills_empty_days() -> None:
    days = [{"date": "2026-12-16", "water": True, "wake": "2026-12-16T06:00:00-05:00"}]
    grid = habit_grid(
        days,
        date(2026, 12, 16),
        wake_target=WAKE,
        wake_grace_min=15,
        quiet_goal_min=30,
        habits_from=HABITS,
        window=3,
    )
    assert [row["date"] for row in grid] == ["2026-12-14", "2026-12-15", "2026-12-16"]
    assert grid[0]["water"] is None
    assert grid[2]["water"] is True
    assert grid[2]["wake_by_target"] is True


def test_last7_marks_over_under() -> None:
    days = [
        {"date": "2026-12-15", "calories": 1600, "calorie_budget": 1750},
        {"date": "2026-12-16", "calories": 2000, "calorie_budget": 1750},
    ]
    rows = last7_calories(days, date(2026, 12, 16), budget=1750)
    assert rows[-1]["over"] is True
    assert rows[-2]["over"] is False


def test_weight_projection_without_profile_has_no_prediction() -> None:
    days = [
        {"date": "2026-10-17", "weight_lbs": 210.7},
        {"date": "2026-12-12", "weight_lbs": 200.8},
    ]
    result = weight_projection(
        days,
        date(2026, 12, 14),
        start_weight=210.7,
        goal_weight=180.0,
        goal_date=date(2027, 3, 19),
        budget=1750,
        profile=None,
    )
    assert result is not None
    assert result["current"] == 200.8
    assert result["change"] == -9.9
    assert result["remaining"] == 20.8
    assert result["actual_loss"] == 9.9
    assert result["predicted_loss"] is None
    assert result["formula"] == []
    assert result["actual"][0]["weight"] == 210.7


def test_weight_projection_with_profile_projects_to_the_goal() -> None:
    days = [{"date": "2026-10-17", "weight_lbs": 210.7, "calories": 1800}]
    days += [{"date": f"2026-10-{d}", "calories": 1800} for d in range(18, 32)]
    days += [{"date": "2026-11-01", "weight_lbs": 207.0}]
    result = weight_projection(
        days,
        date(2026, 11, 5),
        start_weight=None,
        goal_weight=200.0,
        goal_date=None,
        budget=1750,
        profile=PROFILE,
    )
    assert result is not None
    assert result["predicted_loss"] > 0
    assert result["formula"][0] == {"date": "2026-11-01", "weight": 207.0}
    assert result["formula"][-1]["weight"] == 200.0
    assert result["goal_date_formula"] == result["formula"][-1]["date"]
    assert result["goal_date_burn"] is not None


def test_meal_stats_counts_logged_days_and_best_streak() -> None:
    days = [
        {"date": "2026-12-10", "calories": 1700},
        {"date": "2026-12-11", "calories": 1600},
        {"date": "2026-12-13", "calories": 1800},
    ]
    stats = meal_stats(days, date(2026, 12, 13))
    assert stats["tracked"] == 3
    assert stats["total"] == 4
    assert stats["streak"] == 1
    assert stats["best"] == 2


def test_calorie_series_fills_the_window() -> None:
    days = [{"date": "2026-12-15", "calories": 1600, "calorie_budget": 1750}]
    rows = calorie_series(days, date(2026, 12, 16), budget=1750, window=4)
    assert [row["date"] for row in rows] == [
        "2026-12-15",
        "2026-12-16",
    ]
    assert rows[0]["over"] is False
    assert rows[1]["calories"] is None


def test_activity_rows_skip_days_without_steps() -> None:
    days = [
        {"date": "2026-12-13", "steps": 4000},
        {"date": "2026-12-14"},
        {"date": "2026-12-15", "steps": 8000},
    ]
    rows = activity_rows(days, date(2026, 12, 15), window=7)
    assert [row["date"] for row in rows] == ["2026-12-15", "2026-12-13"]
    assert rows[0]["steps"] == 8000


def test_budget_option_applies_when_the_day_has_no_budget() -> None:
    days = [{"date": "2026-12-15", "calories": 1900}]
    assert last7_calories(days, date(2026, 12, 15), budget=2000)[-1]["over"] is False
    assert food_rows(days, date(2026, 12, 15), budget=1800)[0]["under"] is False


def test_heatmap_starts_on_sunday_and_marks_status() -> None:
    days = [
        {"date": "2026-12-08", "calories": 1600},  # Tuesday
        {"date": "2026-12-09", "calories": 2100},
        {"date": "2026-12-10", "protein_g": 80},
    ]
    cells = heatmap_days(days, date(2026, 12, 12), budget=1750)
    assert cells[0]["date"] == "2026-12-06"
    assert date.fromisoformat(cells[0]["date"]).weekday() == 6
    status = {cell["date"]: cell["status"] for cell in cells}
    assert status["2026-12-07"] == "empty"
    assert status["2026-12-08"] == "under"
    assert status["2026-12-09"] == "tracked"
    assert status["2026-12-10"] == "tracked"
    assert status["2026-12-12"] == "in_progress"
    assert cells[-1]["date"] == "2026-12-12"


def test_weekly_rows_start_on_the_first_food_weekday() -> None:
    # 2026-10-17 is a Saturday, so weeks run Saturday to Friday.
    days = [
        {"date": "2026-10-17", "calories": 1800, "protein_g": 100},
        {"date": "2026-10-23", "calories": 1700, "protein_g": 120},
        {"date": "2026-10-24", "calories": 2000, "protein_g": 90},
    ]
    rows = weekly_rows(days, date(2026, 10, 25), budget=1750, protein_goal=120)
    assert [(row["start"], row["end"]) for row in rows] == [
        ("2026-10-24", "2026-10-30"),
        ("2026-10-17", "2026-10-23"),
    ]
    assert rows[0]["current"] is True
    assert rows[1]["current"] is False
    assert rows[1]["days"] == 2
    assert rows[1]["calories"] == 3500
    assert rows[1]["days_under"] == 1
    assert rows[1]["calorie_budget"] == 1750 * 7
    assert rows[1]["protein_goal"] == 840


def test_weekly_rows_empty_without_food() -> None:
    assert weekly_rows([], date(2026, 10, 25), budget=1750, protein_goal=120) == []
