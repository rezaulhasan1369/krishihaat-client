"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useTl } from "@/providers/PrefsProvider";

export function StatCard({ label, value, hint, icon, accent }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; accent?: boolean }) {
  const tl = useTl();
  return (
    <div className={cn("min-w-0 rounded-2xl border p-3.5 shadow-card sm:p-5", accent ? "border-forest bg-brand text-white" : "border-line bg-surface")}>
      <div className="flex items-start justify-between gap-2">
        <p className={cn("text-table-label break-words", accent && "!text-white/75")}>{tl(label)}</p>
        {icon && <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", accent ? "bg-surface/15" : "bg-sage-soft text-forest")}>{icon}</span>}
      </div>
      <p className="mt-3 break-words text-stat lg:whitespace-nowrap">{value}</p>
      {hint && <p className={cn("mt-1.5 text-meta", accent ? "text-white/75" : "text-muted")}>{tl(hint)}</p>}
    </div>
  );
}
