"use client";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { getUserData, saveProfile, saveScreen, type UserData } from "./actions";

const input = "w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-emerald-400";
const button = "w-full rounded-xl bg-emerald-500 py-3 font-bold text-black disabled:opacity-60";

export default function ProfilePage() {
  const [data, setData] = useState<UserData | null>(null);
  const [failed, setFailed] = useState(false);
  const [profileMsg, profileAction, savingProfile] = useActionState(saveProfile, "");
  const [screenMsg, screenAction, savingScreen] = useActionState(saveScreen, "");
  useEffect(() => { getUserData().then(setData).catch(() => setFailed(true)); }, [profileMsg, screenMsg]);
  const p = data?.profile;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/dashboard" className="underline">Back to dashboard</Link>
      </header>
      {failed && <p role="alert" className="text-rose-400">Couldn&apos;t load your details. Check the user_data table.</p>}
      {!data && !failed && <div className="h-96 animate-pulse rounded-2xl bg-white/5" />}
      {data && (
        <div className="grid items-start gap-4 md:grid-cols-2">
          <form action={profileAction} key={JSON.stringify(p)} className="glass space-y-3 rounded-2xl p-5">
            <h2 className="heading text-xl font-bold">About you</h2>
            <input className={input} name="height" type="number" placeholder="Height (cm)" defaultValue={p?.heightCm} required />
            <input className={input} name="weight" type="number" step="0.1" placeholder="Weight (kg)" defaultValue={p?.weightKg} required />
            <input className={input} name="age" type="number" placeholder="Age" defaultValue={p?.age} required />
            <select className={input} name="sex" defaultValue={p?.sex ?? "male"}>
              <option value="male">Male</option><option value="female">Female</option>
            </select>
            <select className={input} name="activity" defaultValue={p?.activityLevel ?? "light"}>
              <option value="sedentary">Sedentary</option><option value="light">Lightly active</option>
              <option value="moderate">Moderately active</option><option value="active">Very active</option>
            </select>
            <select className={input} name="goal" defaultValue={p?.goal ?? "maintain"}>
              <option value="maintain">Maintain weight</option><option value="loss">Lose weight</option><option value="gain">Gain muscle</option>
            </select>
            <button className={button} disabled={savingProfile}>{savingProfile ? "Saving…" : "Save profile"}</button>
            <p role="status">{profileMsg}</p>
          </form>
          <form action={(f) => { f.set("date", new Date().toLocaleDateString("en-CA")); screenAction(f); }} className="glass space-y-3 rounded-2xl p-5">
            <h2 className="heading text-xl font-bold">Screen time today</h2>
            <input className={input} name="total" type="number" step="0.1" placeholder="Total hours" required />
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-1">
                <div className="flex gap-2">
                  <input className={input} name={`app${i}`} placeholder={`App ${i + 1}`} />
                  <input className={`${input} !w-24`} name={`hours${i}`} type="number" step="0.1" placeholder="Hours" />
                </div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={`bad${i}`} /> Unproductive</label>
              </div>
            ))}
            <button className={button} disabled={savingScreen}>{savingScreen ? "Saving…" : "Save screen time"}</button>
            <p role="status">{screenMsg}</p>
            <p className="text-sm text-zinc-400">{data.screen.length} day(s) saved</p>
          </form>
        </div>
      )}
    </main>
  );
}
