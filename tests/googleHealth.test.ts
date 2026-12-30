import { describe, expect, it } from "vitest";
import { sleepByDay, sumOf } from "../lib/providers/googleHealth";

describe("Google Health parsing", () => {
  it("adds rollup sums, including nested ones", () => {
    expect(sumOf({ countSum: "3822" })).toBe(3822);
    expect(sumOf({ byLevel: [{ activeMinutesSum: "10" }, { activeMinutesSum: "5" }] })).toBe(15);
    expect(sumOf(undefined)).toBeNull();
  });
  it("puts a night on the local wake-up date", () => {
    const night = { sleep: { interval: { endTime: "2026-12-30T20:00:00Z", endUtcOffset: "19800s" }, summary: { minutesAsleep: "420" } } };
    expect(sleepByDay([night]).get("2026-12-31")).toBe(7);
  });
});
