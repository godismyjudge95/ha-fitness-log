"""Tap rules: sleep toggle, water, quiet, and day boundaries."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from custom_components.fitness_log.const import DEFAULT_DAY_START, DEFAULT_QUIET_GOAL_MIN
from custom_components.fitness_log.tap import (
    apply_quiet,
    apply_sleep,
    apply_tap,
    apply_water,
    empty_day,
    logical_date,
    parse_hhmm,
    sleep_tap_kind,
    time_in_bed_min,
)

TZ = ZoneInfo("America/New_York")
DAY_START = parse_hhmm(DEFAULT_DAY_START, DEFAULT_DAY_START)


def at(text: str) -> datetime:
    return datetime.fromisoformat(text).replace(tzinfo=TZ)


def test_logical_date_uses_03_00_boundary() -> None:
    assert logical_date(at("2026-12-15T02:59:00"), DAY_START).isoformat() == "2026-12-14"
    assert logical_date(at("2026-12-15T03:00:00"), DAY_START).isoformat() == "2026-12-15"


def test_sleep_kind_wake_window() -> None:
    assert sleep_tap_kind(at("2026-12-15T03:00:00"), DAY_START) == (
        datetime(2026, 12, 15).date(),
        "wake",
    )
    assert sleep_tap_kind(at("2026-12-15T13:59:00"), DAY_START) == (
        datetime(2026, 12, 15).date(),
        "wake",
    )
    assert sleep_tap_kind(at("2026-12-15T14:00:00"), DAY_START)[1] == "bed"
    assert sleep_tap_kind(at("2026-12-15T14:00:00"), DAY_START)[0].isoformat() == "2026-12-16"


def test_bed_after_midnight_stays_on_same_date() -> None:
    day, kind = sleep_tap_kind(at("2026-12-16T00:27:00"), DAY_START)
    assert kind == "bed"
    assert day.isoformat() == "2026-12-16"


def test_bed_at_23_50_belongs_to_next_date() -> None:
    day, kind = sleep_tap_kind(at("2026-12-15T23:50:00"), DAY_START)
    assert kind == "bed"
    assert day.isoformat() == "2026-12-16"


def test_first_wake_wins() -> None:
    first = apply_sleep({}, at("2026-12-15T06:02:00"), DAY_START)
    assert first.accepted
    assert first.message == "Up logged 06:02"
    second = apply_sleep(first.record, at("2026-12-15T07:10:00"), DAY_START)
    assert not second.accepted
    assert second.message == "already logged"
    assert second.record["wake"].startswith("2026-12-15T06:02:00")


def test_latest_bedtime_wins() -> None:
    first = apply_sleep({}, at("2026-12-15T22:00:00"), DAY_START)
    second = apply_sleep(first.record, at("2026-12-15T23:12:00"), DAY_START)
    assert second.accepted
    assert second.record["bedtime"].startswith("2026-12-15T23:12:00")
    assert second.date.isoformat() == "2026-12-16"


def test_bed_then_wake_sets_time_in_bed() -> None:
    bed = apply_sleep({}, at("2026-12-15T23:10:00"), DAY_START)
    wake = apply_sleep(bed.record, at("2026-12-16T06:02:00"), DAY_START)
    assert wake.accepted
    assert wake.date.isoformat() == "2026-12-16"
    assert wake.record["time_in_bed_min"] == 412


def test_time_in_bed_rejects_out_of_range() -> None:
    bed = at("2026-12-15T23:00:00")
    too_short = at("2026-12-16T00:30:00")
    too_long = at("2026-12-16T16:30:00")
    assert time_in_bed_min(bed, too_short) is None
    assert time_in_bed_min(bed, too_long) is None


def test_water_first_tap_wins() -> None:
    first = apply_water({}, at("2026-12-15T06:05:00"), DAY_START)
    assert first.accepted
    assert first.record["water"] is True
    second = apply_water(first.record, at("2026-12-15T07:00:00"), DAY_START)
    assert not second.accepted
    assert second.record["water_at"].startswith("2026-12-15T06:05:00")


def test_water_before_03_00_is_previous_day() -> None:
    result = apply_water({}, at("2026-12-15T02:30:00"), DAY_START)
    assert result.date.isoformat() == "2026-12-14"


def test_quiet_without_minutes_uses_goal() -> None:
    result = apply_quiet({}, at("2026-12-15T06:45:00"), DAY_START, None, DEFAULT_QUIET_GOAL_MIN)
    assert result.accepted
    assert result.record["quiet_min"] == 30
    again = apply_quiet(
        result.record, at("2026-12-15T07:00:00"), DAY_START, None, DEFAULT_QUIET_GOAL_MIN
    )
    assert again.record["quiet_min"] == 30
    assert again.record["quiet_at"].startswith("2026-12-15T06:45:00")


def test_quiet_keeps_max_when_already_higher() -> None:
    start = apply_quiet({}, at("2026-12-15T06:45:00"), DAY_START, 45, DEFAULT_QUIET_GOAL_MIN)
    again = apply_quiet(
        start.record, at("2026-12-15T07:00:00"), DAY_START, None, DEFAULT_QUIET_GOAL_MIN
    )
    assert again.record["quiet_min"] == 45


def test_quiet_minutes_override() -> None:
    start = apply_quiet({}, at("2026-12-15T06:45:00"), DAY_START, 30, DEFAULT_QUIET_GOAL_MIN)
    again = apply_quiet(
        start.record, at("2026-12-15T07:00:00"), DAY_START, 20, DEFAULT_QUIET_GOAL_MIN
    )
    assert again.record["quiet_min"] == 20


def test_dst_spring_forward_time_in_bed() -> None:
    # 2026-03-08 clocks skip 02:00. 01:00 to 06:00 is 4 hours, not 5.
    bed = apply_sleep({}, at("2026-03-08T01:00:00"), DAY_START)
    # 01:00 is before 03:00, so this is a bed tap on 2026-03-08.
    wake = apply_sleep(bed.record, at("2026-03-08T06:00:00"), DAY_START)
    assert wake.record["time_in_bed_min"] == 240


def test_dst_fall_back_time_in_bed() -> None:
    # 2026-11-01 clocks repeat 01:00. EDT then EST: 00:30-04:00 to 06:30-05:00 is 7 h.
    bed = datetime(2026, 11, 1, 0, 30, tzinfo=timezone(timedelta(hours=-4)))
    wake = datetime(2026, 11, 1, 6, 30, tzinfo=timezone(timedelta(hours=-5)))
    assert time_in_bed_min(bed, wake) == 420


def test_apply_tap_unknown_event() -> None:
    result = apply_tap(
        empty_day(at("2026-12-15T06:00:00").date()), "coffee", at("2026-12-15T06:00:00")
    )
    assert not result.accepted
