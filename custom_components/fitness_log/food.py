"""Food catalog matching and portion math. No Home Assistant imports."""

from __future__ import annotations

from difflib import SequenceMatcher
from typing import Any

MACRO_KEYS = ("calories", "protein_g", "carbs_g", "fat_g", "fiber_g")
FOOD_STATUSES = ("needs_review", "approved", "retired")
FOOD_KINDS = ("food", "dish", "drink", "placeholder")
FOOD_BASES = ("estimate_padded", "label", "manual")
LOOKUP_FLOOR = 0.45
LOG_AUTO_SCORE = 0.9
PLACEHOLDER_PREFIXES = (
    "unlogged meals",
    "unlogged day",
    "possible extra item",
)


class FoodError(ValueError):
    """Bad food catalog or log input."""


def is_placeholder_name(name: str) -> bool:
    """True for cushion rows that are not real foods."""
    needle = normalize_name(name)
    return any(needle.startswith(prefix) for prefix in PLACEHOLDER_PREFIXES)


def normalize_name(text: str) -> str:
    """Lowercase, trim, collapse spaces. Keep numbers and portion words."""
    s = (
        text.replace("\u201c", '"')
        .replace("\u201d", '"')
        .replace("\u2018", "'")
        .replace("\u2019", "'")
        .replace("&", " and ")
        .replace("~", "")
    )
    s = " ".join(s.lower().split())
    return s.strip(" .,;:!?")


def scaled_macros(portion: dict[str, Any], quantity: float) -> dict[str, float | None]:
    """Macros for `quantity` of this portion's unit. NULL stays NULL. 0 stays 0."""
    if quantity <= 0:
        raise FoodError("quantity must be greater than 0")
    amount = portion.get("amount")
    if amount in (None, 0):
        amount = 1.0
    factor = quantity / float(amount)
    out: dict[str, float | None] = {}
    for key in MACRO_KEYS:
        value = portion.get(key)
        out[key] = None if value is None else float(value) * factor
    return out


def day_food_totals(items: list[dict[str, Any]]) -> dict[str, float] | None:
    """Sum item macros for a date. Calories round to int. Empty list -> None."""
    if not items:
        return None
    calories = 0.0
    protein = 0.0
    fiber = 0.0
    for item in items:
        calories += float(item["calories"])
        protein += float(item["protein_g"])
        fiber += float(item["fiber_g"])
    return {
        "calories": round(calories),
        "protein_g": round(protein, 1),
        "fiber_g": round(fiber, 1),
    }


def resolve_portion(
    food: dict[str, Any],
    *,
    portion_id: int | None = None,
    unit: str | None = None,
) -> dict[str, Any]:
    """Pick one portion. Do not convert units."""
    portions: list[dict[str, Any]] = food.get("portions") or []
    if portion_id is not None:
        match = next((row for row in portions if row["id"] == portion_id), None)
        if match is None:
            raise FoodError("portion not found")
        if unit and str(match["unit"]).lower() != unit.lower():
            raise FoodError("unit_mismatch")
        return match
    if unit:
        matches = [row for row in portions if str(row["unit"]).lower() == unit.lower()]
        if not matches:
            raise FoodError("unit_mismatch")
        default_id = food.get("default_portion_id")
        return next((row for row in matches if row["id"] == default_id), matches[0])
    default_id = food.get("default_portion_id")
    match = next((row for row in portions if row["id"] == default_id), None)
    if match is None and portions:
        match = portions[0]
    if match is None:
        raise FoodError("food has no portions")
    return match


def _names_for(food: dict[str, Any]) -> list[str]:
    names = [food["normalized_name"]]
    for alias in food.get("aliases") or []:
        names.append(alias["normalized"])
    return names


def _score(query: str, name: str) -> float:
    if query == name:
        return 1.0
    tokens_q = set(query.split())
    tokens_n = set(name.split())
    contained = 0.0
    if query in name:
        contained = 0.88
    elif name in query:
        contained = 0.8
    overlap = 0.0
    if tokens_q and tokens_q <= tokens_n:
        overlap = 0.8 + 0.2 * (len(tokens_q) / max(len(tokens_n), 1))
    elif tokens_q:
        overlap = 0.55 * len(tokens_q & tokens_n) / len(tokens_q)
    ratio = SequenceMatcher(None, query, name).ratio()
    prefix = 0.92 if name.startswith(query) or query.startswith(name) else 0.0
    return max(contained, overlap, ratio, prefix)


def lookup_foods(
    foods: list[dict[str, Any]], query: str, *, limit: int = 5
) -> list[dict[str, Any]]:
    """Rank catalog foods. Retired foods are skipped."""
    needle = normalize_name(query)
    if not needle:
        return []
    ranked: list[tuple[float, dict[str, Any]]] = []
    for food in foods:
        if food.get("status") == "retired":
            continue
        best = max(_score(needle, name) for name in _names_for(food))
        if best >= LOOKUP_FLOOR:
            ranked.append((best, food))
    ranked.sort(key=lambda row: (-row[0], row[1]["name"].lower()))
    out: list[dict[str, Any]] = []
    for score, food in ranked[:limit]:
        out.append({"score": round(score, 3), "food": food})
    return out


def pick_food_for_log(matches: list[dict[str, Any]]) -> dict[str, Any] | None:
    """One catalog hit is enough to log. Close rivals stay ambiguous."""
    if not matches:
        return None
    top = matches[0]
    if top["score"] < LOG_AUTO_SCORE:
        return None
    if len(matches) > 1 and matches[1]["score"] >= top["score"] - 0.05:
        return None
    return top["food"]
