import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { X } from "lucide-react";
import { FilterBar } from "@/features/batches/FilterBar";
import { HarvestCard } from "@/components/shared/HarvestCard";
import { Stagger, StaggerItem } from "@/components/shared/Motion";
import { buttonStyles } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import { listBatches, type BatchSort } from "@/lib/data";
import { DISTRICTS } from "@/lib/districts";

export const metadata: Metadata = { title: "Harvest Batches", description: "Browse open harvest batches from verified farmer groups across Bangladesh and pre-order by the kilo.", alternates: { canonical: "/batches" } };

export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function BatchesPage({ searchParams }: { searchParams: SP }) {
  const raw = await searchParams;
  const q = one(raw.search) || one(raw.q), category = one(raw.category), district = one(raw.district);
  const sort = (["price-asc", "price-desc", "date-asc"].includes(one(raw.sort)) ? one(raw.sort) : "date-asc") as BatchSort;
  // Search, filter, sort and pagination all happen in MongoDB; the URL is the single source of truth for the current state.
  const result = await listBatches({ q: q.slice(0, 80), category, district, sort, page: Math.max(1, Number(one(raw.page)) || 1) });
  const districts = DISTRICTS as readonly string[] as string[];

  const href = (patch: Record<string, string | number>) => {
    const p = new URLSearchParams();
    const merged: Record<string, string | number> = { search: q, category, district, sort: sort === "date-asc" ? "" : sort, ...patch };
    Object.entries(merged).forEach(([k, v]) => { if (v !== "" && v !== undefined && !(k === "page" && v === 1)) p.set(k, String(v)); });
    return `/batches${p.size ? `?${p}` : ""}`;
  };
  const chips = [q && { label: `Search: “${q}”`, clear: href({ search: "", page: 1 }) }, category && { label: category, clear: href({ category: "", page: 1 }) }, district && { label: district, clear: href({ district: "", page: 1 }) }].filter(Boolean) as { label: string; clear: string }[];

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-eyebrow text-amber-ink">Marketplace</p>
        <h1 className="text-h1 mt-2 text-forest-deep">Harvest Batches</h1>
        <p className="mt-3 text-muted">Every batch is a planned harvest from a named farmer group. Reserve your kilos before the harvest date.</p>
      </header>
      <div className="mt-8">
        <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-line/60" />}>
          <FilterBar key={`${q}|${category}|${district}|${sort}`} districts={districts} />
        </Suspense>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
        <p className="text-sm text-muted"><strong className="text-ink">{result.total}</strong> {result.total === 1 ? "harvest" : "harvests"} found{result.pageCount > 1 && <> · page {result.page} of {result.pageCount}</>}</p>
        {chips.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Active filters">
            {chips.map((c) => <li key={c.label}><Link href={c.clear} className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1.5 text-xs font-bold text-forest-deep hover:bg-sage/30" aria-label={`Remove filter ${c.label}`}>{c.label}<X className="h-3 w-3" aria-hidden /></Link></li>)}
          </ul>
        )}
      </div>
      {result.items.length === 0 ? (
        <EmptyState className="mt-8" title="No harvests match your search" description="Try a different crop or district, or clear the filters to see every open batch."
          action={<Link href="/batches" className={buttonStyles("primary")}>Clear all filters</Link>} />
      ) : (
        <Stagger key={href({ page: result.page })} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((b) => <StaggerItem key={b.id} className="h-full"><HarvestCard batch={b} /></StaggerItem>)}
        </Stagger>
      )}
      <div className="mt-12"><Pagination page={result.page} pageCount={result.pageCount} buildHref={(p) => href({ page: p })} /></div>
    </div>
  );
}
