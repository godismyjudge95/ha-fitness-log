"""Streaks, food tables, and weight projection. No Home Assistant imports."""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from typing import Any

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
        rows.append({"date": record["date"], "steps": record["steps"]})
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
    *,
    start_weight: float | None,
    goal_weight: float | None,
    goal_date: date | None,
) -> dict[str, Any] | None:
    """Formula line vs actual rate. Returns None when there is not enough data.

    `formula_on_current_date` is the formula weight on the date of the last
    weigh-in, so it compares with `current` on the same day.
    """
    weights = [
        (parse_date(record["date"]), float(record["weight_lbs"]))
        for record in days
        if record.get("weight_lbs") is not None
    ]
    if not weights:
        return None
    weights.sort()
    first_date, first_weight = weights[0]
    last_date, last_weight = weights[-1]
    start = start_weight if start_weight is not None else first_weight
    start_on = first_date
    elapsed = max((last_date - start_on).days, 1)
    actual_rate = (last_weight - start) / elapsed
    remaining = None if goal_weight is None else round(last_weight - goal_weight, 2)
    change = round(last_weight - start, 2)
    projected_on_goal = None
    projected_date = None
    formula_on_current_date = None
    formula_points: list[dict[str, Any]] = []
    if goal_weight is not None and goal_date is not None and goal_date > start_on:
        total = (goal_date - start_on).days
        formula_rate = (goal_weight - start) / total
        formula_on_current_date = round(start + formula_rate * (last_date - start_on).days, 2)
        projected_on_goal = round(start + actual_rate * total, 2)
        if actual_rate < 0:
            days_to_goal = (goal_weight - last_weight) / actual_rate
            projected_date = (last_date + timedelta(days=round(days_to_goal))).isoformat()
        cursor = start_on
        step = max(total // 24, 1)
        while cursor <= goal_date:
            formula_points.append(
                {
                    "date": cursor.isoformat(),
                    "weight": round(start + formula_rate * (cursor - start_on).days, 2),
                }
            )
            cursor += timedelta(days=step)
        if formula_points[-1]["date"] != goal_date.isoformat():
            formula_points.append({"date": goal_date.isoformat(), "weight": round(goal_weight, 2)})
    actual_points = [{"date": day.isoformat(), "weight": round(value, 2)} for day, value in weights]
    burn_points: list[dict[str, Any]] = []
    if goal_date is not None and goal_date > last_date:
        span = (goal_date - last_date).days
        step = max(span // 24, 1)
        cursor = last_date
        while cursor <= goal_date:
            burned = last_weight + actual_rate * (cursor - last_date).days
            burn_points.append({"date": cursor.isoformat(), "weight": round(burned, 2)})
            cursor += timedelta(days=step)
        if burn_points[-1]["date"] != goal_date.isoformat():
            burned = last_weight + actual_rate * (goal_date - last_date).days
            burn_points.append({"date": goal_date.isoformat(), "weight": round(burned, 2)})
    return {
        "current": round(last_weight, 2),
        "current_date": last_date.isoformat(),
        "start": round(start, 2),
        "change": change,
        "remaining": remaining,
        "goal_weight": goal_weight,
        "goal_date": goal_date.isoformat() if goal_date else None,
        "formula_on_current_date": formula_on_current_date,
        "projected_on_goal_date": projected_on_goal,
        "projected_date": projected_date,
        "actual": actual_points,
        "formula": formula_points,
        "burn": burn_points,
    }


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
