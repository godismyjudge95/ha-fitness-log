"""Food catalog services: lookup, log, review."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util
import voluptuous as vol

from .const import (
    DOMAIN,
    EVENT_ITEM_LOGGED,
    SERVICE_APPROVE_FOOD,
    SERVICE_DELETE_ITEM,
    SERVICE_GET_FOOD_DAY,
    SERVICE_IMPORT_CATALOG,
    SERVICE_IMPORT_ITEMS,
    SERVICE_LOG_ITEM,
    SERVICE_LOOKUP_FOOD,
    SERVICE_REVIEW_FOODS,
)
from .food import (
    FOOD_BASES,
    FOOD_KINDS,
    FoodError,
    day_food_totals,
    is_placeholder_name,
    lookup_foods,
    normalize_name,
    pick_food_for_log,
    resolve_portion,
    scaled_macros,
)
from .food_store import new_food, new_portion
from .hub import FitnessLog, FitnessLogConfigEntry
from .tap import parse_date
from .validate import DayValidationError, merge_day

LOOKUP_SCHEMA = vol.Schema(
    {
        vol.Required("query"): cv.string,
        vol.Optional("limit", default=5): vol.All(vol.Coerce(int), vol.Range(min=1, max=20)),
    }
)
LOG_SCHEMA = vol.Schema(
    {
        vol.Optional("date"): cv.string,
        vol.Optional("time"): cv.string,
        vol.Optional("food_id"): vol.Coerce(int),
        vol.Optional("food"): cv.string,
        vol.Optional("item"): cv.string,
        vol.Optional("portion_id"): vol.Coerce(int),
        vol.Optional("unit"): cv.string,
        vol.Optional("quantity", default=1): vol.All(vol.Coerce(float), vol.Range(min=0.01)),
        vol.Optional("calories"): vol.All(vol.Coerce(float), vol.Range(min=0)),
        vol.Optional("protein_g"): vol.All(vol.Coerce(float), vol.Range(min=0)),
        vol.Optional("carbs_g"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=0))),
        vol.Optional("fat_g"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=0))),
        vol.Optional("fiber_g"): vol.All(vol.Coerce(float), vol.Range(min=0)),
        vol.Optional("notes"): cv.string,
        vol.Optional("client_id"): cv.string,
        vol.Optional("logged_by"): cv.string,
        vol.Optional("is_placeholder", default=False): cv.boolean,
        vol.Optional("food_partial"): cv.boolean,
        vol.Optional("servings"): cv.string,
        vol.Optional("kind"): vol.In(FOOD_KINDS),
        vol.Optional("basis"): vol.In(FOOD_BASES),
    }
)
DELETE_SCHEMA = vol.Schema({vol.Required("item_id"): vol.Coerce(int)})
GET_FOOD_DAY_SCHEMA = vol.Schema({vol.Optional("date"): cv.string})
IMPORT_CATALOG_SCHEMA = vol.Schema({vol.Required("foods"): vol.All(list, [dict])})
IMPORT_ITEMS_SCHEMA = vol.Schema({vol.Required("items"): vol.All(list, [dict])})
APPROVE_SCHEMA = vol.Schema(
    {
        vol.Required("food_id"): vol.Coerce(int),
        vol.Optional("portion_id"): vol.Coerce(int),
        vol.Optional("calories"): vol.All(vol.Coerce(float), vol.Range(min=0)),
        vol.Optional("protein_g"): vol.All(vol.Coerce(float), vol.Range(min=0)),
        vol.Optional("carbs_g"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=0))),
        vol.Optional("fat_g"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=0))),
        vol.Optional("fiber_g"): vol.All(vol.Coerce(float), vol.Range(min=0)),
        vol.Optional("notes"): cv.string,
    }
)


def _log(hass: HomeAssistant) -> FitnessLog:
    entries: list[FitnessLogConfigEntry] = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        raise ServiceValidationError("Fitness Log is not set up")
    return entries[0].runtime_data


def _public_food(food: dict[str, Any]) -> dict[str, Any]:
    return {
        "food_id": food["id"],
        "name": food["name"],
        "kind": food["kind"],
        "status": food["status"],
        "basis": food["basis"],
        "notes": food.get("notes"),
        "default_portion_id": food.get("default_portion_id"),
        "aliases": [row["alias"] for row in food.get("aliases") or []],
        "portions": food.get("portions") or [],
        "needs_review": food["status"] == "needs_review"
        or any(row.get("needs_review") for row in food.get("portions") or []),
    }


def _match_payload(row: dict[str, Any]) -> dict[str, Any]:
    food = row["food"]
    payload = _public_food(food)
    payload["score"] = row["score"]
    default = None
    default_id = food.get("default_portion_id")
    for portion in food.get("portions") or []:
        if portion["id"] == default_id:
            default = portion
            break
    payload["default_portion"] = default
    return payload


async def _apply_day_food(
    hass: HomeAssistant,
    data: FitnessLog,
    day: str,
    *,
    food_partial: bool | None = None,
) -> dict[str, Any]:
    items = data.catalog.items_for_date(day)
    totals = day_food_totals(items)
    existing = data.store.get(parse_date(day))
    if totals is None:
        patch: dict[str, Any] = {"date": day}
        unset = ["calories", "protein_g", "fiber_g"]
        if food_partial is False:
            unset.append("food_partial")
        merged = merge_day(existing, patch, unset=unset)
    else:
        patch = {"date": day, **totals}
        if food_partial is not None:
            patch["food_partial"] = food_partial
        merged = merge_day(existing, patch)
    stored = data.store.put(merged)
    from .services import _after_write

    await _after_write(hass, data, [stored])
    return stored


def _require_date(data: FitnessLog, raw: str | None) -> str:
    if raw:
        try:
            return parse_date(raw).isoformat()
        except ValueError as err:
            raise ServiceValidationError("date must be YYYY-MM-DD") from err
    return data.today().isoformat()


def _check_time(raw: str | None) -> str | None:
    if not raw:
        return None
    parts = raw.split(":")
    if len(parts) != 2 or not parts[0].isdigit() or not parts[1].isdigit():
        raise ServiceValidationError("time must be HH:MM")
    hour = int(parts[0])
    minute = int(parts[1])
    if hour < 0 or hour > 23 or minute < 0 or minute > 59:
        raise ServiceValidationError("time must be HH:MM")
    return f"{hour:02d}:{minute:02d}"


def async_register_food_services(hass: HomeAssistant) -> None:
    """Register food catalog services."""

    async def lookup_food(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        matches = lookup_foods(
            data.catalog.foods(), call.data["query"], limit=int(call.data.get("limit") or 5)
        )
        return {
            "query": call.data["query"],
            "matches": [_match_payload(row) for row in matches],
        }

    async def log_item(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        payload = dict(call.data)
        client_id = payload.get("client_id")
        if client_id:
            existing_item = data.catalog.find_by_client_id(str(client_id))
            if existing_item is not None:
                day = data.store.get(parse_date(existing_item["date"]))
                return {
                    "written": False,
                    "duplicate": True,
                    "item": existing_item,
                    "day": _day_payload(data, existing_item["date"], day),
                }
        try:
            return await _log_item(hass, data, payload)
        except FoodError as err:
            raise ServiceValidationError(str(err)) from err
        except DayValidationError as err:
            raise ServiceValidationError(str(err)) from err

    async def delete_item(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        item_id = int(call.data["item_id"])
        item = data.catalog.delete_item(item_id)
        if item is None:
            raise ServiceValidationError("item not found")
        await data.catalog.async_save_items()
        stored = await _apply_day_food(hass, data, item["date"])
        return {"deleted": item, "day": _day_payload(data, item["date"], stored)}

    async def get_food_day(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        day = _require_date(data, call.data.get("date"))
        record = data.store.get(parse_date(day))
        return _day_payload(data, day, record, include_items=True)

    async def import_catalog(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        created = 0
        skipped = 0
        now = dt_util.now().isoformat()
        try:
            for raw in call.data["foods"]:
                name = str(raw.get("name") or "").strip()
                if not name:
                    raise FoodError("each food needs a name")
                if data.catalog.find_by_normalized(normalize_name(name)):
                    skipped += 1
                    continue
                food = new_food(
                    data.catalog,
                    name=name,
                    kind=raw.get("kind") or "food",
                    status=raw.get("status") or "needs_review",
                    basis=raw.get("basis") or "estimate_padded",
                    created_at=now,
                    notes=raw.get("notes"),
                    aliases=list(raw.get("aliases") or []),
                )
                portions_in = raw.get("portions") or []
                if not portions_in:
                    raise FoodError(f"{name} needs at least one portion")
                for portion_raw in portions_in:
                    portion = new_portion(
                        data.catalog,
                        unit=str(portion_raw.get("unit") or "serving"),
                        amount=float(portion_raw.get("amount") or 1),
                        label=portion_raw.get("label"),
                        grams=portion_raw.get("grams"),
                        calories=portion_raw.get("calories"),
                        protein_g=portion_raw.get("protein_g"),
                        carbs_g=portion_raw.get("carbs_g"),
                        fat_g=portion_raw.get("fat_g"),
                        fiber_g=portion_raw.get("fiber_g"),
                        padding_note=portion_raw.get("padding_note"),
                        needs_review=bool(portion_raw.get("needs_review", False)),
                    )
                    food["portions"].append(portion)
                food["default_portion_id"] = food["portions"][0]["id"]
                if raw.get("default_unit"):
                    for portion in food["portions"]:
                        if portion["unit"] == raw["default_unit"]:
                            food["default_portion_id"] = portion["id"]
                            break
                data.catalog.put_food(food)
                created += 1
        except FoodError as err:
            raise ServiceValidationError(str(err)) from err
        await data.catalog.async_save_foods()
        data.async_notify()
        return {"created": created, "skipped": skipped}

    async def import_items(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        imported = 0
        skipped = 0
        placeholders = 0
        foods_created = 0
        dates: set[str] = set()
        foods_dirty = False
        now = dt_util.now().isoformat()
        try:
            for raw in call.data["items"]:
                client_id = raw.get("client_id")
                if client_id and data.catalog.find_by_client_id(str(client_id)):
                    skipped += 1
                    continue
                item, created, dirty = _ingest_import_item(data, raw, now)
                data.catalog.put_item(item)
                imported += 1
                dates.add(item["date"])
                if item.get("is_placeholder"):
                    placeholders += 1
                if created:
                    foods_created += 1
                foods_dirty = foods_dirty or dirty
        except (FoodError, DayValidationError, ValueError) as err:
            raise ServiceValidationError(str(err)) from err
        await data.catalog.async_save_items()
        if foods_dirty:
            await data.catalog.async_save_foods()
        last = None
        for day in sorted(dates):
            last = await _apply_day_food(hass, data, day)
        if not dates:
            data.async_notify()
        return {
            "imported": imported,
            "skipped": skipped,
            "placeholders": placeholders,
            "foods_created": foods_created,
            "days": len(dates),
            "last_day": _day_payload(data, last["date"], last) if last else None,
        }

    async def review_foods(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        rows = [
            _public_food(food)
            for food in data.catalog.foods()
            if food["status"] == "needs_review"
            or any(portion.get("needs_review") for portion in food.get("portions") or [])
        ]
        return {"foods": rows}

    async def approve_food(call: ServiceCall) -> ServiceResponse:
        data = _log(hass)
        food = data.catalog.get_food(int(call.data["food_id"]))
        if food is None:
            raise ServiceValidationError("food not found")
        portion_id = call.data.get("portion_id") or food.get("default_portion_id")
        updated = False
        for portion in food["portions"]:
            if portion_id is not None and portion["id"] != portion_id:
                continue
            for key in ("calories", "protein_g", "carbs_g", "fat_g", "fiber_g"):
                if key in call.data:
                    portion[key] = call.data[key]
                    updated = True
            portion["needs_review"] = False
        food["status"] = "approved"
        if call.data.get("notes") is not None:
            food["notes"] = call.data["notes"]
        food["updated_at"] = dt_util.now().isoformat()
        stored = data.catalog.put_food(food)
        await data.catalog.async_save_foods()
        data.async_notify()
        return {"food": _public_food(stored), "macros_updated": updated}

    hass.services.async_register(
        DOMAIN,
        SERVICE_LOOKUP_FOOD,
        lookup_food,
        schema=LOOKUP_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_LOG_ITEM,
        log_item,
        schema=LOG_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_DELETE_ITEM,
        delete_item,
        schema=DELETE_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_GET_FOOD_DAY,
        get_food_day,
        schema=GET_FOOD_DAY_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_IMPORT_CATALOG,
        import_catalog,
        schema=IMPORT_CATALOG_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_IMPORT_ITEMS,
        import_items,
        schema=IMPORT_ITEMS_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_REVIEW_FOODS,
        review_foods,
        schema=vol.Schema({}),
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_APPROVE_FOOD,
        approve_food,
        schema=APPROVE_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )


def _optional_macro(value: Any) -> float | None:
    if value is None or value == "":
        return None
    return float(value)


def _macros_conflict(portion: dict[str, Any], macros: dict[str, float | None]) -> bool:
    for key in ("calories", "protein_g", "carbs_g", "fat_g", "fiber_g"):
        left = portion.get(key)
        right = macros.get(key)
        if left is None or right is None:
            continue
        if abs(float(left) - float(right)) > 0.05:
            return True
    return False


def _ingest_import_item(
    data: FitnessLog, raw: dict[str, Any], now: str
) -> tuple[dict[str, Any], bool, bool]:
    """Turn one CSV-style row into a log item. Returns item, food_created, foods_dirty."""
    item_text = str(raw.get("item") or raw.get("item_text") or "").strip()
    if not item_text:
        raise FoodError("item is required")
    if not raw.get("date"):
        raise FoodError("date is required")
    day = _require_date(data, raw.get("date"))
    for key in ("calories", "protein_g", "fiber_g"):
        if raw.get(key) is None or raw.get(key) == "":
            raise FoodError(f"{key} is required")
    macros = {
        "calories": float(raw["calories"]),
        "protein_g": float(raw["protein_g"]),
        "carbs_g": _optional_macro(raw.get("carbs_g")),
        "fat_g": _optional_macro(raw.get("fat_g")),
        "fiber_g": float(raw["fiber_g"]),
    }
    placeholder = bool(raw.get("is_placeholder")) or is_placeholder_name(item_text)
    food = None
    portion = None
    created = False
    dirty = False
    if not placeholder:
        food = data.catalog.find_by_normalized(normalize_name(item_text))
        if food is None:
            food = new_food(
                data.catalog,
                name=item_text,
                kind="food",
                status="needs_review",
                basis="estimate_padded",
                created_at=now,
            )
            portion = new_portion(
                data.catalog,
                unit="serving",
                amount=1,
                label=str(raw.get("servings") or raw.get("servings_text") or "1"),
                grams=None,
                calories=macros["calories"],
                protein_g=macros["protein_g"],
                carbs_g=macros["carbs_g"],
                fat_g=macros["fat_g"],
                fiber_g=macros["fiber_g"],
                needs_review=True,
            )
            food["portions"] = [portion]
            food["default_portion_id"] = portion["id"]
            food = data.catalog.put_food(food)
            created = True
            dirty = True
        else:
            portion = resolve_portion(food)
            if _macros_conflict(portion, macros):
                portion["needs_review"] = True
                food["status"] = "needs_review"
                food["updated_at"] = now
                food = data.catalog.put_food(food)
                dirty = True
    notes = raw.get("notes")
    food_partial = bool(raw.get("food_partial"))
    if isinstance(notes, str) and "rest of day not yet reported" in notes.lower():
        food_partial = True
    item = {
        "id": data.catalog.new_item_id(),
        "client_id": raw.get("client_id"),
        "date": day,
        "time": _check_time(raw.get("time") or None),
        "food_id": None if placeholder else food["id"],
        "portion_id": None if placeholder or portion is None else portion["id"],
        "quantity": 1,
        "unit": None if portion is None else portion["unit"],
        "item_text": item_text,
        "servings_text": raw.get("servings") or raw.get("servings_text"),
        "calories": macros["calories"],
        "protein_g": macros["protein_g"],
        "carbs_g": macros["carbs_g"],
        "fat_g": macros["fat_g"],
        "fiber_g": macros["fiber_g"],
        "notes": notes,
        "is_placeholder": placeholder,
        "logged_by": raw.get("logged_by") or "csv_import",
        "created_at": now,
    }
    if food_partial:
        existing = data.store.get(parse_date(day))
        merged = merge_day(existing, {"date": day, "food_partial": True})
        data.store.put(merged)
    return item, created, dirty


def _day_payload(
    data: FitnessLog,
    day: str,
    record: dict[str, Any],
    *,
    include_items: bool = False,
) -> dict[str, Any]:
    items = data.catalog.items_for_date(day)
    payload: dict[str, Any] = {
        "date": day,
        "calories": record.get("calories"),
        "protein_g": record.get("protein_g"),
        "fiber_g": record.get("fiber_g"),
        "food_partial": record.get("food_partial"),
        "item_count": len(items),
    }
    if include_items:
        payload["items"] = items
    return payload


async def _log_item(
    hass: HomeAssistant, data: FitnessLog, payload: dict[str, Any]
) -> dict[str, Any]:
    day = _require_date(data, payload.get("date"))
    time_text = _check_time(payload.get("time"))
    quantity = float(payload.get("quantity") or 1)
    created_food = None
    warning = None
    food = None
    food_id = payload.get("food_id")
    food_query = payload.get("food")
    item_text = (payload.get("item") or food_query or "").strip()

    if food_id is not None:
        food = data.catalog.get_food(int(food_id))
        if food is None:
            raise FoodError("food not found")
    elif food_query:
        matches = lookup_foods(data.catalog.foods(), str(food_query), limit=5)
        food = pick_food_for_log(matches)
        if food is None:
            return {
                "written": False,
                "reason": "ambiguous" if matches else "not_found",
                "matches": [_match_payload(row) for row in matches],
            }
        food = data.catalog.get_food(food["id"])

    macros: dict[str, float | None]
    portion = None
    if food is not None:
        portion = resolve_portion(
            food, portion_id=payload.get("portion_id"), unit=payload.get("unit")
        )
        if portion.get("calories") is None or portion.get("protein_g") is None:
            raise FoodError("portion is missing calories or protein; log with explicit values")
        if portion.get("fiber_g") is None:
            raise FoodError("portion is missing fiber; log with explicit values")
        macros = scaled_macros(portion, quantity)
        if portion.get("needs_review") or food.get("status") == "needs_review":
            warning = "needs_review"
        if not item_text:
            item_text = food["name"]
    else:
        if not item_text:
            raise FoodError("item or food is required")
        for key in ("calories", "protein_g", "fiber_g"):
            if payload.get(key) is None:
                raise FoodError(f"{key} is required for a new food")
        macros = {
            "calories": float(payload["calories"]),
            "protein_g": float(payload["protein_g"]),
            "carbs_g": payload.get("carbs_g"),
            "fat_g": payload.get("fat_g"),
            "fiber_g": float(payload["fiber_g"]),
        }
        existing = data.catalog.find_by_normalized(normalize_name(item_text))
        now = dt_util.now().isoformat()
        if existing is None:
            food = new_food(
                data.catalog,
                name=item_text,
                kind=payload.get("kind") or "food",
                status="needs_review",
                basis=payload.get("basis") or "estimate_padded",
                created_at=now,
            )
            unit = (payload.get("unit") or "serving").strip()
            portion = new_portion(
                data.catalog,
                unit=unit,
                amount=quantity,
                label=payload.get("servings"),
                grams=None,
                calories=macros["calories"],
                protein_g=macros["protein_g"],
                carbs_g=macros["carbs_g"],
                fat_g=macros["fat_g"],
                fiber_g=macros["fiber_g"],
                needs_review=True,
            )
            food["portions"] = [portion]
            food["default_portion_id"] = portion["id"]
            food = data.catalog.put_food(food)
            await data.catalog.async_save_foods()
            created_food = _public_food(food)
            warning = "needs_review"
        else:
            food = existing
            warning = "name exists; logged supplied values without changing the catalog"

    item = {
        "id": data.catalog.new_item_id(),
        "client_id": payload.get("client_id"),
        "date": day,
        "time": time_text,
        "food_id": food["id"] if food else None,
        "portion_id": portion["id"] if portion else None,
        "quantity": quantity,
        "unit": portion["unit"] if portion else payload.get("unit"),
        "item_text": item_text,
        "servings_text": payload.get("servings"),
        "calories": macros["calories"],
        "protein_g": macros["protein_g"],
        "carbs_g": macros["carbs_g"],
        "fat_g": macros["fat_g"],
        "fiber_g": macros["fiber_g"],
        "notes": payload.get("notes"),
        "is_placeholder": bool(payload.get("is_placeholder")),
        "logged_by": payload.get("logged_by"),
        "created_at": dt_util.now().isoformat(),
    }
    stored_item = data.catalog.put_item(item)
    await data.catalog.async_save_items()
    food_partial = payload.get("food_partial")
    stored_day = await _apply_day_food(hass, data, day, food_partial=food_partial)
    hass.bus.async_fire(
        EVENT_ITEM_LOGGED,
        {
            "item_id": stored_item["id"],
            "date": day,
            "food_id": stored_item.get("food_id"),
        },
    )
    return {
        "written": True,
        "warning": warning,
        "item": stored_item,
        "created_food": created_food,
        "day": _day_payload(data, day, stored_day),
    }
