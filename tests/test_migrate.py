"""CSV import rules for migrate_fitness.py."""

from __future__ import annotations

import csv
from pathlib import Path

from scripts.migrate_fitness import (
    import_food,
    import_sleep,
    import_steps,
    import_weight,
    summarize,
)


def _write(path: Path, header: list[str], rows: list[list[str]]) -> None:
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(header)
        writer.writerows(rows)


def test_sleep_uses_out_of_bed_and_prefixes_notes(tmp_path: Path) -> None:
    path = tmp_path / "sleep-log.csv"
    _write(
        path,
        ["date", "bedtime", "alarm", "out_of_bed", "notes"],
        [
            [
                "2026-12-16",
                "2026-12-15T23:10:00-05:00",
                "2026-12-16T06:00:00-05:00",
                "2026-12-16T06:02:00-05:00",
                "ok",
            ]
        ],
    )
    days: dict = {}
    assert import_sleep(path, days) == 1
    row = days["2026-12-16"]
    assert row["wake"].startswith("2026-12-16T06:02:00")
    assert row["notes"].startswith("[sleep app]")


def test_weight_last_row_wins(tmp_path: Path) -> None:
    path = tmp_path / "weight-log.csv"
    _write(
        path,
        ["date", "weight_lbs", "notes"],
        [
            ["2026-10-17", "210.7", "start"],
            ["2026-10-17", "210.5", "repeat"],
        ],
    )
    days: dict = {}
    assert import_weight(path, days) == 1
    assert days["2026-10-17"]["weight_lbs"] == 210.5


def test_steps_only_final(tmp_path: Path) -> None:
    path = tmp_path / "activity-log.csv"
    _write(
        path,
        [
            "date",
            "start",
            "end",
            "activity",
            "distance_mi",
            "active_min",
            "calories",
            "avg_hr",
            "steps_note",
        ],
        [
            ["2026-12-13", "", "", "walk", "", "", "", "", "5183 steps (final) 0 credit"],
            ["2026-12-13", "", "", "walk", "", "", "", "", "723 steps as of 11:40"],
        ],
    )
    days: dict = {}
    count, skipped = import_steps(path, days)
    assert count == 1
    assert days["2026-12-13"]["steps"] == 5183
    assert skipped and "11:40" in skipped[0]


def test_food_sums_and_fiber_note(tmp_path: Path) -> None:
    path = tmp_path / "food-log.csv"
    _write(
        path,
        [
            "date",
            "time",
            "item",
            "servings",
            "calories",
            "protein_g",
            "carbs_g",
            "fat_g",
            "fiber_g",
            "notes",
        ],
        [
            ["2026-11-01", "08:00", "eggs", "1", "200", "12", "0", "14", "0", ""],
            ["2026-11-01", "12:00", "rice", "1", "300", "6", "60", "1", "0", ""],
        ],
    )
    days: dict = {}
    assert import_food(path, days) == 1
    row = days["2026-11-01"]
    assert row["calories"] == 500
    assert row["protein_g"] == 18.0
    assert row["calorie_budget"] == 1750
    assert "fiber under-recorded" in row["notes"]
    assert summarize(days)["food"] == 1
