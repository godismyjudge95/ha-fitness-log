"""Constants for Fitness Log."""

from typing import Final

DOMAIN: Final = "fitness_log"

CONF_WAKE_TARGET: Final = "wake_target"
CONF_WAKE_GRACE_MIN: Final = "wake_grace_min"
CONF_QUIET_GOAL_MIN: Final = "quiet_goal_min"
CONF_CALORIE_BUDGET: Final = "calorie_budget"
CONF_PROTEIN_GOAL: Final = "protein_goal"
CONF_FIBER_GOAL: Final = "fiber_goal"
CONF_DAY_START: Final = "day_start"
CONF_START_WEIGHT: Final = "start_weight"
CONF_GOAL_WEIGHT: Final = "goal_weight"
CONF_GOAL_DATE: Final = "goal_date"
CONF_NOTIFY: Final = "notify"
CONF_STEPS_ENTITY: Final = "steps_entity"
CONF_HEIGHT_IN: Final = "height_in"
CONF_BIRTH_DATE: Final = "birth_date"
CONF_SEX: Final = "sex"
CONF_ACTIVITY: Final = "activity_multiplier"

DEFAULT_WAKE_TARGET: Final = "06:00"
DEFAULT_WAKE_GRACE_MIN: Final = 15
DEFAULT_QUIET_GOAL_MIN: Final = 30
DEFAULT_CALORIE_BUDGET: Final = 1750
DEFAULT_PROTEIN_GOAL: Final = 120
DEFAULT_FIBER_GOAL: Final = 30
DEFAULT_DAY_START: Final = "03:00"
DEFAULT_ACTIVITY: Final = 1.375
SEXES: Final = ("male", "female")

# Pre-cutover sleep rows do not count toward the wake streak.
DEFAULT_HABITS_START: Final = "2026-12-15"

EVENT_TAP: Final = "fitness_log_tap"

# Dispatcher signal after any write or entry setup. The card subscription listens.
SIGNAL_UPDATED: Final = f"{DOMAIN}_updated"

IDEA_TAGS: Final = ("favorite", "had_once", "new")

STORAGE_KEY: Final = "fitness_log"
STORAGE_VERSION: Final = 1

SERVICE_TAP: Final = "tap"
SERVICE_SET_DAY: Final = "set_day"
SERVICE_IMPORT_DAYS: Final = "import_days"
SERVICE_GET_DAYS: Final = "get_days"
SERVICE_SET_IDEAS: Final = "set_ideas"
SERVICE_SET_WORKOUTS: Final = "set_workouts"
SERVICE_LOOKUP_FOOD: Final = "lookup_food"
SERVICE_LOG_ITEM: Final = "log_item"
SERVICE_DELETE_ITEM: Final = "delete_item"
SERVICE_GET_FOOD_DAY: Final = "get_food_day"
SERVICE_IMPORT_CATALOG: Final = "import_catalog"
SERVICE_IMPORT_ITEMS: Final = "import_items"
SERVICE_REVIEW_FOODS: Final = "review_foods"
SERVICE_APPROVE_FOOD: Final = "approve_food"
SERVICE_GET_COACHING: Final = "get_coaching"
SERVICE_SET_COACHING: Final = "set_coaching"

EVENT_ITEM_LOGGED: Final = "fitness_log_item_logged"

EVENT_SLEEP: Final = "sleep"
EVENT_WATER: Final = "water"
EVENT_QUIET: Final = "quiet"
TAP_EVENTS: Final = (EVENT_SLEEP, EVENT_WATER, EVENT_QUIET)

SLEEP_WAKE_END_HOUR: Final = 14
MIN_TIME_IN_BED_MIN: Final = 120
MAX_TIME_IN_BED_MIN: Final = 16 * 60
MAX_GET_DAYS: Final = 400

STEPS_MERGE_MAX: Final = "max"
STEPS_MERGE_FORCE: Final = "force"

DAY_FIELDS: Final = (
    "date",
    "bedtime",
    "wake",
    "time_in_bed_min",
    "water",
    "water_at",
    "quiet_min",
    "quiet_at",
    "steps",
    "steps_source",
    "distance_mi",
    "active_min",
    "avg_hr",
    "activity_type",
    "weight_lbs",
    "calories",
    "protein_g",
    "fiber_g",
    "calorie_budget",
    "protein_goal",
    "fiber_goal",
    "exercise_cal",
    "food_partial",
    "notes",
)

UNSETTABLE_FIELDS: Final = (
    "bedtime",
    "wake",
    "time_in_bed_min",
    "water",
    "water_at",
    "quiet_min",
    "quiet_at",
    "steps",
    "steps_source",
    "distance_mi",
    "active_min",
    "avg_hr",
    "activity_type",
    "weight_lbs",
    "calories",
    "protein_g",
    "fiber_g",
    "calorie_budget",
    "protein_goal",
    "fiber_goal",
    "exercise_cal",
    "food_partial",
    "notes",
)

FRONTEND_URL_BASE: Final = "/fitness_log_static"
CARD_FILENAME: Final = "fitness-progress-card.js"
