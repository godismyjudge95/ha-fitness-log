"""Streaks, food tables, and weight projection. No Home Assistant imports."""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from typing import Any

from .burn import BodyProfile, burn_check, project
from .const import DEFAULT_HABITS_START
from .tap import (
    bed_clock_hours,
    parse_date,
    quiet_goal_met,
    record_datetime,
    wake_by_target,
    wake_clock_hours,
)

SLEEP_APP_PREFIX = "[sleep app]"


def habits_start(value: str | None) -> date:
    """First date that counts toward streaks and the habit grid."""
    try:
        return parse_date(value or DEFAULT_HABITS_START)
    except ValueError:
        return parse_date(DEFAULT_HABITS_START)


def _counts_for_habits(record: dict[str, Any], start: date) -> bool:
    day = parse_date(record["date"])
    if day < start:
        return False
    notes = str(record.get("notes") or "")
    return not notes.startswith(SLEEP_APP_PREFIX)


def streak(
    days: list[dict[str, Any]],
    today: date,
    met: Any,
    *,
    habits_from: date,
    now: datetime | None = None,
    break_today_after: time | None = None,
) -> int:
    """Count consecutive days that meet `met`, ending today or yesterday.

    `met(record) -> bool | None`. None is no data.
    A missing day breaks the streak. Today without a record does not break
    it until `break_today_after` (default 14:00).
    """
    by_date = {record["date"]: record for record in days}
    cutoff = break_today_after or time(14, 0)
    clock = now.timetz().replace(tzinfo=None) if now is not None else None
    end = today
    today_key = today.isoformat()
    today_record = by_date.get(today_key)
    today_met = met(today_record) if today_record else None
    if today_met is True:
        end = today
    elif (today_record is None and (clock is None or clock < cutoff)) or today_met is False:
        end = today - timedelta(days=1)
    else:
        end = today - timedelta(days=1)

    count = 0
    cursor = end
    while cursor >= habits_from:
        record = by_date.get(cursor.isoformat())
        if record is None or not _counts_for_habits(record, habits_from):
            break
        if met(record) is not True:
            break
        count += 1
        cursor -= timedelta(days=1)
    return count


def wake_met(record: dict[str, Any], wake_target: time, grace_min: int) -> bool | None:
    """True when this day's wake meets the target."""
    return wake_by_target(record_datetime(record, "wake"), wake_target, grace_min)


def water_met(record: dict[str, Any]) -> bool | None:
    """True when water was logged."""
    if "water" not in record and "water_at" not in record:
        return None
    return bool(record.get("water"))


def quiet_met(record: dict[str, Any], goal_min: int) -> bool | None:
    """True when quiet minutes meet the goal."""
    return quiet_goal_met(record.get("quiet_min"), goal_min)


def habit_grid(
    days: list[dict[str, Any]],
    today: date,
    *,
    wake_target: time,
    wake_grace_min: int,
    quiet_goal_min: int,
    habits_from: date,
    window: int = 30,
) -> list[dict[str, Any]]:
    """Last `window` dates, oldest first, with habit flags (None = no data)."""
    by_date = {record["date"]: record for record in days}
    start = today - timedelta(days=window - 1)
    rows: list[dict[str, Any]] = []
    cursor = start
    while cursor <= today:
        record = by_date.get(cursor.isoformat())
        if record is None or not _counts_for_habits(record, habits_from):
            rows.append(
                {
                    "date": cursor.isoformat(),
                    "wake_by_target": None,
                    "water": None,
                    "quiet_goal_met": None,
                }
            )
        else:
            rows.append(
                {
                    "date": cursor.isoformat(),
                    "wake_by_target": wake_met(record, wake_target, wake_grace_min),
                    "water": water_met(record),
                    "quiet_goal_met": quiet_met(record, quiet_goal_min),
                }
            )
        cursor += timedelta(days=1)
    return rows


def food_rows(
    days: list[dict[str, Any]], today: date, *, budget: int, window: int = 30
) -> list[dict[str, Any]]:
    """Last `window` dates that have food totals, newest first."""
    start = today - timedelta(days=window - 1)
    rows: list[dict[str, Any]] = []
    for record in reversed(sorted(days, key=lambda item: item["date"])):
        day = parse_date(record["date"])
        if day < start or day > today:
            continue
        if not _has_food(record):
            continue
        day_budget = record.get("calorie_budget") or budget
        calories = record.get("calories")
        rows.append(
            {
                "date": record["date"],
                "calories": calories,
                "protein_g": record.get("protein_g"),
                "fiber_g": record.get("fiber_g"),
                "calorie_budget": day_budget,
                "under": None if calories is None else calories <= day_budget,
            }
        )
    return rows


def weekly_rows(
    days: list[dict[str, Any]],
    today: date,
    *,
    budget: int,
    protein_goal: int,
    weeks: int = 8,
) -> list[dict[str, Any]]:
    """Weekly food totals, newest first.

    Weeks start on the weekday of the first day with food totals, so week one
    is the first full week of tracking. Totals are for the whole 7 days:
    `calorie_budget` sums each day's budget, `protein_goal` is 7 times the goal.
    """
    by_date = {record["date"]: record for record in days}
    logged = sorted(parse_date(record["date"]) for record in days if _has_food(record))
    if not logged:
        return []
    anchor = logged[0]
    current = today - timedelta(days=(today - anchor).days % 7)
    out: list[dict[str, Any]] = []
    for index in range(weeks):
        start = current - timedelta(weeks=index)
        if start + timedelta(days=6) < anchor:
            break
        calories = protein = fiber = 0.0
        week_budget = 0
        counted = under = 0
        for offset in range(7):
            record = by_date.get((start + timedelta(days=offset)).isoformat()) or {}
            day_budget = record.get("calorie_budget") or budget
            week_budget += day_budget
            if record.get("calories") is None:
                continue
            cal = float(record["calories"])
            calories += cal
            protein += float(record.get("protein_g") or 0)
            fiber += float(record.get("fiber_g") or 0)
            counted += 1
            if cal <= day_budget:
                under += 1
        if not counted:
            continue
        out.append(
            {
                "start": start.isoformat(),
                "end": (start + timedelta(days=6)).isoformat(),
                "current": index == 0,
                "days": counted,
                "days_under": under,
                "calories": round(calories),
                "protein_g": round(protein, 1),
                "fiber_g": round(fiber, 1),
                "calorie_budget": week_budget,
                "protein_goal": protein_goal * 7,
            }
        )
    return out


def weigh_in_rows(days: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Every day with a weight, newest first."""
    rows = [
        {
            "date": record["date"],
            "weight_lbs": record["weight_lbs"],
            "notes": record.get("notes") or "",
        }
        for record in days
        if record.get("weight_lbs") is not None
    ]
    rows.sort(key=lambda item: item["date"], reverse=True)
    return rows


def sleep_rows(days: list[dict[str, Any]], today: date, window: int = 30) -> list[dict[str, Any]]:
    """Sleep rows for the window, newest first."""
    start = today - timedelta(days=window - 1)
    rows: list[dict[str, Any]] = []
    for record in reversed(sorted(days, key=lambda item: item["date"])):
        day = parse_date(record["date"])
        if day < start or day > today:
            continue
        if record.get("wake") is None and record.get("bedtime") is None:
            continue
        minutes = record.get("time_in_bed_min")
        hours = round(minutes / 60, 2) if isinstance(minutes, int | float) else None
        rows.append(
            {
                "date": record["date"],
                "bedtime": record.get("bedtime"),
                "wake": record.get("wake"),
                "hours": hours,
                "band": _sleep_band(hours),
            }
        )
    return rows


def _sleep_band(hours: float | None) -> str | None:
    """green around 7 h, amber otherwise. Never red."""
    if hours is None:
        return None
    if 6.5 <= hours <= 8.0:
        return "green"
    return "amber"


def activity_rows(
    days: list[dict[str, Any]], today: date, window: int = 30
) -> list[dict[str, Any]]:
    """Last `window` dates that have a step count, newest first."""
    start = today - timedelta(days=window - 1)
    rows: list[dict[str, Any]] = []
    for record in reversed(sorted(days, key=lambda item: item["date"])):
        day = parse_date(record["date"])
        if day < start or day > today:
            continue
        if record.get("steps") is None:
            continue
        rows.append(
            {
                "date": record["date"],
                "steps": record["steps"],
                "distance_mi": record.get("distance_mi"),
                "active_min": record.get("active_min"),
                "avg_hr": record.get("avg_hr"),
                "activity_type": record.get("activity_type"),
            }
        )
    return rows


def last7_calories(days: list[dict[str, Any]], today: date, *, budget: int) -> list[dict[str, Any]]:
    """Last 7 dates, oldest first, with calories vs budget and protein."""
    by_date = {record["date"]: record for record in days}
    rows: list[dict[str, Any]] = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        record = by_date.get(day.isoformat()) or {}
        calories = record.get("calories")
        day_budget = record.get("calorie_budget") or budget
        rows.append(
            {
                "date": day.isoformat(),
                "calories": calories,
                "protein_g": record.get("protein_g"),
                "calorie_budget": day_budget,
                "over": None if calories is None else calories > day_budget,
            }
        )
    return rows


def heatmap_days(
    days: list[dict[str, Any]], today: date, *, budget: int, max_weeks: int = 26
) -> list[dict[str, Any]]:
    """One cell per date for the meal grid, oldest first.

    The grid starts on the Sunday on or before the first food day (at most
    `max_weeks` back, 8 weeks when nothing is logged), so the card can lay it
    out as week columns with Sunday on top. Status is one of `empty`,
    `in_progress` (today), `tracked`, and `under` (at or under budget).
    """
    by_date = {record["date"]: record for record in days}
    logged = [parse_date(record["date"]) for record in days if _has_food(record)]
    first = min(logged) if logged else today - timedelta(weeks=8)
    first = max(first, today - timedelta(weeks=max_weeks))
    cursor = first - timedelta(days=(first.weekday() + 1) % 7)
    cells: list[dict[str, Any]] = []
    while cursor <= today:
        record = by_date.get(cursor.isoformat()) or {}
        calories = record.get("calories")
        day_budget = record.get("calorie_budget") or budget
        if cursor == today:
            status = "in_progress"
        elif not _has_food(record):
            status = "empty"
        elif calories is not None and calories <= day_budget:
            status = "under"
        else:
            status = "tracked"
        cells.append({"date": cursor.isoformat(), "calories": calories, "status": status})
        cursor += timedelta(days=1)
    return cells


def statistic_point(record: dict[str, Any], field: str) -> float | None:
    """Numeric value for one external statistic field, or None."""
    if field == "time_in_bed":
        minutes = record.get("time_in_bed_min")
        return None if minutes is None else round(float(minutes) / 60, 4)
    if field == "wake_clock":
        wake = record_datetime(record, "wake")
        return None if wake is None else round(wake_clock_hours(wake), 4)
    if field == "bed_clock":
        bedtime = record_datetime(record, "bedtime")
        if bedtime is None:
            return None
        return round(bed_clock_hours(bedtime, parse_date(record["date"])), 4)
    if field == "water":
        if "water" not in record and "water_at" not in record:
            return None
        return 1.0 if record.get("water") else 0.0
    if field == "quiet_min":
        value = record.get("quiet_min")
        return None if value is None else float(value)
    if field == "wake_by_target":
        return None
    if field == "steps":
        value = record.get("steps")
        return None if value is None else float(value)
    if field == "weight":
        value = record.get("weight_lbs")
        return None if value is None else float(value)
    if field == "calories":
        value = record.get("calories")
        return None if value is None else float(value)
    if field == "calorie_budget":
        value = record.get("calorie_budget")
        return None if value is None else float(value)
    if field == "protein":
        value = record.get("protein_g")
        return None if value is None else float(value)
    if field == "fiber":
        value = record.get("fiber_g")
        return None if value is None else float(value)
    return None


def weight_projection(
    days: list[dict[str, Any]],
    today: date,
    *,
    start_weight: float | None,
    goal_weight: float | None,
    goal_date: date | None,
    budget: int,
    profile: BodyProfile | None,
) -> dict[str, Any] | None:
    """Weigh-ins, predicted vs actual loss, and burn projections to the goal.

    Returns None without weigh-ins. Prediction and projections need `profile`;
    projections also need `goal_weight`. See burn.py for the method.
    """
    by_date: dict[date, float] = {}
    for record in days:
        if record.get("weight_lbs") is not None:
            by_date[parse_date(record["date"])] = float(record["weight_lbs"])
    if not by_date:
        return None
    points = sorted(by_date.items())
    latest_day, latest_lbs = points[-1]
    start = start_weight if start_weight is not None else points[0][1]
    result: dict[str, Any] = {
        "current": round(latest_lbs, 2),
        "current_date": latest_day.isoformat(),
        "start": round(start, 2),
        "change": round(latest_lbs - start, 2),
        "remaining": None if goal_weight is None else round(latest_lbs - goal_weight, 2),
        "goal_weight": goal_weight,
        "goal_date": goal_date.isoformat() if goal_date else None,
        "actual": [{"date": day.isoformat(), "weight": round(lbs, 2)} for day, lbs in points],
        "predicted_loss": None,
        "actual_loss": round(start - latest_lbs, 2),
        "formula": [],
        "burn": [],
        "goal_date_formula": None,
        "goal_date_burn": None,
    }
    if profile is None:
        return result
    check = burn_check(days, today, points, start, profile)
    result["predicted_loss"] = round(check["predicted"], 2)
    if goal_weight is None or latest_lbs <= goal_weight:
        return result
    for key, scale in (("formula", 1.0), ("burn", check["ratio"])):
        weights = project(latest_lbs, latest_day, goal_weight, budget, profile, scale)
        result[key] = _weekly_points(latest_day, weights)
        result[f"goal_date_{key}"] = (latest_day + timedelta(days=len(weights) - 1)).isoformat()
    return result


def _weekly_points(start: date, weights: list[float]) -> list[dict[str, Any]]:
    """Every 7th daily weight plus the last, for the chart."""
    last = len(weights) - 1
    return [
        {"date": (start + timedelta(days=i)).isoformat(), "weight": round(weights[i], 2)}
        for i in range(len(weights))
        if i % 7 == 0 or i == last
    ]


def calorie_series(
    days: list[dict[str, Any]], today: date, *, budget: int, window: int = 90
) -> list[dict[str, Any]]:
    """Daily calories for the net-calorie chart, oldest first."""
    by_date = {record["date"]: record for record in days}
    logged = [parse_date(record["date"]) for record in days if record.get("calories") is not None]
    if logged:
        start = max(min(logged), today - timedelta(days=window - 1))
    else:
        start = today - timedelta(days=min(window, 7) - 1)
    rows: list[dict[str, Any]] = []
    cursor = start
    while cursor <= today:
        record = by_date.get(cursor.isoformat()) or {}
        calories = record.get("calories")
        day_budget = record.get("calorie_budget") or budget
        rows.append(
            {
                "date": cursor.isoformat(),
                "calories": calories,
                "calorie_budget": day_budget,
                "over": None if calories is None else calories > day_budget,
            }
        )
        cursor += timedelta(days=1)
    return rows


def meal_stats(days: list[dict[str, Any]], today: date) -> dict[str, int]:
    """How many days have a food log, plus current and best streaks."""
    logged = [parse_date(record["date"]) for record in days if _has_food(record)]
    if not logged:
        return {"tracked": 0, "total": 0, "streak": 0, "best": 0}
    first = min(logged)
    logged_set = {day.isoformat() for day in logged if day <= today}
    total = (today - first).days + 1
    tracked = len(logged_set)
    best = 0
    count = 0
    cursor = first
    while cursor <= today:
        if cursor.isoformat() in logged_set:
            count += 1
            best = max(best, count)
        else:
            count = 0
        cursor += timedelta(days=1)
    return {
        "tracked": tracked,
        "total": max(total, 0),
        "streak": streak(
            days,
            today,
            _meal_logged,
            habits_from=first,
        ),
        "best": best,
    }


def _meal_logged(record: dict[str, Any]) -> bool | None:
    """True when this day has food totals."""
    return True if _has_food(record) else None


def _has_food(record: dict[str, Any]) -> bool:
    """True when the record has calories or protein."""
    return record.get("calories") is not None or record.get("protein_g") is not None
