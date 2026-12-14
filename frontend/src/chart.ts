import type { HeatCell, Projection, WeightPoint } from "./ha-types";

export const GREEN = "#4caf50";
export const AMBER = "#ffb300";
export const BLUE = "#42a5f5";
export const EMPTY = "#e0e0e0";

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

export interface PlotPoint {
  x: number;
  y: number;
}

export function plotWeights(
  points: WeightPoint[],
  width: number,
  height: number,
  range?: { min: number; max: number },
  pad = 8,
): { path: string; min: number; max: number } {
  if (points.length === 0) return { path: "", min: 0, max: 0 };
  const weights = points.map((p) => p.weight);
  const min = range?.min ?? Math.min(...weights);
  const max = range?.max ?? Math.max(...weights);
  const span = max - min || 1;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const coords = points.map((point, i) => {
    const x = pad + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
    const y = pad + ((max - point.weight) / span) * innerH;
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return { path: coords.join(" "), min, max };
}

export function mergeRange(a: WeightPoint[], b: WeightPoint[]): { min: number; max: number } {
  const weights = [...a, ...b].map((p) => p.weight);
  if (weights.length === 0) return { min: 0, max: 1 };
  return { min: Math.min(...weights), max: Math.max(...weights) };
}

export function formulaAhead(projection: Projection | null): boolean | null {
  if (!projection || projection.formula_now === null) return null;
  return projection.current <= projection.formula_now;
}
