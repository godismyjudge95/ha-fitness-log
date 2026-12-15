"""Predicted vs actual weight loss and burn projections. No Home Assistant imports.

This is the method of the Fitness Bot progress page: Mifflin-St Jeor BMR times an
activity factor is the daily "formula burn"; predicted loss sums
(formula burn + exercise credit - calories eaten) / 3500 over complete food days;
the projections simulate day by day from the latest weigh-in at the daily budget.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta
from itertools import pairwise
from typing import Any

CAL_PER_LB = 3500
KG_PER_LB = 0.45359237
CM_PER_IN = 2.54
MAX_PROJECTION_DAYS = 1500


@dataclass(frozen=True)
class BodyProfile:
    """Inputs for the Mifflin-St Jeor formula."""

    height_in: float
    birth_date: date
    sex: str  # "male" or "female"
    activity: float


def age_on(day: date, birth: date) -> int:
    """Whole years on `day`."""
    years = day.year - birth.year
    if (day.month, day.day) < (birth.month, birth.day):
        years -= 1
    return years


def formula_burn(lbs: float, day: date, profile: BodyProfile) -> float:
    """Mifflin-St Jeor BMR times the activity factor, in kcal per day."""
    kg = lbs * KG_PER_LB
    cm = profile.height_in * CM_PER_IN
    sex_term = 5 if profile.sex == "male" else -161
    bmr = 10 * kg + 6.25 * cm - 5 * age_on(day, profile.birth_date) + sex_term
    return bmr * profile.activity


def weight_at(points: list[tuple[date, float]], day: date) -> float:
    """Straight-line weight between weigh-ins. Flat before the first and after the last.

    `points` is sorted by date with one entry per date.
    """
    if day <= points[0][0]:
        return points[0][1]
    for (a_day, a_lbs), (b_day, b_lbs) in pairwise(points):
        if day <= b_day:
            return a_lbs + (b_lbs - a_lbs) * (day - a_day).days / (b_day - a_day).days
    return points[-1][1]


def project(
    start_lbs: float,
    start_day: date,
    goal_lbs: float,
    budget: float,
    profile: BodyProfile,
    scale: float,
) -> list[float]:
    """Daily weights from `start_day` until the goal (or MAX_PROJECTION_DAYS).

    Each day loses (formula burn * scale - budget) / 3500 pounds.
    """
    out = [start_lbs]
    lbs = start_lbs
    day = start_day
    while lbs > goal_lbs and len(out) < MAX_PROJECTION_DAYS:
        lbs -= (formula_burn(lbs, day, profile) * scale - budget) / CAL_PER_LB
        day += timedelta(days=1)
        out.append(max(lbs, goal_lbs))
    return out


def burn_check(
    days: list[dict[str, Any]],
    today: date,
    points: list[tuple[date, float]],
    start_lbs: float,
    profile: BodyProfile,
) -> dict[str, float]:
    """Predicted and actual loss from the first weigh-in to the latest one.

    A day counts when it has calories, is not `food_partial`, is before today,
    and is on or after the first weigh-in and before the latest one.
    """
    start_day = points[0][0]
    latest_day, latest_lbs = points[-1]
    window = []
    for record in days:
        day = date.fromisoformat(record["date"])
        if record.get("calories") is None or record.get("food_partial"):
            continue
        if start_day <= day < latest_day and day < today:
            window.append((day, float(record["calories"]), float(record.get("exercise_cal") or 0)))
    burns = [formula_burn(weight_at(points, day), day, profile) for day, _, _ in window]
    predicted = sum(
        (burn + credit - eat) / CAL_PER_LB
        for burn, (_, eat, credit) in zip(burns, window, strict=True)
    )
    actual = start_lbs - latest_lbs
    ratio = 1.0
    if window:
        implied = (actual * CAL_PER_LB + sum(eat - credit for _, eat, credit in window)) / len(
            window
        )
        average = sum(burns) / len(burns)
        ratio = implied / average if average else 1.0
    return {"predicted": predicted, "actual": actual, "ratio": ratio, "days": len(window)}
