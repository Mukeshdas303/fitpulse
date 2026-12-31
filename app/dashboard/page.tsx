"use client";
import { MotionConfig, motion } from "framer-motion";
import { Activity, Flame, Footprints, Moon, Route, Scale } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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
import { getUserData, type UserData } from "@/app/profile/actions";
import type { DailyMetrics } from "@/lib/types";

interface View { connected: boolean; days: DailyMetrics[]; notes: string[]; synced: string; saved?: UserData; weightKg?: number | null }

async function fetchView(): Promise<View> {
  const synced = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const sample = (notes: string[]): View => ({ connected: false, days: buildSampleData().days, notes, synced });
  const problem = new URLSearchParams(window.location.search).get("google");
  const notes = problem === "setup" ? ["Google sign-in isn't set up on this server."]
    : problem ? ["Google connection failed or was cancelled."] : [];
  try {
    const today = new Date().toLocaleDateString("en-CA"); // the viewer's local YYYY-MM-DD
    const res = await fetch(`/api/google/data?today=${today}`, { cache: "no-store" });
    const data = (await res.json()) as { connected: boolean; days?: DailyMetrics[]; errors?: string[]; weightKg?: number | null };
    if (!data.connected || !data.days) return sample(notes);
    if (data.errors?.some((e) => e.includes("not linked to Google Health")))
      return sample(["This Google account is not set up in Google Health yet. Install the Google Health app, sign in with the same account, finish setup, then connect again. Showing sample data."]);
    const empty = data.days.every((d) => d.steps === null && d.sleepHours === null);
    return { connected: true, weightKg: data.weightKg, days: data.days, synced, notes: [...(data.errors ?? []), ...(empty ? ["Connected, but Google Health returned no steps or sleep yet."] : [])] };
  } catch {
    return sample(["Couldn't reach Google Health. Showing sample data."]);
  }
}

export default function Dashboard() {
  const [view, setView] = useState<View | null>(null);
  const refresh = useCallback(() => {
    Promise.all([fetchView(), getUserData().catch(() => undefined)]).then(([v, saved]) => setView({ ...v, saved }));
  }, []);
  useEffect(refresh, [refresh]);
  if (!view) return <DashboardSkeleton />;

  const { days, connected } = view;
  // Screen time and profile have no input forms yet: real accounts see "no data"
  const screen = view.saved?.screen.length ? view.saved.screen : connected ? [] : buildSampleScreenTime();
  const { results, score, actions } = analyse(days, screen, view.saved?.profile ?? (connected ? null : sampleProfile), view.weightKg ?? null);
  // Newest recorded value, with its date when it isn't from today
  const latest = (key: "steps" | "sleepHours" | "calories" | "distanceKm" | "activeMinutes", unit: string) => {
    const day = [...days].reverse().find((d) => d[key] !== null);
    const when = day && day !== days[days.length - 1]
      ? ` · ${new Date(`${day.date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : "";
    return { value: day?.[key] ?? null, unit: unit + when };
  };
  const today = days[days.length - 1];
  const button = "rounded-full border border-white/20 px-3 py-1 text-sm";

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-6xl space-y-4 p-4 pb-12">
        <motion.header initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-3 py-2">
          <Logo />
          <div className="flex flex-wrap items-center gap-3">
            <span className={`rounded-full border px-3 py-1 text-xs ${connected ? "border-emerald-400/50 text-emerald-400" : "border-amber-400/40 text-amber-400"}`}>
              {connected ? `Google Health · ${view.synced}` : "Sample data"}
            </span>
            {connected
              ? <button className={button} onClick={refresh}>Refresh</button>
              : <a className="rounded-full bg-emerald-500 px-4 py-1 text-sm font-bold text-black" href="/api/google/connect">Connect Google Health</a>}
            <a className="text-sm underline" href="/profile">My details</a>
            <form action={signOut}><button className="text-sm underline">Sign out</button></form>
          </div>
        </motion.header>
        {view.notes.map((n) => <p key={n} role="status" className="rounded-xl border border-amber-400/30 p-3 text-sm text-amber-300">{n}</p>)}
        <HeroSection score={score} recovery={results.find((r) => r.agent === "recovery")?.score ?? null} steps={today.steps} />
        <TopActions actions={actions} />
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          <StatCard icon={Scale} label="Weight" value={view.weightKg ?? view.saved?.profile?.weightKg ?? (connected ? null : sampleProfile.weightKg)} unit="kg" decimals={1} accent="#FF3D71" delay={0.28} />
          <StatCard icon={Footprints} label="Steps" {...latest("steps", "steps")} accent="#10F5A0" delay={0.32} />
          <StatCard icon={Moon} label="Sleep" {...latest("sleepHours", "hours")} decimals={1} accent="#8B5CF6" delay={0.36} />
          <StatCard icon={Flame} label="Calories" {...latest("calories", "kcal")} accent="#FF3D71" delay={0.4} />
          <StatCard icon={Route} label="Distance" {...latest("distanceKm", "km")} decimals={1} accent="#00E5FF" delay={0.44} />
          <StatCard icon={Activity} label="Active" {...latest("activeMinutes", "minutes")} accent="#10F5A0" delay={0.48} />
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
