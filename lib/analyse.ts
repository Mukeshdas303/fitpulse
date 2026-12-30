import { activityAgent } from "./agents/activity";
import { bodyAgent } from "./agents/body";
import { calorieAgent } from "./agents/calorie";
import { runSafely } from "./agents/common";
import { coordinator } from "./agents/coordinator";
import { hydrationAgent } from "./agents/hydration";
import { recoveryAgent } from "./agents/recovery";
import { screenAgent } from "./agents/screen";
import { sleepAgent } from "./agents/sleep";
import type { DailyMetrics, Profile, ScreenTimeEntry } from "./types";

/** Runs every agent separately, then asks the Coordinator to combine them. */
export function analyse(days: DailyMetrics[], screen: ScreenTimeEntry[], profile: Profile | null, importedWeight: number | null = null) {
  const today = days.at(-1);
  const yesterday = days.at(-2);
  const results = [
    runSafely("sleep", () => sleepAgent(days)),
    runSafely("activity", () => activityAgent(days)),
    runSafely("screen", () => screenAgent(screen)),
    runSafely("body", () => bodyAgent(profile)),
    runSafely("recovery", () => recoveryAgent({
      lastNightSleep: today?.sleepHours ?? null,
      yesterdaySteps: yesterday?.steps ?? null,
      yesterdayActiveMinutes: yesterday?.activeMinutes ?? null,
    })),
    runSafely("calorie", () => calorieAgent(profile)),
    runSafely("hydration", () => hydrationAgent({ weightKg: profile?.weightKg ?? importedWeight, steps: today?.steps ?? null })),
  ];
  return { results, ...coordinator(results) };
}
