"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { toolbarControl } from "@/components/ui/Field";
import { CATEGORIES } from "@/lib/categories";
import { useT, useTl } from "@/providers/PrefsProvider";

/** URL-driven filters: every change rewrites the query string and resets `page`. */
export function FilterBar({ districts }: { districts: string[] }) {
  const t = useT();
  const tl = useTl();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState(sp.get("search") ?? sp.get("q") ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const push = (patch: Record<string, string>) => {
    const p = new URLSearchParams(sp.toString());
    p.delete("q"); // legacy name of `search`
    Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    p.delete("page");
    router.push(`${pathname}${p.size ? `?${p}` : ""}`, { scroll: false });
  };
  const hasFilters = ["search", "q", "category", "district", "sort"].some((k) => sp.get(k));

  return (
    <form role="search" aria-label={t("Filter harvest batches")} onSubmit={(e) => { e.preventDefault(); clearTimeout(timer.current); push({ search: q.trim() }); }}
      className="grid gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]">
      <div className="relative sm:col-span-2 lg:col-span-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
        <input type="search" aria-label={t("Search harvests")} placeholder={t("Search crop, title, district or farm")} value={q} className={`${toolbarControl} pl-10`}
          onChange={(e) => { setQ(e.target.value); clearTimeout(timer.current); const v = e.target.value.trim(); timer.current = setTimeout(() => push({ search: v }), 450); }} />
      </div>
      <select aria-label={t("Category")} value={sp.get("category") ?? ""} onChange={(e) => push({ category: e.target.value })} className={toolbarControl}>
        <option value="">{t("All categories")}</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{tl(c)}</option>)}
      </select>
      <select aria-label={t("District")} value={sp.get("district") ?? ""} onChange={(e) => push({ district: e.target.value })} className={toolbarControl}>
        <option value="">{t("All districts")}</option>
        {districts.map((d) => <option key={d}>{d}</option>)}
      </select>
      <select aria-label={t("Sort by")} value={sp.get("sort") ?? "date-asc"} onChange={(e) => push({ sort: e.target.value === "date-asc" ? "" : e.target.value })} className={toolbarControl}>
        <option value="date-asc">{t("Harvest Date: Soonest")}</option>
        <option value="price-asc">{t("Price: Low to High")}</option>
        <option value="price-desc">{t("Price: High to Low")}</option>
      </select>
      <Button type="button" variant="ghost" disabled={!hasFilters} icon={<X className="h-4 w-4" aria-hidden />} onClick={() => { clearTimeout(timer.current); setQ(""); router.push(pathname, { scroll: false }); }}>{t("Clear")}</Button>
    </form>
  );
}
