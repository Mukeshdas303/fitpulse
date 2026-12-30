"use client";
import { MotionConfig, motion } from "framer-motion";
import { useSyncExternalStore } from "react";
import { AgentCard } from "@/components/AgentCard";
import { Card } from "@/components/Card";
import { ScoreRing } from "@/components/ScoreRing";
import { StatCard } from "@/components/StatCard";
import { StreakCalendar } from "@/components/StreakCalendar";
import { TopActions } from "@/components/TopActions";
import { WeeklySummary } from "@/components/WeeklySummary";
import { analyse } from "@/lib/analyse";
import { buildSampleData, buildSampleScreenTime, sampleProfile } from "@/lib/providers/sample";

const noSubscribe = () => () => {};

export default function Dashboard() {
  // Build dates in the browser, so "today" is the viewer's today
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!inBrowser)
    return (
      <main className="mx-auto grid max-w-6xl gap-4 p-4 sm:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-card" />)}
      </main>
    );

  const { days } = buildSampleData();
  const screen = buildSampleScreenTime();
  const { results, score, actions } = analyse(days, screen, sampleProfile);
  const today = days[days.length - 1];

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-6xl space-y-4 p-4 pb-12">
        <motion.header initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between py-2">
          <h1 className="text-2xl font-bold">FitPulse</h1>
          <span className="rounded-full border border-amber-400/40 px-3 py-1 text-xs text-amber-400">Sample data</span>
        </motion.header>
        <section className="grid gap-4 lg:grid-cols-3">
          <Card delay={0.08} accent="#34D399" className="backdrop-blur"><ScoreRing score={score} /></Card>
          <TopActions actions={actions} />
        </section>
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard label="Steps" value={today.steps} unit="today" accent="#34D399" delay={0.32} />
          <StatCard label="Sleep" value={today.sleepHours} unit="hours" decimals={1} accent="#818CF8" delay={0.36} />
          <StatCard label="Calories" value={today.calories} unit="kcal" accent="#FB7185" delay={0.4} />
          <StatCard label="Distance" value={today.distanceKm} unit="km" decimals={1} accent="#22D3EE" delay={0.44} />
          <StatCard label="Active" value={today.activeMinutes} unit="minutes" accent="#34D399" delay={0.48} />
        </section>
        <section className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((r, i) => <AgentCard key={r.agent} result={r} delay={0.48 + i * 0.04} />)}
        </section>
        <section className="grid gap-4 md:grid-cols-2">
          <WeeklySummary days={days} screen={screen} />
          <StreakCalendar days={days} />
        </section>
      </main>
    </MotionConfig>
  );
}
