"use client";

import { MessageSquareText } from "lucide-react";
import { useState } from "react";
import { Stars } from "@/components/shared/Stars";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { listBatchReviews } from "@/lib/data";
import { useFormat, useT } from "@/providers/PrefsProvider";

/** Public reviews of one batch: average, distribution and the individual reviews. Reviewers appear as "First L." only. */
export function ReviewsSection({ batchId }: { batchId: string }) {
  const t = useT();
  const f = useFormat();
  const [page, setPage] = useState(1);
  const { state, retry } = useAsync((s) => listBatchReviews(batchId, { page, perPage: 5 }, s), [batchId, page]);

  return (
    <section aria-labelledby="reviews-h" className="mt-6 rounded-xl border border-line bg-surface p-5">
      <h2 id="reviews-h" className="text-h3 text-forest-deep">{t("Buyer reviews")}</h2>
      {state.status === "loading" && <div className="mt-4 space-y-3" aria-busy="true" role="status" aria-label={t("Loading reviews")}><Skeleton className="h-10 w-48" /><Skeleton className="h-20 w-full" /></div>}
      {state.status === "error" && <div className="mt-4"><ErrorState title={t("Reviews could not be loaded")} message={t("Please try again.")} onRetry={retry} /></div>}
      {state.status === "ok" && (state.data.summary.count === 0 ? (
        <EmptyState className="mt-4" icon={<MessageSquareText className="h-6 w-6" aria-hidden />} title={t("No reviews yet")} description={t("Buyers can review a harvest after it has been delivered and paid for.")} />
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <div>
              <p className="text-stat !text-[2.25rem] text-forest-deep">{f.num(state.data.summary.average, 1)}<span className="text-base font-medium text-muted"> / {f.num(5, 0)}</span></p>
              <Stars value={state.data.summary.average} />
              <p className="text-meta mt-1 text-muted">{t("{count} reviews", { count: f.num(state.data.summary.count, 0) })}</p>
            </div>
            <ul className="min-w-48 flex-1 space-y-1" aria-label={t("Rating distribution")}>
              {[5, 4, 3, 2, 1].map((k) => {
                const n = state.data.summary.distribution[String(k)] ?? 0;
                const pct = state.data.summary.count ? Math.round((n / state.data.summary.count) * 100) : 0;
                return (
                  <li key={k} className="flex items-center gap-2 text-meta text-muted">
                    <span className="w-9 shrink-0">{t("{n} stars", { n: f.num(k, 0) })}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-sage-soft" aria-hidden><span className="block h-full rounded-full bg-amber" style={{ width: `${pct}%` }} /></span>
                    <span className="w-6 shrink-0 text-right">{f.num(n, 0)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <ul className="mt-5 divide-y divide-line">
            {state.data.items.map((r, i) => (
              <li key={`${r.createdAt}-${i}`} className="py-4 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><Stars value={r.rating} size="sm" /><span className="text-sm font-bold text-ink">{r.reviewer}</span><span className="text-meta text-muted">{f.date(r.createdAt)}</span></div>
                {r.comment && <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-ink">{r.comment}</p>}
              </li>
            ))}
          </ul>
          {state.data.pageCount > 1 && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{t("Previous")}</Button>
              <span className="text-meta text-muted">{t("Page {page} of {count}", { page: f.num(state.data.page, 0), count: f.num(state.data.pageCount, 0) })}</span>
              <Button variant="secondary" size="sm" disabled={page >= state.data.pageCount} onClick={() => setPage((p) => p + 1)}>{t("Next")}</Button>
            </div>
          )}
        </>
      ))}
    </section>
  );
}
