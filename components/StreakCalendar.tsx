"use client";
import { motion } from "framer-motion";
import { isActive, streak } from "@/lib/summary";
import type { DailyMetrics } from "@/lib/types";
import { Card, Label } from "./Card";

export function StreakCalendar({ days }: { days: DailyMetrics[] }) {
  const last = days.slice(-30);
  return (
    <Card delay={0.72} accent="#34D399">
      <Label>Streak</Label>
      <p className="mt-2 text-3xl font-bold">{streak(last)} days</p>
      <div className="mt-4 grid grid-cols-10 gap-2">
        {last.map((d, i) => (
          <motion.span key={d.date} title={`${d.date}: ${d.steps ?? "no"} steps`}
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.72 + i * 0.01 }}
            className={`aspect-square rounded-full ${isActive(d) ? "bg-emerald-400" : "bg-zinc-700"} ${
              i === last.length - 1 ? "ring-2 ring-white ring-offset-2 ring-offset-card" : ""}`} />
        ))}
      </div>
    </Card>
  );
}
