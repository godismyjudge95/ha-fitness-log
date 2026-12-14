export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  themes?: { darkMode?: boolean };
  callWS<T>(message: Record<string, unknown>): Promise<T>;
  callService(
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<unknown>;
}

export interface WeightPoint {
  date: string;
  weight: number;
}

export interface Projection {
  current: number;
  current_date: string;
  start: number;
  goal_weight: number | null;
  goal_date: string | null;
  change: number;
  remaining: number | null;
  formula_now: number | null;
  projected_on_goal_date: number | null;
  projected_date: string | null;
  actual: WeightPoint[];
  formula: WeightPoint[];
  burn: WeightPoint[];
}

export interface DayBar {
  date: string;
  calories: number | null;
  calorie_budget: number;
  over: boolean | null;
}

export interface HeatCell {
  date: string;
  calories: number | null;
  status: "empty" | "in_progress" | "under" | "over";
}

export interface MealStats {
  tracked: number;
  total: number;
  streak: number;
  best: number;
}

export interface FoodRow {
  date: string;
  calories: number | null;
  protein_g: number | null;
  fiber_g: number | null;
  calorie_budget: number;
  under: boolean | null;
}

export interface WeeklyRow {
  start: string;
  end: string;
  days: number;
  calories: number;
  protein_g: number;
  fiber_g: number;
  days_under: number;
  net_cal: number;
}

export interface WeighInRow {
  date: string;
  weight_lbs: number;
  notes: string;
}

export interface SleepRow {
  date: string;
  bedtime: string | null;
  wake: string | null;
  hours: number | null;
  band: string | null;
}

export interface ActivityRow {
  date: string;
  steps: number;
}

export interface WorkoutRow {
  date?: string;
  done?: boolean;
  note?: string;
}

export interface ProgressPayload {
  date: string;
  calories: number | null;
  calorie_budget: number;
  protein_g: number | null;
  protein_goal: number;
  fiber_g: number | null;
  fiber_goal: number;
  water: boolean;
  quiet_min: number | null;
  steps: number | null;
  last7: DayBar[];
  calories_series: DayBar[];
  heatmap: HeatCell[];
  meals: MealStats;
  projection: Projection | null;
  ideas: { markdown: string; updated: string | null };
  food: FoodRow[];
  weekly: WeeklyRow[];
  weigh_ins: WeighInRow[];
  activity: ActivityRow[];
  sleep: SleepRow[];
  workouts: WorkoutRow[];
}
