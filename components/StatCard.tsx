import type { LucideIcon } from "lucide-react";
import { Card, Label } from "./Card";
import { CountUp } from "./CountUp";
import { IconBubble } from "./IconBubble";

export function StatCard({ label, value, unit, decimals, accent, delay, icon }:
  { label: string; value: number | null; unit: string; decimals?: number; accent: string; delay: number; icon: LucideIcon }) {
  return (
    <Card delay={delay} accent={accent} className="text-center last:col-span-2 lg:last:col-span-1">
      <div className="flex justify-center"><IconBubble icon={icon} colour={accent} /></div>
      <p className="heading mt-3 text-[2.6rem] font-extrabold leading-none">
        {value === null ? "–" : <CountUp value={value} decimals={decimals} />}
      </p>
      <p className="mt-1 text-sm">{value === null ? "No data" : unit}</p>
      <Label>{label}</Label>
    </Card>
  );
}
