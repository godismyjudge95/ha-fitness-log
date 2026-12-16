"""Diagnostics. Goal weight and goal date stay out of this dump."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant

from .const import CONF_GOAL_DATE, CONF_GOAL_WEIGHT, CONF_NOTIFY
from .hub import FitnessLogConfigEntry

TO_REDACT = {CONF_GOAL_WEIGHT, CONF_GOAL_DATE, CONF_NOTIFY}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: FitnessLogConfigEntry
) -> dict[str, Any]:
    """Return options (redacted) and day counts."""
    data = entry.runtime_data
    return {
        "options": async_redact_data(dict(entry.options), TO_REDACT),
        "days": len(data.store.all_days()),
        "ideas": data.store.ideas() is not None,
        "workouts": len(data.store.workouts()),
        "foods": len(data.catalog.foods()),
        "food_items": len(data.catalog.all_items()),
        "coaching": data.coaching.get().get("updated") is not None,
    }
