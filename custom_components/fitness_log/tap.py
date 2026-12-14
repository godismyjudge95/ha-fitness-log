"""Tap rules and day-record helpers. No Home Assistant imports."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from typing import Any, Literal

from .const import (
    DEFAULT_DAY_START,
    DEFAULT_QUIET_GOAL_MIN,
    DEFAULT_WAKE_GRACE_MIN,
    DEFAULT_WAKE_TARGET,
    EVENT_QUIET,
    EVENT_SLEEP,
    EVENT_WATER,
    MAX_TIME_IN_BED_MIN,
    MIN_TIME_IN_BED_MIN,
    SLEEP_WAKE_END_HOUR,
)

SleepKind = Literal["wake", "bed"]


def parse_hhmm(value: str, default: str) -> time:
    """Parse HH:MM. Fall back to default if the value is empty or invalid."""
    raw = (value or default).strip()
    parts = raw.split(":")
    try:
        hour = int(parts[0])
        minute = int(parts[1]) if len(parts) > 1 else 0
        return time(hour, minute)
    except (ValueError, IndexError):
        parts = default.split(":")
        return time(int(parts[0]), int(parts[1]))


def parse_iso_datetime(value: str | None) -> datetime | None:
    """Parse an ISO datetime, including a trailing Z."""
    if not value:
        return None
    text = value.replace("Z", "+00:00")
    try:
        return datetime.fromisoformat(text)
    except ValueError:
        return None


def isoformat(value: datetime | None) -> str | None:
    """ISO-8601 with offset, or None."""
    if value is None:
        return None
    return value.isoformat()


def parse_date(value: str) -> date:
    """Parse YYYY-MM-DD."""
    return date.fromisoformat(value)


def logical_date(at: datetime, day_start: time) -> date:
    """Calendar date of the fitness day that contains `at`.

    Times before `day_start` belong to the previous date.
    """
    if at.timetz().replace(tzinfo=None) < day_start:
        return at.date() - timedelta(days=1)
    return at.date()


def sleep_tap_kind(at: datetime, day_start: time) -> tuple[date, SleepKind]:
    """Return the record date and whether this sleep tap is wake or bed.

    03:00 <= t < 14:00 -> wake on t.date.
    14:00 <= t -> bed on t.date + 1.
    00:00 <= t < day_start -> bed on t.date.
    """
    clock = at.timetz().replace(tzinfo=None)
    wake_end = time(SLEEP_WAKE_END_HOUR, 0)
    if day_start <= clock < wake_end:
        return at.date(), "wake"
    if clock >= wake_end:
        return at.date() + timedelta(days=1), "bed"
    return at.date(), "bed"


def time_in_bed_min(bedtime: datetime | None, wake: datetime | None) -> int | None:
    """Minutes between bed and wake, or None if outside 2-16 h."""
    if bedtime is None or wake is None:
        return None
    minutes = int((wake - bedtime).total_seconds() // 60)
    if MIN_TIME_IN_BED_MIN <= minutes <= MAX_TIME_IN_BED_MIN:
        return minutes
    return None


def wake_clock_hours(wake: datetime) -> float:
    """Hours since local midnight of the wake date."""
    midnight = datetime.combine(wake.date(), time.min, tzinfo=wake.tzinfo)
    return (wake - midnight).total_seconds() / 3600


def bed_clock_hours(bedtime: datetime, wake_date: date) -> float:
    """Hours since midnight of the day before the wake date.

    23:12 the evening before is 23.2. 00:27 after midnight is 24.45.
    """
    prev_midnight = datetime.combine(wake_date - timedelta(days=1), time.min, tzinfo=bedtime.tzinfo)
    return (bedtime - prev_midnight).total_seconds() / 3600


def wake_by_target(
    wake: datetime | None,
    wake_target: time,
    grace_min: int,
) -> bool | None:
    """True when wake is on or before target + grace. None when there is no wake."""
    if wake is None:
        return None
    target = datetime.combine(wake.date(), wake_target, tzinfo=wake.tzinfo)
    latest = target + timedelta(minutes=grace_min)
    return wake <= latest


def quiet_goal_met(quiet_min: int | None, goal_min: int) -> bool | None:
    """True when quiet minutes meet the goal. None when there is no quiet time."""
    if quiet_min is None:
        return None
    return quiet_min >= goal_min


def empty_day(day: date) -> dict[str, Any]:
    """A day record with only the date filled."""
    return {"date": day.isoformat()}


def record_datetime(record: dict[str, Any], field: str) -> datetime | None:
    """Read an ISO datetime field from a stored record."""
    value = record.get(field)
    if isinstance(value, datetime):
        return value
    if isinstance(value, str):
        return parse_iso_datetime(value)
    return None


def derived_fields(
    record: dict[str, Any],
    *,
    wake_target: time,
    wake_grace_min: int,
    quiet_goal_min: int,
) -> dict[str, Any]:
    """Add wake_by_target and quiet_goal_met without changing stored fields."""
    wake = record_datetime(record, "wake")
    quiet = record.get("quiet_min")
    quiet_min = int(quiet) if isinstance(quiet, int | float) else None
    return {
        **record,
        "wake_by_target": wake_by_target(wake, wake_target, wake_grace_min),
        "quiet_goal_met": quiet_goal_met(quiet_min, quiet_goal_min),
    }


@dataclass(frozen=True)
class TapResult:
    """Outcome of one tap."""

    accepted: bool
    message: str
    date: date
    record: dict[str, Any]


def apply_sleep(record: dict[str, Any], at: datetime, day_start: time) -> TapResult:
    """Apply a sleep tap. First wake wins. Latest bedtime wins."""
    day, kind = sleep_tap_kind(at, day_start)
    if record.get("date") != day.isoformat():
        record = {**record, "date": day.isoformat()} if record else empty_day(day)

    if kind == "wake":
        existing = record_datetime(record, "wake")
        if existing is not None:
            return TapResult(False, "already logged", day, record)
        updated = {**record, "wake": isoformat(at)}
        updated["time_in_bed_min"] = time_in_bed_min(record_datetime(updated, "bedtime"), at)
        clock = at.strftime("%H:%M")
        return TapResult(True, f"Up logged {clock}", day, updated)

    updated = {**record, "bedtime": isoformat(at)}
    updated["time_in_bed_min"] = time_in_bed_min(at, record_datetime(updated, "wake"))
    clock = at.strftime("%H:%M")
    return TapResult(True, f"Bed logged {clock}", day, updated)


def apply_water(record: dict[str, Any], at: datetime, day_start: time) -> TapResult:
    """First water tap of the logical day wins."""
    day = logical_date(at, day_start)
    if record.get("date") != day.isoformat():
        record = {**record, "date": day.isoformat()} if record else empty_day(day)
    if record.get("water"):
        return TapResult(False, "already logged", day, record)
    updated = {**record, "water": True, "water_at": isoformat(at)}
    clock = at.strftime("%H:%M")
    return TapResult(True, f"Water logged {clock}", day, updated)


def apply_quiet(
    record: dict[str, Any],
    at: datetime,
    day_start: time,
    minutes: int | None,
    goal_min: int,
) -> TapResult:
    """Set quiet minutes. An explicit value overwrites. Else keep the max with the goal."""
    day = logical_date(at, day_start)
    if record.get("date") != day.isoformat():
        record = {**record, "date": day.isoformat()} if record else empty_day(day)
    existing = record.get("quiet_min")
    existing_min = int(existing) if isinstance(existing, int | float) else None
    if minutes is not None:
        quiet_min = minutes
    elif existing_min is None:
        quiet_min = goal_min
    else:
        quiet_min = max(existing_min, goal_min)
    updated = {**record, "quiet_min": quiet_min}
    if record.get("quiet_at") is None:
        updated["quiet_at"] = isoformat(at)
    return TapResult(True, f"Quiet time {quiet_min} min", day, updated)


def apply_tap(
    record: dict[str, Any],
    event: str,
    at: datetime,
    *,
    minutes: int | None = None,
    day_start: time | None = None,
    quiet_goal_min: int = DEFAULT_QUIET_GOAL_MIN,
) -> TapResult:
    """Dispatch a tap to the matching rule."""
    start = day_start or parse_hhmm(DEFAULT_DAY_START, DEFAULT_DAY_START)
    if event == EVENT_SLEEP:
        return apply_sleep(record, at, start)
    if event == EVENT_WATER:
        return apply_water(record, at, start)
    if event == EVENT_QUIET:
        return apply_quiet(record, at, start, minutes, quiet_goal_min)
    day = logical_date(at, start)
    return TapResult(False, f"unknown event {event}", day, record)


def options_times(
    wake_target: str = DEFAULT_WAKE_TARGET,
    wake_grace_min: int = DEFAULT_WAKE_GRACE_MIN,
    day_start: str = DEFAULT_DAY_START,
) -> tuple[time, int, time]:
    """Parse the usual option strings."""
    return (
        parse_hhmm(wake_target, DEFAULT_WAKE_TARGET),
        wake_grace_min,
        parse_hhmm(day_start, DEFAULT_DAY_START),
    )
