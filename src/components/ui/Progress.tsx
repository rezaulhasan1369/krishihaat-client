import { cn } from "@/lib/cn";

export function Progress({ value, max, label, className, tone = "forest" }: { value: number; max: number; label: string; className?: string; tone?: "forest" | "amber" }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={className}>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-2 overflow-hidden rounded-full bg-sage-soft">
        <div className={cn("h-full rounded-full transition-[width] duration-500", tone === "forest" ? "bg-sage" : "bg-amber")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
