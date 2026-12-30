"use client";
import { motion } from "framer-motion";
import { Activity, Droplets, Flame, HeartPulse, Moon, Scale, Smartphone, Utensils, Wind, type LucideIcon } from "lucide-react";
import type { AgentName, AgentResult, DailyMetrics, ScreenTimeEntry } from "@/lib/types";
import { AgentVisual } from "./AgentVisual";
import { Card } from "./Card";
import { IconBubble } from "./IconBubble";

const STYLE: Record<AgentName, [string, LucideIcon]> = {
  sleep: ["#8B5CF6", Moon], activity: ["#10F5A0", Flame], screen: ["#FFB800", Smartphone],
  body: ["#FF3D71", Scale], recovery: ["#8B5CF6", HeartPulse], calorie: ["#FF3D71", Utensils],
  hydration: ["#00E5FF", Droplets], air: ["#00E5FF", Wind], wellbeing: ["#8B5CF6", Activity],
};

export function AgentCard({ result, delay, days, screen }:
  { result: AgentResult; delay: number; days: DailyMetrics[]; screen: ScreenTimeEntry[] }) {
  const [colour, icon] = STYLE[result.agent];
  return (
    <Card delay={delay} accent={colour} className="md:last:col-span-2">
      <div className="flex items-center gap-3">
        <IconBubble icon={icon} colour={colour} />
        <h2 className="heading text-xl font-bold capitalize">{result.agent}</h2>
        {result.score !== null && <span className="heading ml-auto text-5xl font-extrabold tabular-nums">{result.score}</span>}
      </div>
      {result.score !== null && (
        <div className="mt-4 h-2 rounded-full bg-white/10">
          <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${colour}55, ${colour})`, boxShadow: `4px 0 14px ${colour}` }}
            initial={{ width: 0 }} animate={{ width: `${result.score}%` }} transition={{ delay, duration: 0.7 }} />
        </div>
      )}
      <div className="my-5"><AgentVisual result={result} days={days} screen={screen} /></div>
      {result.metrics.map((m) => (
        <p key={m.label} className="flex justify-between border-t border-white/5 py-1.5 text-sm">
          <span>{m.label}</span><span className="font-bold tabular-nums text-white">{m.value}</span>
        </p>
      ))}
      {[...result.findings, ...result.advice].slice(0, 3).map((t) => <p key={t} className="mt-2 text-sm">{t}</p>)}
    </Card>
  );
}
