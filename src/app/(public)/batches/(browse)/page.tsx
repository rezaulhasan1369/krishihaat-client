import type { Metadata } from "next";
import { BatchesList } from "@/features/batches/BatchesList";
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
  return <BatchesList q={q} category={category} district={district} sort={sort} result={result} districts={DISTRICTS as readonly string[] as string[]} />;
}
