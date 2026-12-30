import type { HealthData, HealthProvider, Profile, ScreenTimeEntry } from "../types";

// Seeded random: the same numbers on every run
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Local date, so India time doesn't shift it to the previous day
function toDateKey(d: Date): string {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function daysBefore(end: Date, n: number): Date {
  return new Date(end.getFullYear(), end.getMonth(), end.getDate() - n);
}

const round1 = (n: number): number => Math.round(n * 10) / 10;

export function buildSampleData(end: Date = new Date()): HealthData {
  const random = seeded(42);
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = daysBefore(end, 29 - i);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const steps = Math.round((weekend ? 4000 : 6500) + random() * 5500);
    return {
      date: toDateKey(date),
      steps,
      sleepHours: round1(5.4 + random() * 2.4 + i * 0.02), // slight upward trend
      calories: Math.round(1650 + steps * 0.045),
      distanceKm: round1(steps * 0.00075),
      activeMinutes: Math.round(steps / 260 + random() * 10),
    };
  });
  return { source: "sample", fetchedAt: end.toISOString(), days };
}

export function buildSampleScreenTime(end: Date = new Date()): ScreenTimeEntry[] {
  const random = seeded(7);
  return Array.from({ length: 14 }, (_, i) => {
    const social = round1(1 + random() * 2);
    const video = round1(0.5 + random() * 1.5);
    const study = round1(1 + random() * 2);
    return {
      date: toDateKey(daysBefore(end, 13 - i)),
      totalHours: round1(social + video + study),
      apps: [
        { name: "Social media", hours: social, unproductive: true },
        { name: "Videos", hours: video, unproductive: true },
        { name: "Study", hours: study, unproductive: false },
      ],
    };
  });
}

export const sampleProfile: Profile = {
  heightCm: 172,
  weightKg: 68,
  age: 22,
  sex: "male",
  activityLevel: "light",
  goal: "maintain",
};

export const sampleProvider: HealthProvider = {
  source: "sample",
  load: async () => buildSampleData(),
};
