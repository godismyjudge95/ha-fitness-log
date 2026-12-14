import type { DayBar, HeatCell, Projection, WeightPoint } from "./ha-types";

export const GREEN = "#00c972";
export const AMBER = "#f59e0b";
export const BLUE = "#3b82f6";
export const EMPTY = "#2a2a2a";
export const FORMULA = "#94a3b8";

export function heatColor(status: HeatCell["status"]): string {
  if (status === "under") return GREEN;
  if (status === "over") return AMBER;
  if (status === "in_progress") return BLUE;
  return EMPTY;
}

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

export function shortDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function longDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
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

const BOX: PlotBox = { l: 40, r: 52, t: 10, b: 22 };

function epoch(iso: string): number {
  return new Date(`${iso}T12:00:00`).getTime();
}

export function plotSeries(
  points: WeightPoint[],
  width: number,
  height: number,
  x0: number,
  x1: number,
  yMin: number,
  yMax: number,
  box: PlotBox = BOX,
): string {
  if (points.length === 0 || x1 === x0) return "";
  const innerW = width - box.l - box.r;
  const innerH = height - box.t - box.b;
  const span = yMax - yMin || 1;
  return points
    .map((point, i) => {
      const x = box.l + ((epoch(point.date) - x0) / (x1 - x0)) * innerW;
      const y = box.t + ((yMax - point.weight) / span) * innerH;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function seriesRange(series: WeightPoint[][]): {
  x0: number;
  x1: number;
  yMin: number;
  yMax: number;
} {
  const points = series.flat();
  if (points.length === 0) return { x0: 0, x1: 1, yMin: 0, yMax: 1 };
  const xs = points.map((p) => epoch(p.date));
  const ys = points.map((p) => p.weight);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const pad = Math.max((yMax - yMin) * 0.12, 2);
  return { x0: Math.min(...xs), x1: Math.max(...xs), yMin: yMin - pad, yMax: yMax + pad };
}

export interface CalorieBar {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

export function calorieBars(
  days: DayBar[],
  width: number,
  height: number,
  box: PlotBox = BOX,
): { bars: CalorieBar[]; budgetY: number; max: number } {
  const innerW = width - box.l - box.r;
  const innerH = height - box.t - box.b;
  const budget = days.find((d) => d.calorie_budget)?.calorie_budget ?? 1750;
  const max = Math.max(budget * 1.4, ...days.map((d) => d.calories ?? 0), 1);
  const gap = days.length > 40 ? 1 : 2;
  const w = Math.max(1, innerW / days.length - gap);
  const bars = days.map((day, i) => {
    const value = day.calories ?? 0;
    const h = day.calories === null ? 0 : (value / max) * innerH;
    return {
      x: box.l + (i / days.length) * innerW + gap / 2,
      y: box.t + innerH - h,
      w,
      h,
      color: barColor(day.over),
    };
  });
  const budgetY = box.t + innerH - (budget / max) * innerH;
  return { bars, budgetY, max };
}

export function formulaAhead(projection: Projection | null): boolean | null {
  if (!projection || projection.formula_now === null) return null;
  return projection.current <= projection.formula_now;
}
