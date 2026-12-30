"use client";
import { MotionConfig, motion } from "framer-motion";
import { Activity, Flame, Footprints, Moon, Route } from "lucide-react";
import { useSyncExternalStore } from "react";
import { signOut } from "@/app/(auth)/actions";
import { AgentCard } from "@/components/AgentCard";
import { DashboardSkeleton } from "@/components/DashboardSkeleton";
import { HeroSection } from "@/components/HeroSection";
import { Logo } from "@/components/Logo";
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
  if (!inBrowser) return <DashboardSkeleton />;

  const { days } = buildSampleData();
  const screen = buildSampleScreenTime();
  const { results, score, actions } = analyse(days, screen, sampleProfile);
  const today = days[days.length - 1];

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-6xl space-y-4 p-4 pb-12">
        <motion.header initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between py-2">
          <Logo />
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-amber-400/40 px-3 py-1 text-xs text-amber-400">Sample data</span>
            <form action={signOut}><button className="text-sm underline">Sign out</button></form>
          </div>
        </motion.header>
        <section className="space-y-4">
          <HeroSection score={score} recovery={results.find((r) => r.agent === "recovery")?.score ?? null} steps={today.steps} />
          <TopActions actions={actions} />
        </section>
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard icon={Footprints} label="Steps" value={today.steps} unit="today" accent="#10F5A0" delay={0.32} />
          <StatCard icon={Moon} label="Sleep" value={today.sleepHours} unit="hours" decimals={1} accent="#8B5CF6" delay={0.36} />
          <StatCard icon={Flame} label="Calories" value={today.calories} unit="kcal" accent="#FF3D71" delay={0.4} />
          <StatCard icon={Route} label="Distance" value={today.distanceKm} unit="km" decimals={1} accent="#00E5FF" delay={0.44} />
          <StatCard icon={Activity} label="Active" value={today.activeMinutes} unit="minutes" accent="#10F5A0" delay={0.48} />
        </section>
        <section className="grid gap-4 md:grid-cols-2">
          {results.map((r, i) => <AgentCard key={r.agent} result={r} days={days} screen={screen} delay={0.48 + i * 0.04} />)}
        </section>
        <section className="grid gap-4 md:grid-cols-2">
          <WeeklySummary days={days} screen={screen} />
          <StreakCalendar days={days} />
        </section>
      </main>
    </MotionConfig>
  );
}
