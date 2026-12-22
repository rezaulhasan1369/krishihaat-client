"use client";

import { cn } from "@/lib/cn";
import { useT } from "@/providers/PrefsProvider";

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("animate-pulse rounded-lg bg-line/70", className)} />
);

export function CardSkeleton() {
  const t = useT();
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface" role="status" aria-label={t("Loading harvest")}>
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-2 w-full" /><Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export function StatSkeletons({ count = 4 }: { count?: number }) {
  const t = useT();
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" role="status" aria-label={t("Loading statistics")}>
      {Array.from({ length: count }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  const t = useT();
  return (
    <div className="space-y-2 rounded-2xl border border-line bg-surface p-4" role="status" aria-label={t("Loading table")}>
      <Skeleton className="h-8 w-full" />
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
    </div>
  );
}
