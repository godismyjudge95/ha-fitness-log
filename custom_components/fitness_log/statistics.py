"""External statistics for charts. Corrections overwrite the same local-midnight hour."""

from __future__ import annotations

from datetime import date, datetime, time
from typing import Any
from zoneinfo import ZoneInfo

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .progress import statistic_point
from .tap import parse_date, record_datetime, wake_by_target

STAT_FIELDS: tuple[tuple[str, str | None, str], ...] = (
    ("time_in_bed", "h", "Time in bed"),
    ("wake_clock", "h", "Wake clock"),
    ("bed_clock", "h", "Bed clock"),
    ("water", None, "Water"),
    ("quiet_min", "min", "Quiet minutes"),
    ("wake_by_target", None, "Wake by target"),
    ("steps", "steps", "Steps"),
    ("weight", "lb", "Weight"),
    ("calories", "kcal", "Calories"),
    ("calorie_budget", "kcal", "Calorie budget"),
    ("protein", "g", "Protein"),
    ("fiber", "g", "Fiber"),
)


def local_midnight_utc(day: date, tz) -> datetime:
    """Local midnight of `day` as UTC. Always a whole hour on this timezone."""
    start = datetime.combine(day, time.min, tzinfo=tz)
    return start.astimezone(dt_util.UTC)


def _metadata(stat_id: str, name: str, unit: str | None) -> dict[str, Any]:
    meta: dict[str, Any] = {
        "has_mean": True,
        "has_sum": False,
        "name": name,
        "source": DOMAIN,
        "statistic_id": f"{DOMAIN}:{stat_id}",
        "unit_class": None,
        "unit_of_measurement": unit,
    }
    try:
        from homeassistant.components.recorder.models.statistics import StatisticMeanType

        meta["mean_type"] = StatisticMeanType.ARITHMETIC
    except ImportError:
        pass
    return meta


def _value(record: dict[str, Any], field: str, wake_target, grace_min: int) -> float | None:
    if field == "wake_by_target":
        flag = wake_by_target(record_datetime(record, "wake"), wake_target, grace_min)
        if flag is None:
            return None
        return 1.0 if flag else 0.0
    return statistic_point(record, field)


def import_days(
    hass: HomeAssistant,
    records: list[dict[str, Any]],
    *,
    wake_target,
    wake_grace_min: int,
) -> None:
    """Re-import statistics for the given days. Unset fields are skipped.

    Recorder has no per-hour delete for external statistics. A field that is
    unset on a date keeps its last imported value until that date is imported
    again with a number.
    """
    if not records:
        return
    try:
        from homeassistant.components.recorder.statistics import async_add_external_statistics
    except ImportError:
        return
    tz = dt_util.get_default_time_zone()
    if isinstance(tz, str):
        tz = ZoneInfo(tz)
    buckets: dict[str, list[dict[str, Any]]] = {field: [] for field, _, _ in STAT_FIELDS}
    for record in records:
        day = parse_date(record["date"])
        start = local_midnight_utc(day, tz)
        for field, _, _ in STAT_FIELDS:
            value = _value(record, field, wake_target, wake_grace_min)
            if value is None:
                continue
            buckets[field].append({"start": start, "mean": value, "min": value, "max": value})
    for field, unit, name in STAT_FIELDS:
        points = buckets[field]
        if not points:
            continue
        async_add_external_statistics(hass, _metadata(field, name, unit), points)
