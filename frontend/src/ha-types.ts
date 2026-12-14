export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
  callService(
    domain: string,
    service: string,
    data?: Record<string, unknown>,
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
  change: number;
  remaining: number | null;
  goal_weight: number | null;
  goal_date: string | null;
  formula_now: number | null;
  projected_on_goal_date: number | null;
  projected_date: string | null;
  actual: WeightPoint[];
  formula: WeightPoint[];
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

export interface ProgressPayload {
  date: string;
  calories: number | null;
  calorie_budget: number;
  protein_g: number | null;
  protein_goal: number;
  fiber_g: number | null;
  fiber_goal: number;
  last7: DayBar[];
  heatmap: HeatCell[];
  projection: Projection | null;
}
