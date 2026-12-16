"""Coaching memory for agents. No Home Assistant imports."""

from __future__ import annotations

from typing import Any

from .const import IDEA_TAGS

COACHING_KEYS = (
    "padding_round_up",
    "padding_percent",
    "padding_min_cal",
    "daily_defaults",
    "exercise_credit",
    "food_tags",
    "notes",
    "private_goals_visible_to",
    "workout_plan",
    "updated",
)


class CoachingError(ValueError):
    """Bad coaching payload."""


def empty_coaching() -> dict[str, Any]:
    """Default coaching document."""
    return {
        "padding_round_up": True,
        "padding_percent": 10,
        "padding_min_cal": 25,
        "daily_defaults": [],
        "exercise_credit": 0.75,
        "food_tags": list(IDEA_TAGS),
        "notes": "",
        "private_goals_visible_to": "daniel",
        "workout_plan": "",
        "updated": None,
    }


def merge_coaching(existing: dict[str, Any], patch: dict[str, Any]) -> dict[str, Any]:
    """Partial upsert. Unknown keys are rejected."""
    out = empty_coaching()
    out.update({key: value for key, value in existing.items() if key in COACHING_KEYS})
    for key, value in patch.items():
        if key == "updated":
            out["updated"] = None if value in (None, "") else str(value)
            continue
        if key not in COACHING_KEYS:
            raise CoachingError(f"unknown field {key}")
        out[key] = _coerce(key, value)
    return out


def _coerce(name: str, value: Any) -> Any:
    if name == "padding_round_up":
        if isinstance(value, bool):
            return value
        raise CoachingError("padding_round_up must be true or false")
    if name == "padding_percent":
        number = _number(name, value)
        if number < 0 or number > 50:
            raise CoachingError("padding_percent must be between 0 and 50")
        return int(number)
    if name == "padding_min_cal":
        number = _number(name, value)
        if number < 0 or number > 500:
            raise CoachingError("padding_min_cal must be between 0 and 500")
        return int(number)
    if name == "exercise_credit":
        number = _number(name, value)
        if number < 0 or number > 1:
            raise CoachingError("exercise_credit must be between 0 and 1")
        return float(number)
    if name == "daily_defaults":
        if not isinstance(value, list) or any(not isinstance(item, str) for item in value):
            raise CoachingError("daily_defaults must be a list of names")
        return [item.strip() for item in value if item.strip()]
    if name == "food_tags":
        if not isinstance(value, list) or any(not isinstance(item, str) for item in value):
            raise CoachingError("food_tags must be a list of tags")
        return [item.strip() for item in value if item.strip()]
    if name in ("notes", "workout_plan", "private_goals_visible_to"):
        return "" if value is None else str(value)
    raise CoachingError(f"unknown field {name}")


def _number(name: str, value: Any) -> float:
    try:
        return float(value)
    except (TypeError, ValueError) as err:
        raise CoachingError(f"{name} must be a number") from err
