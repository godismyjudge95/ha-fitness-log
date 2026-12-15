"""Websocket API that the progress card subscribes to."""

from __future__ import annotations

from typing import Any

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util
import voluptuous as vol

from .const import DOMAIN, SIGNAL_UPDATED
from .hub import FitnessLog, FitnessLogConfigEntry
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
    websocket_api.async_register_command(hass, ws_subscribe)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send the progress page now, after every write, and every 15 minutes.

    The timer moves the page to the next fitness day without a write.
    The event is null while Fitness Log is not set up.
    """

    @callback
    def send(*_: Any) -> None:
        entries: list[FitnessLogConfigEntry] = hass.config_entries.async_loaded_entries(DOMAIN)
        payload = progress_payload(entries[0].runtime_data) if entries else None
        connection.send_message(websocket_api.event_message(msg["id"], payload))

    unsubs = [
        async_dispatcher_connect(hass, SIGNAL_UPDATED, send),
        async_track_time_change(hass, send, minute="/15", second=0),
    ]

    @callback
    def unsubscribe() -> None:
        for unsub in unsubs:
            unsub()

    connection.subscriptions[msg["id"]] = unsubscribe
    connection.send_result(msg["id"])
    send()


def progress_payload(data: FitnessLog) -> dict[str, Any]:
    """Everything the progress page shows."""
    options = data.options
    today = data.today()
    record = data.today_record()
    days = data.store.all_days()
    budget = options.calorie_budget
    ideas = data.store.ideas()
    return {
        "date": today.isoformat(),
        "now": dt_util.now().isoformat(),
        "calories": record.get("calories"),
        "calorie_budget": record.get("calorie_budget") or budget,
        "protein_g": record.get("protein_g"),
        "protein_goal": record.get("protein_goal") or options.protein_goal,
        "fiber_g": record.get("fiber_g"),
        "water": bool(record.get("water")),
        "quiet_min": record.get("quiet_min"),
        "wake": record.get("wake"),
        "last7": last7_calories(days, today, budget=budget),
        "calories_series": calorie_series(days, today, budget=budget),
        "heatmap": heatmap_days(days, today, budget=budget),
        "meals": meal_stats(days, today),
        "projection": weight_projection(
            days,
            today,
            start_weight=options.start_weight,
            goal_weight=options.goal_weight,
            goal_date=options.goal_date,
            budget=budget,
            profile=options.profile,
        ),
        "ideas": ideas,
        "food": food_rows(days, today, budget=budget),
        "weekly": weekly_rows(days, today, budget=budget, protein_goal=options.protein_goal),
        "weigh_ins": weigh_in_rows(days),
        "activity": activity_rows(days, today),
        "sleep": sleep_rows(days, today),
        "workouts": data.store.workouts(),
    }
