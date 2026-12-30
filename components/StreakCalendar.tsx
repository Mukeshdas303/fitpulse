"use client";
import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { isActive, streak } from "@/lib/summary";
import type { DailyMetrics } from "@/lib/types";
import { Card, Label } from "./Card";

export function StreakCalendar({ days }: { days: DailyMetrics[] }) {
  const last = days.slice(-30);
  const count = streak(last);
  return (
    <Card delay={0.72} accent="#FF7A00">
      <Label>Streak</Label>
      <p className="heading mt-2 flex items-center gap-2 text-6xl font-extrabold">
        <Flame size={48} className="fill-orange-500 text-orange-400 drop-shadow-[0_0_14px_#ff7a00]" />
        {count}<span className="text-lg text-zinc-300">{count === 1 ? "day" : "days"}</span>
      </p>
      <div className="mt-5 grid grid-cols-6 gap-3 sm:grid-cols-10">
        {last.map((d, i) => {
          const active = isActive(d), today = i === last.length - 1;
          return (
            <motion.span key={d.date} title={`${d.date}: ${d.steps ?? "no"} steps`}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.72 + i * 0.01 }}
              className={`relative flex aspect-square items-center justify-center rounded-full ${
                active ? "bg-gradient-to-br from-amber-400 to-red-600 shadow-[0_0_14px_#ff6a00aa]" : "bg-white/10"}`}>
              {(active || today) && <Flame size={15} className={active ? "fill-yellow-200 text-white" : "text-orange-400"} />}
              {today && <span className="absolute inset-0 animate-ping rounded-full border-2 border-orange-400 motion-reduce:animate-none" />}
            </motion.span>
          );
        })}
      </div>
    </Card>
  );
}
