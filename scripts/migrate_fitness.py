#!/usr/bin/env python3
"""Build day records from Fitness Bot CSVs. Dry-run by default. --apply posts import_days."""

from __future__ import annotations

import argparse
from collections import defaultdict
import csv
from datetime import date, datetime
import json
import os
from pathlib import Path
import re
import sys
from typing import Any
import urllib.error
import urllib.request

STEPS_RE = re.compile(r"(\d[\d,]*)\s+steps", re.I)
FIBER_NOTE_BEFORE = date(2026, 11, 30)


def parse_dt(value: str) -> datetime | None:
    text = (value or "").strip()
    if not text:
        return None
    text = text.replace("Z", "+00:00")
    try:
        return datetime.fromisoformat(text)
    except ValueError:
        for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%dT%H:%M:%S"):
            try:
                return datetime.strptime(text, fmt)
            except ValueError:
                continue
    return None


def parse_day(value: str) -> date | None:
    text = (value or "").strip()
    if not text:
        return None
    try:
        return date.fromisoformat(text[:10])
    except ValueError:
        return None


def num(value: str) -> float:
    text = (value or "").strip()
    if not text:
        return 0.0
    try:
        return float(text)
    except ValueError:
        return 0.0


def merge(days: dict[str, dict[str, Any]], day: date, **fields: Any) -> None:
    key = day.isoformat()
    row = days.setdefault(key, {"date": key})
    for name, value in fields.items():
        if value is None or value == "":
            continue
        if name == "notes":
            existing = row.get("notes") or ""
            extra = str(value)
            if extra and extra not in existing:
                row["notes"] = f"{existing}; {extra}".strip("; ") if existing else extra
            continue
        row[name] = value


def import_sleep(path: Path, days: dict[str, dict[str, Any]]) -> int:
    if not path.is_file():
        return 0
    count = 0
    with path.open(newline="", encoding="utf-8") as handle:
        for row in csv.DictReader(handle):
            day = parse_day(row.get("date") or "")
            if day is None:
                continue
            wake = parse_dt(row.get("out_of_bed") or "") or parse_dt(row.get("alarm") or "")
            bedtime = parse_dt(row.get("bedtime") or "")
            notes = (row.get("notes") or "").strip()
            prefix = "[sleep app]"
            note = f"{prefix} {notes}".strip() if notes else prefix
            fields: dict[str, Any] = {"notes": note}
            if wake is not None:
                fields["wake"] = wake.isoformat()
            if bedtime is not None:
                fields["bedtime"] = bedtime.isoformat()
            merge(days, day, **fields)
            count += 1
    return count


def import_weight(path: Path, days: dict[str, dict[str, Any]]) -> int:
    if not path.is_file():
        return 0
    last: dict[str, dict[str, str]] = {}
    with path.open(newline="", encoding="utf-8") as handle:
        for row in csv.DictReader(handle):
            day = parse_day(row.get("date") or "")
            if day is None:
                continue
            last[day.isoformat()] = row
    for key, row in last.items():
        merge(
            days,
            date.fromisoformat(key),
            weight_lbs=num(row.get("weight_lbs") or ""),
            notes=(row.get("notes") or "").strip() or None,
        )
    return len(last)


def import_steps(path: Path, days: dict[str, dict[str, Any]]) -> tuple[int, list[str]]:
    skipped: list[str] = []
    if not path.is_file():
        return 0, skipped
    count = 0
    with path.open(newline="", encoding="utf-8") as handle:
        for row in csv.DictReader(handle):
            note = row.get("steps_note") or ""
            match = STEPS_RE.search(note)
            if not match:
                continue
            day = parse_day(row.get("date") or "")
            if day is None:
                continue
            if "(final)" not in note.lower() and "(final)" not in note:
                skipped.append(f"{day.isoformat()} {note.strip()}")
                continue
            steps = int(match.group(1).replace(",", ""))
            merge(days, day, steps=steps, steps_source="manual")
            count += 1
    return count, skipped


def import_food(path: Path, days: dict[str, dict[str, Any]]) -> int:
    if not path.is_file():
        return 0
    totals: dict[str, dict[str, float]] = defaultdict(
        lambda: {"calories": 0.0, "protein_g": 0.0, "fiber_g": 0.0, "fiber_rows": 0, "rows": 0}
    )
    with path.open(newline="", encoding="utf-8") as handle:
        for row in csv.DictReader(handle):
            day = parse_day(row.get("date") or "")
            if day is None:
                continue
            bucket = totals[day.isoformat()]
            bucket["calories"] += num(row.get("calories") or "")
            bucket["protein_g"] += num(row.get("protein_g") or "")
            fiber = num(row.get("fiber_g") or "")
            bucket["fiber_g"] += fiber
            bucket["rows"] += 1
            if fiber:
                bucket["fiber_rows"] += 1
    for key, bucket in totals.items():
        day = date.fromisoformat(key)
        note = None
        if day < FIBER_NOTE_BEFORE and bucket["fiber_rows"] == 0:
            note = "fiber under-recorded"
        merge(
            days,
            day,
            calories=round(bucket["calories"]),
            protein_g=round(bucket["protein_g"], 1),
            fiber_g=round(bucket["fiber_g"], 1),
            calorie_budget=1750,
            protein_goal=120,
            fiber_goal=30,
            notes=note,
        )
    return len(totals)


def summarize(days: dict[str, dict[str, Any]]) -> dict[str, int]:
    return {
        "days": len(days),
        "sleep": sum(1 for row in days.values() if row.get("wake") or row.get("bedtime")),
        "weight": sum(1 for row in days.values() if row.get("weight_lbs") is not None),
        "steps": sum(1 for row in days.values() if row.get("steps") is not None),
        "food": sum(1 for row in days.values() if row.get("calories") is not None),
    }


def post_import(url: str, token: str, batch: list[dict[str, Any]]) -> None:
    endpoint = url.rstrip("/") + "/api/services/fitness_log/import_days"
    body = json.dumps({"days": batch}).encode()
    request = urllib.request.Request(
        endpoint,
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        response.read()


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Folder with the CSV files")
    parser.add_argument("--apply", action="store_true", help="POST import_days to Home Assistant")
    parser.add_argument("--url", default=os.environ.get("HA_FITNESS_URL", ""), help="HA base URL")
    parser.add_argument(
        "--token-env",
        default="HA_FITNESS_TOKEN",
        help="Environment variable that holds the long-lived token",
    )
    parser.add_argument("--batch-size", type=int, default=50)
    args = parser.parse_args(argv)
    source = args.source.expanduser().resolve()
    if not source.is_dir():
        print(f"Source folder not found: {source}", file=sys.stderr)
        return 1

    days: dict[str, dict[str, Any]] = {}
    sleep_n = import_sleep(source / "sleep-log.csv", days)
    weight_n = import_weight(source / "weight-log.csv", days)
    steps_n, skipped = import_steps(source / "activity-log.csv", days)
    food_n = import_food(source / "food-log.csv", days)
    counts = summarize(days)
    first_weight = next(
        (days[key] for key in sorted(days) if days[key].get("weight_lbs") is not None),
        None,
    )
    print(f"sleep rows: {sleep_n}")
    print(f"weight dates: {weight_n}")
    print(f"final steps rows: {steps_n}")
    print(f"food dates: {food_n}")
    print(f"day records: {counts['days']}")
    print(
        "fields: "
        f"sleep {counts['sleep']}, weight {counts['weight']}, "
        f"steps {counts['steps']}, food {counts['food']}"
    )
    if first_weight:
        print(f"first weigh-in: {first_weight['date']} {first_weight['weight_lbs']} lb")
    if skipped:
        print("steps rows skipped (not final):")
        for line in skipped:
            print(f"  {line}")
    if not args.apply:
        print("dry-run only; pass --apply to POST import_days")
        return 0
    token = os.environ.get(args.token_env, "")
    if not args.url or not token:
        print(
            "Need --url (or HA_FITNESS_URL) and HA_FITNESS_TOKEN in the environment",
            file=sys.stderr,
        )
        return 1
    records = [days[key] for key in sorted(days)]
    for i in range(0, len(records), args.batch_size):
        post_import(args.url, token, records[i : i + args.batch_size])
        print(f"posted {min(i + args.batch_size, len(records))} / {len(records)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
