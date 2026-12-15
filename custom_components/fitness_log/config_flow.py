"""Config flow: one entry. Options hold the targets and optional notify service."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.helpers import selector
import voluptuous as vol

from .const import (
    CONF_ACTIVITY,
    CONF_BIRTH_DATE,
    CONF_CALORIE_BUDGET,
    CONF_DAY_START,
    CONF_FIBER_GOAL,
    CONF_GOAL_DATE,
    CONF_GOAL_WEIGHT,
    CONF_HEIGHT_IN,
    CONF_NOTIFY,
    CONF_PROTEIN_GOAL,
    CONF_QUIET_GOAL_MIN,
    CONF_SEX,
    CONF_START_WEIGHT,
    CONF_STEPS_ENTITY,
    CONF_WAKE_GRACE_MIN,
    CONF_WAKE_TARGET,
    DEFAULT_ACTIVITY,
    DEFAULT_CALORIE_BUDGET,
    DEFAULT_DAY_START,
    DEFAULT_FIBER_GOAL,
    DEFAULT_PROTEIN_GOAL,
    DEFAULT_QUIET_GOAL_MIN,
    DEFAULT_WAKE_GRACE_MIN,
    DEFAULT_WAKE_TARGET,
    DOMAIN,
    SEXES,
)

DEFAULT_OPTIONS = {
    CONF_WAKE_TARGET: DEFAULT_WAKE_TARGET,
    CONF_WAKE_GRACE_MIN: DEFAULT_WAKE_GRACE_MIN,
    CONF_QUIET_GOAL_MIN: DEFAULT_QUIET_GOAL_MIN,
    CONF_CALORIE_BUDGET: DEFAULT_CALORIE_BUDGET,
    CONF_PROTEIN_GOAL: DEFAULT_PROTEIN_GOAL,
    CONF_FIBER_GOAL: DEFAULT_FIBER_GOAL,
    CONF_DAY_START: DEFAULT_DAY_START,
}


def _box(min_value: float, max_value: float, step: float, unit: str) -> selector.NumberSelector:
    return selector.NumberSelector(
        selector.NumberSelectorConfig(
            min=min_value,
            max=max_value,
            step=step,
            mode=selector.NumberSelectorMode.BOX,
            unit_of_measurement=unit,
        )
    )


def _options_schema(defaults: dict[str, Any]) -> vol.Schema:
    start_weight = defaults.get(CONF_START_WEIGHT, vol.UNDEFINED)
    goal_weight = defaults.get(CONF_GOAL_WEIGHT, vol.UNDEFINED)
    goal_date = defaults.get(CONF_GOAL_DATE, vol.UNDEFINED)
    notify = defaults.get(CONF_NOTIFY, vol.UNDEFINED)
    return vol.Schema(
        {
            vol.Required(
                CONF_WAKE_TARGET, default=defaults.get(CONF_WAKE_TARGET, DEFAULT_WAKE_TARGET)
            ): selector.TimeSelector(),
            vol.Required(
                CONF_WAKE_GRACE_MIN,
                default=defaults.get(CONF_WAKE_GRACE_MIN, DEFAULT_WAKE_GRACE_MIN),
            ): vol.All(_box(0, 120, 1, "min"), vol.Coerce(int)),
            vol.Required(
                CONF_QUIET_GOAL_MIN,
                default=defaults.get(CONF_QUIET_GOAL_MIN, DEFAULT_QUIET_GOAL_MIN),
            ): vol.All(_box(1, 240, 1, "min"), vol.Coerce(int)),
            vol.Required(
                CONF_CALORIE_BUDGET,
                default=defaults.get(CONF_CALORIE_BUDGET, DEFAULT_CALORIE_BUDGET),
            ): vol.All(_box(500, 5000, 10, "kcal"), vol.Coerce(int)),
            vol.Required(
                CONF_PROTEIN_GOAL, default=defaults.get(CONF_PROTEIN_GOAL, DEFAULT_PROTEIN_GOAL)
            ): vol.All(_box(0, 400, 1, "g"), vol.Coerce(int)),
            vol.Required(
                CONF_FIBER_GOAL, default=defaults.get(CONF_FIBER_GOAL, DEFAULT_FIBER_GOAL)
            ): vol.All(_box(0, 100, 1, "g"), vol.Coerce(int)),
            vol.Required(
                CONF_DAY_START, default=defaults.get(CONF_DAY_START, DEFAULT_DAY_START)
            ): selector.TimeSelector(),
            vol.Optional(CONF_START_WEIGHT, default=start_weight): vol.All(
                _box(80, 500, 0.1, "lb"), vol.Coerce(float)
            ),
            vol.Optional(CONF_GOAL_WEIGHT, default=goal_weight): vol.All(
                _box(80, 500, 0.1, "lb"), vol.Coerce(float)
            ),
            vol.Optional(CONF_GOAL_DATE, default=goal_date): selector.DateSelector(),
            vol.Optional(
                CONF_HEIGHT_IN, default=defaults.get(CONF_HEIGHT_IN, vol.UNDEFINED)
            ): vol.All(_box(36, 96, 0.5, "in"), vol.Coerce(float)),
            vol.Optional(
                CONF_BIRTH_DATE, default=defaults.get(CONF_BIRTH_DATE, vol.UNDEFINED)
            ): selector.DateSelector(),
            vol.Optional(
                CONF_SEX, default=defaults.get(CONF_SEX, vol.UNDEFINED)
            ): selector.SelectSelector(
                selector.SelectSelectorConfig(options=list(SEXES), translation_key=CONF_SEX)
            ),
            vol.Required(
                CONF_ACTIVITY, default=defaults.get(CONF_ACTIVITY, DEFAULT_ACTIVITY)
            ): vol.All(_box(1.0, 2.5, 0.025, ""), vol.Coerce(float)),
            vol.Optional(CONF_NOTIFY, default=notify): selector.EntitySelector(
                selector.EntitySelectorConfig(domain="notify")
            ),
            vol.Optional(
                CONF_STEPS_ENTITY, default=defaults.get(CONF_STEPS_ENTITY, vol.UNDEFINED)
            ): selector.EntitySelector(selector.EntitySelectorConfig(domain="sensor")),
        }
    )


class FitnessLogConfigFlow(ConfigFlow, domain=DOMAIN):
    """Create the single entry."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Show a confirm form, then create the entry with default options."""
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            return self.async_create_entry(
                title="Fitness Log", data={}, options=dict(DEFAULT_OPTIONS)
            )
        return self.async_show_form(step_id="user")

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> FitnessLogOptionsFlow:
        return FitnessLogOptionsFlow()


class FitnessLogOptionsFlow(OptionsFlow):
    """Targets, optional notify, optional steps entity."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            cleaned = {key: value for key, value in user_input.items() if value not in (None, "")}
            return self.async_create_entry(data=cleaned)
        return self.async_show_form(
            step_id="init",
            data_schema=_options_schema(dict(self.config_entry.options)),
        )
