import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function StatCard({ label, value, hint, icon, accent }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; accent?: boolean }) {
  return (
    <div className={cn("rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5", accent && "border-forest bg-forest text-white")}>
      <div className="flex items-start justify-between gap-2">
        <p className={cn("text-table-label", accent && "!text-white/75")}>{label}</p>
        {icon && <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", accent ? "bg-white/15" : "bg-sage-soft text-forest")}>{icon}</span>}
      </div>
      <p className="mt-3 text-stat">{value}</p>
      {hint && <p className={cn("mt-1.5 text-meta", accent ? "text-white/75" : "text-muted")}>{hint}</p>}
    </div>
  );
}
