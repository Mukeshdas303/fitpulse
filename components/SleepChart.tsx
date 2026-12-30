"use client";
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DailyMetrics } from "@/lib/types";

export function SleepChart({ days }: { days: DailyMetrics[] }) {
  const data = days.filter((d) => d.sleepHours !== null).map((d) => ({ date: d.date, hours: d.sleepHours as number }));
  if (!data.length) return null;
  const hours = data.map((d) => d.hours);
  const best = Math.max(...hours), worst = Math.min(...hours);
  const avg = hours.reduce((a, b) => a + b, 0) / hours.length;
  const fill = (h: number) => (h === best ? "#00E5FF" : h === worst ? "#FF3D71" : "url(#sleepBar)");
  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 4, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="sleepBar" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#A855F7" /><stop offset="1" stopColor="#4F46E5" />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(-2)} tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis hide domain={[0, Math.ceil(best)]} />
          <Tooltip cursor={{ fill: "#ffffff0d" }} formatter={(v) => [`${v} h`, "Sleep"]}
            contentStyle={{ background: "#101014", border: "1px solid #ffffff22", borderRadius: 12 }} />
          <Bar dataKey="hours" radius={[8, 8, 0, 0]}>
            {data.map((d) => <Cell key={d.date} fill={fill(d.hours)}
              style={d.hours === best ? { filter: "drop-shadow(0 0 8px #00E5FF)" } : undefined} />)}
          </Bar>
          <ReferenceLine y={avg} stroke="#fff" strokeDasharray="5 5"
            label={{ value: `avg ${avg.toFixed(1)} h`, position: "insideTopRight", fill: "#fff", fontSize: 11 }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
