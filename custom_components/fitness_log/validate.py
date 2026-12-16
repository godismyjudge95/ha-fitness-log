"""Validation and partial upsert for a day record. No Home Assistant imports."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any

from .const import (
    DEFAULT_CALORIE_BUDGET,
    DEFAULT_FIBER_GOAL,
    DEFAULT_PROTEIN_GOAL,
    STEPS_MERGE_FORCE,
    STEPS_MERGE_MAX,
    UNSETTABLE_FIELDS,
)
from .tap import isoformat, parse_date, parse_iso_datetime, time_in_bed_min

RANGES: dict[str, tuple[float, float]] = {
    "calories": (0, 10_000),
    "protein_g": (0, 500),
    "fiber_g": (0, 200),
    "weight_lbs": (80, 500),
    "steps": (0, 100_000),
    "distance_mi": (0, 100),
    "active_min": (0, 1_440),
    "avg_hr": (30, 220),
    "exercise_cal": (0, 5_000),
    "quiet_min": (0, 240),
    "calorie_budget": (0, 10_000),
    "protein_goal": (0, 500),
    "fiber_goal": (0, 200),
}

DATETIME_FIELDS = ("bedtime", "wake", "water_at", "quiet_at")
INT_FIELDS = (
    "time_in_bed_min",
    "quiet_min",
    "steps",
    "calories",
    "exercise_cal",
    "active_min",
    "avg_hr",
)
BOOL_FIELDS = ("water", "food_partial")
FLOAT_FIELDS = (
    "weight_lbs",
    "distance_mi",
    "protein_g",
    "fiber_g",
    "calorie_budget",
    "protein_goal",
    "fiber_goal",
)


class DayValidationError(ValueError):
    """A field on a day record is out of range or the wrong type."""


def require_date(value: Any) -> date:
    """Parse a required YYYY-MM-DD."""
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    if not isinstance(value, str):
        raise DayValidationError("date is required")
    try:
        return parse_date(value)
    except ValueError as err:
        raise DayValidationError("date must be YYYY-MM-DD") from err


def _in_range(name: str, value: float) -> float:
    low, high = RANGES[name]
    if value < low or value > high:
        raise DayValidationError(f"{name} must be between {low:g} and {high:g}")
    return value


def coerce_field(name: str, value: Any) -> Any:
    """Coerce one field. Raise DayValidationError on bad input."""
    if value is None:
        return None
    if name in DATETIME_FIELDS:
        if isinstance(value, str):
            parsed = parse_iso_datetime(value)
            if parsed is None:
                raise DayValidationError(f"{name} must be an ISO datetime")
            return isoformat(parsed)
        raise DayValidationError(f"{name} must be an ISO datetime")
    if name in BOOL_FIELDS:
        if isinstance(value, bool):
            return value
        if value in (0, 1, "0", "1", "true", "false", "True", "False"):
            return value in (1, True, "1", "true", "True")
        raise DayValidationError(f"{name} must be true or false")
    if name in ("notes", "steps_source", "activity_type"):
        return str(value)
    if name in INT_FIELDS:
        try:
            number = int(value)
        except (TypeError, ValueError) as err:
            raise DayValidationError(f"{name} must be a number") from err
        if name in RANGES:
            _in_range(name, number)
        return number
    if name in FLOAT_FIELDS:
        try:
            number = float(value)
        except (TypeError, ValueError) as err:
            raise DayValidationError(f"{name} must be a number") from err
        if name in RANGES:
            _in_range(name, number)
        return number
    if name == "date":
        return require_date(value).isoformat()
    raise DayValidationError(f"unknown field {name}")


def merge_day(
    existing: dict[str, Any],
    patch: dict[str, Any],
    *,
    unset: list[str] | None = None,
    steps_merge: str = STEPS_MERGE_MAX,
) -> dict[str, Any]:
    """Partial upsert. Omitted fields stay. `unset` removes fields."""
    out = dict(existing)
    day = require_date(patch.get("date") or existing.get("date"))
    out["date"] = day.isoformat()
    for name, value in patch.items():
        if name in ("date", "unset", "steps_merge"):
            continue
        if name not in UNSETTABLE_FIELDS:
            raise DayValidationError(f"unknown field {name}")
        coerced = coerce_field(name, value)
        if name == "steps" and coerced is not None:
            previous = out.get("steps")
            if (
                steps_merge == STEPS_MERGE_MAX
                and isinstance(previous, int | float)
                and coerced < previous
            ):
                continue
            if steps_merge not in (STEPS_MERGE_MAX, STEPS_MERGE_FORCE):
                raise DayValidationError("steps_merge must be max or force")
        out[name] = coerced
    for name in unset or []:
        if name not in UNSETTABLE_FIELDS:
            raise DayValidationError(f"cannot unset {name}")
        out.pop(name, None)
        if name == "water":
            out.pop("water_at", None)
        if name == "quiet_min":
            out.pop("quiet_at", None)
    bedtime = parse_iso_datetime(out["bedtime"]) if isinstance(out.get("bedtime"), str) else None
    wake = parse_iso_datetime(out["wake"]) if isinstance(out.get("wake"), str) else None
    minutes = time_in_bed_min(bedtime, wake)
    if minutes is None:
        out.pop("time_in_bed_min", None)
    else:
        out["time_in_bed_min"] = minutes
    if "calorie_budget" not in out and out.get("calories") is not None:
        out["calorie_budget"] = DEFAULT_CALORIE_BUDGET
    if "protein_goal" not in out and out.get("protein_g") is not None:
        out["protein_goal"] = DEFAULT_PROTEIN_GOAL
    if "fiber_goal" not in out and out.get("fiber_g") is not None:
        out["fiber_goal"] = DEFAULT_FIBER_GOAL
    return out
