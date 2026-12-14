"""Websocket API that the progress card reads."""

from __future__ import annotations

from typing import Any

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util
import voluptuous as vol

from .const import DOMAIN
from .hub import FitnessLogConfigEntry
from .progress import (
    activity_rows,
    calorie_series,
    food_rows,
    heatmap_days,
    last7_calories,
    meal_stats,
    sleep_rows,
    weekly_rows,
    weigh_in_rows,
    weight_projection,
)


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the websocket commands."""
    websocket_api.async_register_command(hass, ws_progress)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/progress"})
@callback
def ws_progress(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return today, last-7 bars, heatmap, and weight projection."""
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        connection.send_error(msg["id"], "not_configured", "Fitness Log is not set up")
        return
    entry: FitnessLogConfigEntry = entries[0]
    data = entry.runtime_data
    options = data.options
    today = data.today()
    record = data.today_record()
    days = data.store.all_days()
    projection = weight_projection(
        days,
        today,
        start_weight=options.start_weight,
        goal_weight=options.goal_weight,
        goal_date=options.goal_date,
    )
    ideas = data.store.ideas() or {}
    connection.send_result(
        msg["id"],
        {
            "date": today.isoformat(),
            "now": dt_util.now().isoformat(),
            "calories": record.get("calories"),
            "calorie_budget": record.get("calorie_budget") or options.calorie_budget,
            "protein_g": record.get("protein_g"),
            "protein_goal": record.get("protein_goal") or options.protein_goal,
            "fiber_g": record.get("fiber_g"),
            "fiber_goal": record.get("fiber_goal") or options.fiber_goal,
            "water": bool(record.get("water")),
            "quiet_min": record.get("quiet_min"),
            "steps": record.get("steps"),
            "last7": last7_calories(days, today),
            "calories_series": calorie_series(days, today),
            "heatmap": heatmap_days(days, today),
            "meals": meal_stats(days, today),
            "projection": projection,
            "ideas": {
                "markdown": ideas.get("markdown") or "",
                "updated": ideas.get("updated"),
            },
            "food": food_rows(days, today),
            "weekly": weekly_rows(days, today),
            "weigh_ins": weigh_in_rows(days),
            "activity": activity_rows(days, today),
            "sleep": sleep_rows(days, today),
            "workouts": data.store.workouts(),
        },
    )
