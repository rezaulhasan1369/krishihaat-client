"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { StatusMeta, Tone } from "@/lib/status";
import { useTl } from "@/providers/PrefsProvider";

const tones: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  neutral: "bg-neutral-soft text-neutral",
  amber: "bg-amber-soft text-amber-ink",
};
const dots: Record<Tone, string> = {
  success: "bg-success", warning: "bg-warning", danger: "bg-danger", info: "bg-info", neutral: "bg-neutral", amber: "bg-amber",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold leading-none", tones[tone], className)}>{children}</span>;
}

/** Status pill: always text + dot, never colour alone. */
export function StatusBadge({ meta, className }: { meta: StatusMeta; className?: string }) {
  const tl = useTl();
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold leading-none", tones[meta.tone], className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", dots[meta.tone])} aria-hidden />
      {tl(meta.label)}
    </span>
  );
}
