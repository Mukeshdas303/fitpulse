import { Card, Label } from "./Card";
import { CountUp } from "./CountUp";

export function StatCard({ label, value, unit, decimals, accent, delay }:
  { label: string; value: number | null; unit: string; decimals?: number; accent: string; delay: number }) {
  return (
    <Card delay={delay} accent={accent}>
      <Label>{label}</Label>
      <p className="mt-2 text-3xl font-bold" style={{ color: accent }}>
        {value === null ? "–" : <CountUp value={value} decimals={decimals} />}
      </p>
      <p className="text-sm text-zinc-400">{value === null ? "No data" : unit}</p>
    </Card>
  );
}
