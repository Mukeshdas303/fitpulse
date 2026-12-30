import { weekChange } from "@/lib/summary";
import type { DailyMetrics, ScreenTimeEntry } from "@/lib/types";
import { Card, Label } from "./Card";

export function WeeklySummary({ days, screen }: { days: DailyMetrics[]; screen: ScreenTimeEntry[] }) {
  const rows = [
    { name: "Steps", change: weekChange(days.map((d) => d.steps)), upIsGood: true },
    { name: "Sleep", change: weekChange(days.map((d) => d.sleepHours)), upIsGood: true },
    { name: "Screen time", change: weekChange(screen.map((e) => e.totalHours)), upIsGood: false },
  ];
  return (
    <Card delay={0.64} accent="#8B5CF6">
      <Label>This week vs last week</Label>
      {rows.map(({ name, change, upIsGood }) => (
        <p key={name} className="mt-4 flex justify-between text-lg">
          <span>{name}</span>
          {change === null ? <span className="text-zinc-400">No data</span> : (
            <span className={change === 0 ? "text-zinc-400" : change > 0 === upIsGood ? "text-emerald-400" : "text-rose-400"}>
              {change > 0 ? "↑" : change < 0 ? "↓" : "→"} {Math.abs(change)}%
            </span>
          )}
        </p>
      ))}
    </Card>
  );
}
