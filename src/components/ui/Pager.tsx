"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

/** State-driven pager for dashboard tables (the data is fetched page by page from the API). */
export function Pager({ page, pageCount, total, onPage, noun = "records" }: { page: number; pageCount: number; total: number; onPage: (p: number) => void; noun?: string }) {
  if (total === 0) return null;
  const btn = "inline-flex h-10 items-center gap-1 rounded-full border border-line bg-white px-4 text-sm font-semibold text-forest hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <nav aria-label="Table pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted" aria-live="polite"><strong className="text-ink">{total}</strong> {noun} · page {page} of {pageCount}</p>
      <div className="flex gap-2">
        <button type="button" className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft className="h-4 w-4" aria-hidden />Previous</button>
        <button type="button" className={btn} disabled={page >= pageCount} onClick={() => onPage(page + 1)}>Next<ChevronRight className="h-4 w-4" aria-hidden /></button>
      </div>
    </nav>
  );
}
