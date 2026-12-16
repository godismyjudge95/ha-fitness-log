export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  themes?: { darkMode?: boolean };
  connection: {
    subscribeMessage<T>(
      callback: (message: T) => void,
      message: Record<string, unknown>,
    ): Promise<() => Promise<void>>;
  };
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
  predicted_loss: number | null;
  actual_loss: number;
  goal_date_formula: string | null;
  goal_date_burn: string | null;
  actual: WeightPoint[];
  formula: WeightPoint[];
  burn: WeightPoint[];
}

export interface DayBar {
  date: string;
  calories: number | null;
  protein_g?: number | null;
  calorie_budget: number;
  over: boolean | null;
}

export interface HeatCell {
  date: string;
  calories: number | null;
  status: "empty" | "in_progress" | "tracked" | "under";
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
  current: boolean;
  days: number;
  days_under: number;
  calories: number;
  protein_g: number;
  fiber_g: number;
  calorie_budget: number;
  protein_goal: number;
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
  distance_mi?: number | null;
  active_min?: number | null;
  avg_hr?: number | null;
  activity_type?: string | null;
}

export interface WorkoutRow {
  date?: string;
  done?: boolean;
  note?: string;
}

export type IdeaTag = "favorite" | "had_once" | "new";

export interface IdeaItem {
  text: string;
  tag?: IdeaTag;
  calories?: number;
  protein_g?: number;
}

export interface Ideas {
  title?: string;
  note?: string;
  meals?: { name: string; items: IdeaItem[] }[];
  markdown?: string;
  updated?: string;
}

export interface ProgressPayload {
  date: string;
  calories: number | null;
  calorie_budget: number;
  protein_g: number | null;
  protein_goal: number;
  fiber_g: number | null;
  water: boolean;
  quiet_min: number | null;
  wake: string | null;
  last7: DayBar[];
  calories_series: DayBar[];
  heatmap: HeatCell[];
  meals: MealStats;
  projection: Projection | null;
  ideas: Ideas | null;
  food: FoodRow[];
  weekly: WeeklyRow[];
  weigh_ins: WeighInRow[];
  activity: ActivityRow[];
  sleep: SleepRow[];
  workouts: WorkoutRow[];
}
