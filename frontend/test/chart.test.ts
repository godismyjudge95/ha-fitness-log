import { describe, expect, test } from "bun:test";
import { AMBER, BLUE, EMPTY, GREEN, barColor, heatColor, signed } from "../src/chart";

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
