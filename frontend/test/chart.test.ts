import { describe, expect, test } from "bun:test";
import {
  AMBER,
  BLUE,
  EMPTY,
  axisDate,
  barColor,
  calorieBars,
  calorieMax,
  clock,
  dateTicks,
  duration,
  heatWeeks,
  lossAhead,
  niceTicks,
  ringPct,
  shortDate,
  signed,
  weeklyCalories,
  weeklyProtein,
  weightPct,
} from "../src/chart";
import type { HeatCell, WeeklyRow } from "../src/ha-types";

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
        predicted_loss: 9.8,
        actual_loss: 9.9,
        goal_date_formula: "2027-03-19",
        goal_date_burn: "2027-03-19",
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
    const bars = calorieBars(
      [
        { date: "2026-12-15", calories: 1000, calorie_budget: 1750, over: false },
        { date: "2026-12-16", calories: 2000, calorie_budget: 1750, over: true },
        { date: "2026-12-17", calories: null, calorie_budget: 1750, over: null },
      ],
      300,
      100,
      2500,
    );
    expect(bars[1].h).toBeGreaterThan(bars[0].h);
    expect(bars[2].h).toBe(0);
    expect(bars[1].x).toBeGreaterThan(bars[0].x);
  });
});

describe("calorieMax", () => {
  test("is never under the highest day", () => {
    const day = (calories: number) => ({ date: "2026-12-15", calories, calorie_budget: 1750, over: true });
    expect(calorieMax([day(2700)], 1750)).toBeGreaterThanOrEqual(2700);
    expect(calorieMax([day(3900)], 1750)).toBe(4000);
  });
});

describe("niceTicks", () => {
  test("uses round steps", () => {
    expect(niceTicks(0, 4000, 3)).toEqual([0, 2000, 4000]);
    expect(niceTicks(176, 214, 3)).toEqual([180, 200]);
  });
});

describe("dateTicks", () => {
  test("spreads dates from start to end", () => {
    const ticks = dateTicks("2026-10-17", "2027-03-19", 3);
    expect(ticks[0]).toBe("2026-10-17");
    expect(ticks[2]).toBe("2027-03-19");
    expect(ticks).toHaveLength(3);
  });
});

describe("axisDate", () => {
  test("adds the year only for another year", () => {
    expect(axisDate("2026-12-17", 2026)).toBe("Dec 17");
    expect(axisDate("2027-01-17", 2026)).toBe("Jan 17, 2027");
  });
});

describe("clock and duration", () => {
  test("reads the stored wall clock and formats hours", () => {
    expect(clock("2026-12-12T00:27:00-05:00")).toBe("00:27");
    expect(clock(null)).toBe("—");
    expect(duration(7.9)).toBe("7h 54m");
    expect(duration(6)).toBe("6h 00m");
  });
});

describe("heatWeeks", () => {
  test("makes Sunday-first columns and labels a new month once", () => {
    const cells: HeatCell[] = [];
    const start = new Date("2026-11-22T12:00:00");
    for (let i = 0; i < 10; i++) {
      const d = new Date(start.getTime() + i * 86400000);
      cells.push({ date: d.toISOString().slice(0, 10), calories: null, status: "empty" });
    }
    const weeks = heatWeeks(cells);
    expect(weeks).toHaveLength(2);
    expect(weeks[0].month).toBe("Nov");
    expect(weeks[1].month).toBe("");
    expect(weeks[1].days[2]?.date).toBe("2026-12-01");
    expect(weeks[1].days[3]).toBeNull();
  });
});

describe("weekly", () => {
  const row: WeeklyRow = {
    start: "2026-12-05",
    end: "2026-12-11",
    current: false,
    days: 7,
    days_under: 3,
    calories: 12400,
    protein_g: 637,
    fiber_g: 51,
    calorie_budget: 12600,
    protein_goal: 840,
  };
  test("full week compares with the budget and goal", () => {
    expect(weeklyCalories(row)).toEqual({ text: "200 under", tone: "good" });
    expect(weeklyProtein(row)).toEqual({ text: "203 g short", tone: "amber" });
    expect(weeklyCalories({ ...row, calories: 13415 })).toEqual({ text: "815 over", tone: "amber" });
  });
  test("short week shows days logged", () => {
    expect(weeklyCalories({ ...row, days: 2 })).toEqual({ text: "2/7 days", tone: "" });
    expect(weeklyProtein({ ...row, days: 2, protein_g: 201 })).toEqual({ text: "201 / 840", tone: "" });
  });
});

describe("lossAhead", () => {
  const base = {
    current: 200.8, current_date: "2026-12-10", start: 210.7, change: -9.9, remaining: 20.8,
    goal_weight: 180, goal_date: null, actual_loss: 9.9, goal_date_formula: null, goal_date_burn: null,
    actual: [], formula: [], burn: [],
  };
  test("ahead when actual loss is at least the predicted loss", () => {
    expect(lossAhead({ ...base, predicted_loss: 9.8 })).toBe(true);
    expect(lossAhead({ ...base, predicted_loss: 9.9 })).toBe(true);
    expect(lossAhead({ ...base, predicted_loss: 10.8 })).toBe(false);
    expect(lossAhead({ ...base, predicted_loss: null })).toBeNull();
  });
});
