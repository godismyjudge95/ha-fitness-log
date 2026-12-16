"""Fitness Log: date-keyed daily totals, food items, phone taps, and a progress card."""

from __future__ import annotations

from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN, SIGNAL_UPDATED
from .frontend import async_register_frontend
from .hub import FitnessLog, FitnessLogConfigEntry
from .services import async_register_services
from .websocket import async_register as async_register_websocket

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS = [Platform.BINARY_SENSOR, Platform.SENSOR]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up the parts that do not depend on a config entry."""
    await async_register_frontend(hass)
    async_register_websocket(hass)
    async_register_services(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: FitnessLogConfigEntry) -> bool:
    """Set up Fitness Log from a config entry."""
    data = FitnessLog(hass, entry)
    await data.async_load()
    entry.runtime_data = data
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    async_dispatcher_send(hass, SIGNAL_UPDATED)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: FitnessLogConfigEntry) -> bool:
    """Unload a config entry."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def _async_options_updated(hass: HomeAssistant, entry: FitnessLogConfigEntry) -> None:
    """Reload when options change so sensors pick up new targets."""
    await hass.config_entries.async_reload(entry.entry_id)
