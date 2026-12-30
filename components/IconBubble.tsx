import type { LucideIcon } from "lucide-react";

export function IconBubble({ icon: Icon, colour }: { icon: LucideIcon; colour: string }) {
  return (
    <span className="flex h-12 w-12 items-center justify-center rounded-full" style={{ background: `${colour}26`, color: colour }}>
      <Icon size={22} />
    </span>
  );
}
