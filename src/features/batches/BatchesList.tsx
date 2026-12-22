"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { FilterBar } from "@/features/batches/FilterBar";
import { HarvestCard } from "@/components/shared/HarvestCard";
import { Stagger, StaggerItem } from "@/components/shared/Motion";
import { buttonStyles } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import type { BatchSort, Paged } from "@/lib/data";
import { useFormat, useT, useTl } from "@/providers/PrefsProvider";
import type { Batch } from "@/types/domain";

/** The browse page body. The server page fetches (search, filter, sort and pagination happen in MongoDB); this renders it in the chosen language. */
export function BatchesList({ q, category, district, sort, result, districts }: { q: string; category: string; district: string; sort: BatchSort; result: Paged<Batch>; districts: string[] }) {
  const t = useT();
  const tl = useTl();
  const f = useFormat();
  const href = (patch: Record<string, string | number>) => {
    const p = new URLSearchParams();
    const merged: Record<string, string | number> = { search: q, category, district, sort: sort === "date-asc" ? "" : sort, ...patch };
    Object.entries(merged).forEach(([k, v]) => { if (v !== "" && v !== undefined && !(k === "page" && v === 1)) p.set(k, String(v)); });
    return `/batches${p.size ? `?${p}` : ""}`;
  };
  const chips = [q && { id: "q", label: t("Search: “{q}”", { q }), clear: href({ search: "", page: 1 }) }, category && { id: "c", label: tl(category), clear: href({ category: "", page: 1 }) }, district && { id: "d", label: district, clear: href({ district: "", page: 1 }) }].filter(Boolean) as { id: string; label: string; clear: string }[];

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-eyebrow text-amber-ink">{t("Marketplace")}</p>
        <h1 className="text-h1 mt-2 text-forest-deep">{t("Harvest Batches")}</h1>
        <p className="mt-3 text-muted">{t("Every batch is a planned harvest from a named farmer group. Reserve your kilos before the harvest date.")}</p>
      </header>
      <div className="mt-8">
        <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-line/60" />}>
          <FilterBar key={`${q}|${category}|${district}|${sort}`} districts={districts} />
        </Suspense>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
        <p className="text-sm text-muted"><strong className="text-ink">{f.num(result.total, 0)}</strong> {result.total === 1 ? t("harvest found") : t("harvests found")}{result.pageCount > 1 && <> · {t("page {page} of {count}", { page: f.num(result.page, 0), count: f.num(result.pageCount, 0) })}</>}</p>
        {chips.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label={t("Active filters")}>
            {chips.map((c) => <li key={c.id}><Link href={c.clear} className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1.5 text-xs font-bold text-forest-deep hover:bg-sage/30" aria-label={t("Remove filter {label}", { label: c.label })}>{c.label}<X className="h-3 w-3" aria-hidden /></Link></li>)}
          </ul>
        )}
      </div>
      {result.items.length === 0 ? (
        <EmptyState className="mt-8" title={t("No harvests match your search")} description={t("Try a different crop or district, or clear the filters to see every open batch.")}
          action={<Link href="/batches" className={buttonStyles("primary")}>{t("Clear all filters")}</Link>} />
      ) : (
        <Stagger key={href({ page: result.page })} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((b) => <StaggerItem key={b.id} className="h-full"><HarvestCard batch={b} /></StaggerItem>)}
        </Stagger>
      )}
      <div className="mt-12"><Pagination page={result.page} pageCount={result.pageCount} buildHref={(p) => href({ page: p })} /></div>
    </div>
  );
}
