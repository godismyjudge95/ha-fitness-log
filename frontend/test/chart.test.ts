import { describe, expect, test } from "bun:test";
import {
  AMBER,
  BLUE,
  EMPTY,
  GREEN,
  barColor,
  calorieBars,
  heatColor,
  ringPct,
  shortDate,
  signed,
  weightPct,
} from "../src/chart";

describe("heatColor", () => {
  test("under is green, over is amber, in progress is blue", () => {
    expect(heatColor("under")).toBe(GREEN);
    expect(heatColor("over")).toBe(AMBER);
    expect(heatColor("in_progress")).toBe(BLUE);
    expect(heatColor("empty")).toBe(EMPTY);
  });
});

describe("barColor", () => {
  test("over is amber, under is blue", () => {
    expect(barColor(true)).toBe(AMBER);
    expect(barColor(false)).toBe(BLUE);
    expect(barColor(null)).toBe(EMPTY);
  });
});

describe("signed", () => {
  test("formats a loss with a minus", () => {
    expect(signed(-9.9)).toBe("−9.9");
    expect(signed(1.2)).toBe("+1.2");
    expect(signed(0)).toBe("0.0");
  });
});

describe("ringPct", () => {
  test("is value over goal", () => {
    expect(ringPct(90, 120)).toBeCloseTo(0.75);
    expect(ringPct(null, 120)).toBe(0);
  });
});

describe("weightPct", () => {
  test("is loss from start toward the goal", () => {
    expect(
      weightPct({
        current: 200.8,
        current_date: "2026-12-10",
        start: 210.7,
        change: -9.9,
        remaining: 20.8,
        goal_weight: 180,
        goal_date: "2027-03-19",
        formula_now: 200,
        projected_on_goal_date: 180,
        projected_date: "2027-03-19",
        actual: [],
        formula: [],
        burn: [],
      }),
    ).toBeCloseTo(9.9 / 30.7);
  });
});

describe("shortDate", () => {
  test("prints month and day", () => {
    expect(shortDate("2027-03-19")).toBe("Mar 19");
  });
});

describe("calorieBars", () => {
  test("puts a taller bar on a higher day", () => {
    const { bars } = calorieBars(
      [
        { date: "2026-12-15", calories: 1000, calorie_budget: 1750, over: false },
        { date: "2026-12-16", calories: 2000, calorie_budget: 1750, over: true },
      ],
      200,
      100,
    );
    expect(bars[1].h).toBeGreaterThan(bars[0].h);
    expect(bars[1].color).toBe(AMBER);
  });
});
