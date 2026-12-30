import { describe, expect, it } from "vitest";
import { activityAgent } from "../lib/agents/activity";
import { bodyAgent } from "../lib/agents/body";
import { calorieAgent } from "../lib/agents/calorie";
import { runSafely } from "../lib/agents/common";
import { coordinator } from "../lib/agents/coordinator";
import { hydrationAgent } from "../lib/agents/hydration";
import { recoveryAgent } from "../lib/agents/recovery";
import { screenAgent } from "../lib/agents/screen";
import { sleepAgent } from "../lib/agents/sleep";
import { wellbeingAgent } from "../lib/agents/wellbeing";
import { sampleProfile } from "../lib/providers/sample";

const day = { date: "2026-12-30", steps: 10000, sleepHours: 8, calories: 2200, distanceKm: 7, activeMinutes: 30 };

describe("agents", () => {
  it("sleep: steady 8 hours scores 93", () => expect(sleepAgent([day, day]).score).toBe(93));
  it("activity: meeting both goals scores 100", () => expect(activityAgent([day]).score).toBe(100));
  it("screen: 6 h, half unproductive scores 50", () => {
    const entry = { date: day.date, totalHours: 6, apps: [{ name: "Social", hours: 3, unproductive: true }] };
    expect(screenAgent([entry]).score).toBe(50);
  });
  it("body: healthy BMI scores 100", () => expect(bodyAgent(sampleProfile).score).toBe(100));
  it("recovery: short sleep is capped at 60", () => {
    const r = recoveryAgent({ lastNightSleep: 5.9, yesterdaySteps: 0, yesterdayActiveMinutes: 0 });
    expect(r.score).toBe(60);
  });
  it("calorie: Mifflin-St Jeor BMR", () => expect(calorieAgent(sampleProfile).metrics[0].value).toBe("1650 kcal"));
  it("hydration: adds water on active days", () => {
    expect(hydrationAgent({ weightKg: 68, steps: 12000 }).metrics[0].value).toBe("2.9 L");
  });
  it("wellbeing: no ratings means no data", () => {
    const r = wellbeingAgent({ ratings: [], sleepHours: 4, steps: 100, screenHours: 12 });
    expect(r.status).toBe("no-data");
  });
  it("coordinator: re-weights when agents are missing", () => {
    expect(coordinator([activityAgent([day]), sleepAgent([])]).score).toBe(100);
  });
  it("a crashing agent returns an error result", () => {
    const r = runSafely("sleep", () => { throw new Error("boom"); });
    expect(r.status).toBe("error");
  });
});
