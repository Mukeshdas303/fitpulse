import { Activity } from "lucide-react";

export function Logo() {
  return (
    <h1 className="logo flex items-center gap-2 text-2xl font-bold">
      <Activity size={26} className="text-[#22C55E]" aria-hidden />
      <span>Fit<span className="text-[#22C55E]">Pulse</span></span>
    </h1>
  );
}
