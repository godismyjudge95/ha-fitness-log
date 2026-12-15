"""The card subscription sends the page now and after every write."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.fitness_log.const import DOMAIN


async def test_subscribe_sends_now_and_after_a_write(
    hass: HomeAssistant, setup_entry: MockConfigEntry, hass_ws_client: WebSocketGenerator
) -> None:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "fitness_log/subscribe"})
    assert (await client.receive_json())["success"]

    first = (await client.receive_json())["event"]
    assert first["projection"] is None
    assert first["calorie_budget"] == 1750

    await hass.services.async_call(
        DOMAIN,
        "set_day",
        {"date": first["date"], "weight_lbs": 200.8, "calories": 1600},
        blocking=True,
    )
    after = (await client.receive_json())["event"]
    assert after["projection"]["current"] == 200.8
    assert after["calories"] == 1600
    assert after["food"][0]["under"] is True
