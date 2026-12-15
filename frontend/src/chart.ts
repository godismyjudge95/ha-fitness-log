import type { DayBar, HeatCell, Projection, WeeklyRow, WeightPoint } from "./ha-types";

export const AMBER = "#f59e0b";
export const BLUE = "#3b82f6";
export const EMPTY = "#2a2a2a";
export const FORMULA = "#94a3b8";

export function barColor(over: boolean | null): string {
  if (over === true) return AMBER;
  if (over === false) return BLUE;
  return EMPTY;
}

export function signed(value: number, digits = 1): string {
  const text = Math.abs(value).toFixed(digits);
  if (value > 0) return `+${text}`;
  if (value < 0) return `−${text}`;
  return text;
}

function at(iso: string): Date {
  return new Date(`${iso}T12:00:00`);
}

export function shortDate(iso: string): string {
  return at(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function longDate(iso: string): string {
  return at(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

/** "Jan 17, 2027" when the year is not `thisYear`, else "Jan 17". */
export function axisDate(iso: string, thisYear: number): string {
  const day = at(iso);
  if (day.getFullYear() === thisYear) return shortDate(iso);
  return day.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function monthLabel(iso: string): string {
  return at(iso).toLocaleDateString("en-US", { month: "short" });
}

/** Wall-clock HH:MM from a stored ISO time. Stored times are already in Home Assistant's zone. */
export function clock(iso: string | null): string {
  return iso ? iso.slice(11, 16) : "—";
}

export function duration(hours: number | null): string {
  if (hours === null) return "—";
  const minutes = Math.round(hours * 60);
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

export function ringPct(value: number | null, goal: number): number {
  if (value === null || goal <= 0) return 0;
  return value / goal;
}

export function weightPct(projection: Projection | null): number {
  if (!projection || projection.goal_weight === null) return 0;
  const span = projection.start - projection.goal_weight;
  if (span === 0) return 0;
  return (projection.start - projection.current) / span;
}

export interface PlotBox {
  l: number;
  r: number;
  t: number;
  b: number;
}

export const BOX: PlotBox = { l: 64, r: 52, t: 12, b: 28 };

export function epoch(iso: string): number {
  return at(iso).getTime();
}

/** Maps dates and values into the plot area of a `width` × `height` chart. */
export class Scale {
  constructor(
    readonly width: number,
    readonly height: number,
    readonly x0: number,
    readonly x1: number,
    readonly yMin: number,
    readonly yMax: number,
    readonly box: PlotBox = BOX,
  ) {}

  x(iso: string): number {
    const innerW = this.width - this.box.l - this.box.r;
    const span = this.x1 - this.x0 || 1;
    return this.box.l + ((epoch(iso) - this.x0) / span) * innerW;
  }

  y(value: number): number {
    const innerH = this.height - this.box.t - this.box.b;
    const span = this.yMax - this.yMin || 1;
    return this.box.t + ((this.yMax - value) / span) * innerH;
  }

  path(points: WeightPoint[]): string {
    return points
      .map((p, i) => `${i === 0 ? "M" : "L"}${this.x(p.date).toFixed(1)},${this.y(p.weight).toFixed(1)}`)
      .join(" ");
  }
}

/** Round tick values from `min` to `max`, about `count` of them. */
export function niceTicks(min: number, max: number, count = 3): number[] {
  const raw = (max - min) / Math.max(count - 1, 1);
  if (!(raw > 0)) return [min];
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) ticks.push(v);
  return ticks;
}

/** `count` evenly spaced ISO dates from `start` to `end`. */
export function dateTicks(start: string, end: string, count = 5): string[] {
  const a = epoch(start);
  const b = epoch(end);
  if (b <= a) return [start];
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(a + ((b - a) * i) / (count - 1));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
}

export function weightScale(p: Projection, width: number, height: number): Scale {
  const points = [...p.actual, ...p.formula, ...p.burn];
  const xs = points.map((pt) => epoch(pt.date));
  const ys = points.map((pt) => pt.weight);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const pad = Math.max((hi - lo) * 0.08, 2);
  return new Scale(width, height, Math.min(...xs), Math.max(...xs), lo - pad, hi + pad);
}

export interface CalorieBar {
  x: number;
  y: number;
  w: number;
  h: number;
  over: boolean | null;
}

/** One bar per day, scaled to `max` calories. */
export function calorieBars(
  days: DayBar[],
  width: number,
  height: number,
  max: number,
  box: PlotBox = BOX,
): CalorieBar[] {
  const innerW = width - box.l - box.r;
  const innerH = height - box.t - box.b;
  const slot = innerW / Math.max(days.length, 1);
  const gap = Math.min(slot * 0.25, 6);
  return days.map((day, i) => {
    const h = day.calories === null ? 0 : (day.calories / max) * innerH;
    return { x: box.l + i * slot + gap / 2, y: box.t + innerH - h, w: Math.max(slot - gap, 1), h, over: day.over };
  });
}

/** Top of the calorie axis: the highest day or 1.4 × budget, rounded up to a tick step. */
export function calorieMax(days: DayBar[], budget: number): number {
  const top = Math.max(budget * 1.4, ...days.map((d) => d.calories ?? 0));
  const ticks = niceTicks(0, top, 3);
  const step = ticks.length > 1 ? ticks[1] - ticks[0] : top;
  return Math.ceil(top / step) * step;
}

/** Ahead when the actual loss is at least the predicted loss (no tolerance), as on the Fitness Bot page. */
export function lossAhead(projection: Projection | null): boolean | null {
  if (!projection || projection.predicted_loss === null) return null;
  return projection.actual_loss >= projection.predicted_loss;
}

export interface HeatWeek {
  /** Month name when this column starts a new month, else "". */
  month: string;
  /** Seven cells, Sunday first. Missing future days are null. */
  days: (HeatCell | null)[];
}

/** Week columns for the meal grid. The server starts `cells` on a Sunday. */
export function heatWeeks(cells: HeatCell[]): HeatWeek[] {
  const weeks: HeatWeek[] = [];
  let lastMonth = "";
  for (let i = 0; i < cells.length; i += 7) {
    const days: (HeatCell | null)[] = cells.slice(i, i + 7);
    while (days.length < 7) days.push(null);
    const month = monthLabel(cells[i].date);
    weeks.push({ month: month === lastMonth ? "" : month, days });
    lastMonth = month;
  }
  return weeks;
}

export type Tone = "good" | "amber" | "";

/** Calories vs the 7-day budget, or days logged while the week is not complete. */
export function weeklyCalories(row: WeeklyRow): { text: string; tone: Tone } {
  if (row.days < 7) return { text: `${row.days}/7 days`, tone: "" };
  const diff = row.calories - row.calorie_budget;
  if (diff > 0) return { text: `${diff.toLocaleString()} over`, tone: "amber" };
  return { text: `${(-diff).toLocaleString()} under`, tone: "good" };
}

/** Protein vs 7 × the goal, or grams so far while the week is not complete. */
export function weeklyProtein(row: WeeklyRow): { text: string; tone: Tone } {
  if (row.days < 7) return { text: `${Math.round(row.protein_g)} / ${row.protein_goal}`, tone: "" };
  const short = Math.round(row.protein_goal - row.protein_g);
  if (short > 0) return { text: `${short} g short`, tone: "amber" };
  return { text: "Met", tone: "good" };
}
