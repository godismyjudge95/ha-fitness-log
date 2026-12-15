"""Today sensors and hidden summary sensors."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.const import UnitOfMass, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.entity_registry import RegistryEntryHider
from homeassistant.helpers.entity_registry import async_get as async_get_er
from homeassistant.util import dt as dt_util

from .hub import FitnessLog, FitnessLogConfigEntry
from .progress import (
    food_rows,
    habit_grid,
    quiet_met,
    streak,
    wake_met,
)
from .tap import record_datetime


async def async_setup_entry(
    hass: HomeAssistant,
    entry: FitnessLogConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the sensors."""
    data = entry.runtime_data
    async_add_entities(
        [
            TimestampSensor(data, "fitness_sleep_bedtime", "Sleep bedtime", "bedtime"),
            TimestampSensor(data, "fitness_sleep_wake", "Sleep wake", "wake"),
            HoursInBedSensor(data),
            QuietMinutesSensor(data),
            StreakSensor(data, "fitness_wake_streak", "Wake streak", "wake"),
            StreakSensor(data, "fitness_quiet_streak", "Quiet streak", "quiet"),
            StepsSensor(data),
            WeightSensor(data),
            CaloriesSensor(data),
            ProteinSensor(data),
            FiberSensor(data),
            BudgetSensor(data),
            ProteinGoalSensor(data),
            HabitGridSensor(data),
            FoodDaysSensor(data),
            IdeasSensor(data),
            WorkoutsSensor(data),
        ]
    )


class FitnessSensor(SensorEntity):
    """Base sensor bound to the Fitness Log store."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _hidden = False

    def __init__(self, data: FitnessLog, object_id: str, name: str) -> None:
        self._data = data
        self.entity_id = f"sensor.{object_id}"
        self._attr_unique_id = object_id
        self._attr_name = name
        self._attr_device_info = data.device_info()

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._data.async_add_listener(self.async_write_ha_state))
        self.async_on_remove(self._data.store.async_add_listener(self.async_write_ha_state))
        if self._hidden:
            registry = async_get_er(self.hass)
            if self.entity_id in registry.entities:
                registry.async_update_entity(
                    self.entity_id, hidden_by=RegistryEntryHider.INTEGRATION
                )

    def _today(self) -> dict[str, Any]:
        return self._data.today_record()

    def _now(self) -> datetime:
        return dt_util.now()

    def _day(self) -> date:
        return self._data.today()


class TimestampSensor(FitnessSensor):
    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, data: FitnessLog, object_id: str, name: str, field: str) -> None:
        super().__init__(data, object_id, name)
        self._field = field

    @property
    def native_value(self) -> datetime | None:
        return record_datetime(self._today(), self._field)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"date": self._today().get("date")}


class HoursInBedSensor(FitnessSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfTime.HOURS
    _attr_suggested_display_precision = 2
    _attr_icon = "mdi:bed-clock"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_sleep_time_in_bed", "Sleep time in bed")

    @property
    def native_value(self) -> float | None:
        minutes = self._today().get("time_in_bed_min")
        if minutes is None:
            return None
        return round(float(minutes) / 60, 2)


class QuietMinutesSensor(FitnessSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES
    _attr_icon = "mdi:book-open-variant"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_quiet_minutes_today", "Quiet minutes today")

    @property
    def native_value(self) -> int | None:
        value = self._today().get("quiet_min")
        return int(value) if isinstance(value, int | float) else None


class StreakSensor(FitnessSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfTime.DAYS
    _attr_icon = "mdi:chart-timeline-variant"

    def __init__(self, data: FitnessLog, object_id: str, name: str, kind: str) -> None:
        super().__init__(data, object_id, name)
        self._kind = kind

    @property
    def native_value(self) -> int:
        options = self._data.options
        days = self._data.store.all_days()
        if self._kind == "wake":

            def met(record: dict[str, Any]) -> bool | None:
                return wake_met(record, options.wake_target, options.wake_grace_min)

        else:

            def met(record: dict[str, Any]) -> bool | None:
                return quiet_met(record, options.quiet_goal_min)

        return streak(
            days,
            self._day(),
            met,
            habits_from=options.habits_from,
            now=self._now(),
        )


class StepsSensor(FitnessSensor):
    _attr_state_class = SensorStateClass.TOTAL
    _attr_icon = "mdi:walk"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_steps_today", "Steps today")

    @property
    def native_value(self) -> int | None:
        value = self._today().get("steps")
        return int(value) if isinstance(value, int | float) else None


class WeightSensor(FitnessSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfMass.POUNDS
    _attr_suggested_display_precision = 1
    _attr_icon = "mdi:scale-bathroom"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_weight_latest", "Weight latest")

    @property
    def native_value(self) -> float | None:
        record = self._data.store.latest_weight()
        if record is None:
            return None
        return float(record["weight_lbs"])

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        record = self._data.store.latest_weight()
        if record is None:
            return {}
        return {"date": record["date"], "notes": record.get("notes") or ""}


class CaloriesSensor(FitnessSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "kcal"
    _attr_icon = "mdi:fire"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_calories_today", "Calories today")

    @property
    def native_value(self) -> int | None:
        value = self._today().get("calories")
        return int(value) if isinstance(value, int | float) else None


class ProteinSensor(FitnessSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "g"
    _attr_icon = "mdi:food-steak"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_protein_today", "Protein today")

    @property
    def native_value(self) -> float | None:
        value = self._today().get("protein_g")
        return float(value) if isinstance(value, int | float) else None


class FiberSensor(FitnessSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "g"
    _attr_icon = "mdi:leaf"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_fiber_today", "Fiber today")

    @property
    def native_value(self) -> float | None:
        value = self._today().get("fiber_g")
        return float(value) if isinstance(value, int | float) else None


class BudgetSensor(FitnessSensor):
    _attr_native_unit_of_measurement = "kcal"
    _attr_icon = "mdi:target"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_calorie_budget", "Calorie budget")

    @property
    def native_value(self) -> int:
        return int(self._today().get("calorie_budget") or self._data.options.calorie_budget)


class ProteinGoalSensor(FitnessSensor):
    _attr_native_unit_of_measurement = "g"
    _attr_icon = "mdi:target"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_protein_goal", "Protein target")

    @property
    def native_value(self) -> int:
        return int(self._today().get("protein_goal") or self._data.options.protein_goal)


class HabitGridSensor(FitnessSensor):
    _attr_icon = "mdi:view-grid"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_habit_grid", "Habit grid")

    @property
    def native_value(self) -> int:
        options = self._data.options
        days = habit_grid(
            self._data.store.all_days(),
            self._day(),
            wake_target=options.wake_target,
            wake_grace_min=options.wake_grace_min,
            quiet_goal_min=options.quiet_goal_min,
            habits_from=options.habits_from,
        )
        return sum(
            1
            for row in days
            if (
                row["wake_by_target"] is True
                and row["water"] is True
                and row["quiet_goal_met"] is True
            )
        )

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        options = self._data.options
        return {
            "days": habit_grid(
                self._data.store.all_days(),
                self._day(),
                wake_target=options.wake_target,
                wake_grace_min=options.wake_grace_min,
                quiet_goal_min=options.quiet_goal_min,
                habits_from=options.habits_from,
            )
        }


class FoodDaysSensor(FitnessSensor):
    _attr_icon = "mdi:food"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_food_days", "Food days")

    @property
    def native_value(self) -> int:
        return len(
            food_rows(
                self._data.store.all_days(),
                self._day(),
                budget=self._data.options.calorie_budget,
            )
        )


class IdeasSensor(FitnessSensor):
    _attr_icon = "mdi:lightbulb-outline"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_food_ideas", "Food ideas")

    @property
    def native_value(self) -> str:
        return "set" if self._data.store.ideas() else "none"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        ideas = self._data.store.ideas() or {}
        return {"updated": ideas.get("updated")}


class WorkoutsSensor(FitnessSensor):
    _attr_icon = "mdi:dumbbell"

    def __init__(self, data: FitnessLog) -> None:
        super().__init__(data, "fitness_workouts", "Workouts")

    @property
    def native_value(self) -> int:
        return len(self._data.store.workouts())

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"items": self._data.store.workouts()}
