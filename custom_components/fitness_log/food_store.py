"""JSON stores for the food catalog and item-level log."""

from __future__ import annotations

from copy import deepcopy
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .food import FoodError, normalize_name

FOODS_STORAGE_KEY = "fitness_log_foods"
ITEMS_STORAGE_KEY = "fitness_log_items"
FOODS_STORAGE_VERSION = 1
ITEMS_STORAGE_VERSION = 1


def _copy_food(food: dict[str, Any]) -> dict[str, Any]:
    return deepcopy(food)


class FoodCatalog:
    """Foods, portions, aliases, and log items."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._foods_store: Store[dict[str, Any]] = Store(
            hass, FOODS_STORAGE_VERSION, FOODS_STORAGE_KEY
        )
        self._items_store: Store[dict[str, Any]] = Store(
            hass, ITEMS_STORAGE_VERSION, ITEMS_STORAGE_KEY
        )
        self._foods: dict[int, dict[str, Any]] = {}
        self._items: dict[int, dict[str, Any]] = {}
        self._next_food_id = 1
        self._next_portion_id = 1
        self._next_item_id = 1

    async def async_load(self) -> None:
        """Restore catalog and items from disk."""
        foods_data = await self._foods_store.async_load() or {}
        raw_foods = foods_data.get("foods") or {}
        self._foods = {
            int(key): dict(value) for key, value in raw_foods.items() if isinstance(value, dict)
        }
        self._next_food_id = int(foods_data.get("next_food_id") or 1)
        self._next_portion_id = int(foods_data.get("next_portion_id") or 1)
        if self._foods:
            self._next_food_id = max(self._next_food_id, max(self._foods) + 1)
            portion_ids = [
                int(portion["id"])
                for food in self._foods.values()
                for portion in food.get("portions") or []
            ]
            if portion_ids:
                self._next_portion_id = max(self._next_portion_id, max(portion_ids) + 1)
        items_data = await self._items_store.async_load() or {}
        raw_items = items_data.get("items") or {}
        self._items = {
            int(key): dict(value) for key, value in raw_items.items() if isinstance(value, dict)
        }
        self._next_item_id = int(items_data.get("next_item_id") or 1)
        if self._items:
            self._next_item_id = max(self._next_item_id, max(self._items) + 1)

    async def async_save_foods(self) -> None:
        await self._foods_store.async_save(
            {
                "foods": {str(key): value for key, value in self._foods.items()},
                "next_food_id": self._next_food_id,
                "next_portion_id": self._next_portion_id,
            }
        )

    async def async_save_items(self) -> None:
        await self._items_store.async_save(
            {
                "items": {str(key): value for key, value in self._items.items()},
                "next_item_id": self._next_item_id,
            }
        )

    def foods(self) -> list[dict[str, Any]]:
        return [_copy_food(food) for food in self._foods.values()]

    def get_food(self, food_id: int) -> dict[str, Any] | None:
        food = self._foods.get(food_id)
        return _copy_food(food) if food else None

    def find_by_normalized(self, normalized: str) -> dict[str, Any] | None:
        for food in self._foods.values():
            if food.get("status") == "retired":
                continue
            if food["normalized_name"] == normalized:
                return _copy_food(food)
            for alias in food.get("aliases") or []:
                if alias["normalized"] == normalized:
                    return _copy_food(food)
        return None

    def put_food(self, food: dict[str, Any]) -> dict[str, Any]:
        stored = deepcopy(food)
        food_id = int(stored["id"])
        self._foods[food_id] = stored
        return _copy_food(stored)

    def new_food_id(self) -> int:
        food_id = self._next_food_id
        self._next_food_id += 1
        return food_id

    def new_portion_id(self) -> int:
        portion_id = self._next_portion_id
        self._next_portion_id += 1
        return portion_id

    def new_item_id(self) -> int:
        item_id = self._next_item_id
        self._next_item_id += 1
        return item_id

    def items_for_date(self, day: str) -> list[dict[str, Any]]:
        rows = [item for item in self._items.values() if item["date"] == day]
        rows.sort(key=lambda item: (item.get("time") or "", item["id"]))
        return [deepcopy(item) for item in rows]

    def all_items(self) -> list[dict[str, Any]]:
        return [deepcopy(item) for item in self._items.values()]

    def get_item(self, item_id: int) -> dict[str, Any] | None:
        item = self._items.get(item_id)
        return deepcopy(item) if item else None

    def find_by_client_id(self, client_id: str) -> dict[str, Any] | None:
        for item in self._items.values():
            if item.get("client_id") == client_id:
                return deepcopy(item)
        return None

    def put_item(self, item: dict[str, Any]) -> dict[str, Any]:
        stored = deepcopy(item)
        self._items[int(stored["id"])] = stored
        return deepcopy(stored)

    def delete_item(self, item_id: int) -> dict[str, Any] | None:
        item = self._items.pop(item_id, None)
        return deepcopy(item) if item else None

    def assert_alias_free(self, normalized: str, *, except_food_id: int | None = None) -> None:
        """Raise if this normalized name already belongs to another food."""
        existing = self.find_by_normalized(normalized)
        if existing is None:
            return
        if except_food_id is not None and existing["id"] == except_food_id:
            return
        raise FoodError(f"name already exists as food {existing['id']}")


def new_portion(
    catalog: FoodCatalog,
    *,
    unit: str,
    amount: float,
    label: str | None,
    grams: float | None,
    calories: float | None,
    protein_g: float | None,
    carbs_g: float | None,
    fat_g: float | None,
    fiber_g: float | None,
    padding_note: str | None = None,
    needs_review: bool = False,
) -> dict[str, Any]:
    """One portion row."""
    unit_clean = unit.strip()
    if not unit_clean:
        raise FoodError("unit is required")
    label_text = label or f"{amount:g} {unit_clean}"
    return {
        "id": catalog.new_portion_id(),
        "unit": unit_clean,
        "amount": amount,
        "label": label_text,
        "grams": grams,
        "calories": calories,
        "protein_g": protein_g,
        "carbs_g": carbs_g,
        "fat_g": fat_g,
        "fiber_g": fiber_g,
        "padding_note": padding_note,
        "needs_review": needs_review,
    }


def new_food(
    catalog: FoodCatalog,
    *,
    name: str,
    kind: str,
    status: str,
    basis: str,
    created_at: str,
    notes: str | None = None,
    aliases: list[str] | None = None,
) -> dict[str, Any]:
    """One catalog food with no portions yet."""
    normalized = normalize_name(name)
    if not normalized:
        raise FoodError("name is required")
    catalog.assert_alias_free(normalized)
    food_id = catalog.new_food_id()
    alias_rows = []
    for alias in aliases or []:
        alias_norm = normalize_name(alias)
        if not alias_norm or alias_norm == normalized:
            continue
        catalog.assert_alias_free(alias_norm)
        alias_rows.append({"alias": alias, "normalized": alias_norm, "portion_id": None})
    return {
        "id": food_id,
        "name": name.strip(),
        "normalized_name": normalized,
        "kind": kind,
        "status": status,
        "basis": basis,
        "notes": notes,
        "default_portion_id": None,
        "aliases": alias_rows,
        "portions": [],
        "created_at": created_at,
        "updated_at": created_at,
    }
