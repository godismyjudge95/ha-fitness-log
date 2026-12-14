"""Today binary sensors."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .hub import FitnessLog, FitnessLogConfigEntry
from .progress import quiet_met, wake_met, water_met


async def async_setup_entry(
    hass: HomeAssistant,
    entry: FitnessLogConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the binary sensors."""
    data = entry.runtime_data
    async_add_entities(
        [
            WakeByTargetSensor(data),
            WaterTodaySensor(data),
            QuietGoalSensor(data),
        ]
    )


class FitnessBinarySensor(BinarySensorEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, data: FitnessLog, object_id: str, name: str) -> None:
        self._data = data
        self.entity_id = f"binary_sensor.{object_id}"
        self._attr_unique_id = object_id
        self._attr_name = name
        self._attr_device_info = data.device_info()

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._data.async_add_listener(self.async_write_ha_state))
        self.async_on_remove(self._data.store.async_add_listener(self.async_write_ha_state))

    def _today(self) -> dict[str, Any]:
        return self._data.today_record()


class WakeByTargetSensor(FitnessBinarySensor):
    _attr_icon = "mdi:alarm"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_wake_by_target", "Wake by target")

    @property
    def is_on(self) -> bool | None:
        options = self._data.options
        return wake_met(self._today(), options.wake_target, options.wake_grace_min)


class WaterTodaySensor(FitnessBinarySensor):
    _attr_icon = "mdi:cup-water"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_water_today", "Water today")

    @property
    def is_on(self) -> bool | None:
        return water_met(self._today())


class QuietGoalSensor(FitnessBinarySensor):
    _attr_icon = "mdi:book-check"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_quiet_goal_met", "Quiet time met")

    @property
    def is_on(self) -> bool | None:
        return quiet_met(self._today(), self._data.options.quiet_goal_min)
