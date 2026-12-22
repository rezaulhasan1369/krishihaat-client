"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useFormat, useT } from "@/providers/PrefsProvider";

function pagesToShow(page: number, count: number): (number | "…")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const set = new Set([1, count, page - 1, page, page + 1]);
  const nums = [...set].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  nums.forEach((n, i) => { if (i && n - nums[i - 1] > 1) out.push("…"); out.push(n); });
  return out;
}

interface Props { page: number; pageCount: number; buildHref: (page: number) => string }

export function Pagination({ page, pageCount, buildHref }: Props) {
  const t = useT();
  const f = useFormat();
  if (pageCount <= 1) return null;
  const item = "inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors";
  const nav = (dir: -1 | 1, label: string) => {
    const target = page + dir;
    const disabled = target < 1 || target > pageCount;
    const icon = dir === -1 ? <ChevronLeft className="h-4 w-4" aria-hidden /> : <ChevronRight className="h-4 w-4" aria-hidden />;
    return disabled ? (
      <span aria-disabled="true" className={cn(item, "gap-1 text-disabled")}>{dir === -1 && icon}<span className="hidden sm:inline">{label}</span>{dir === 1 && icon}</span>
    ) : (
      <Link href={buildHref(target)} scroll={false} aria-label={t("{label} page", { label })} className={cn(item, "gap-1 text-forest hover:bg-sage-soft")}>{dir === -1 && icon}<span className="hidden sm:inline">{label}</span>{dir === 1 && icon}</Link>
    );
  };
  return (
    <nav aria-label={t("Pagination")} className="flex flex-wrap items-center justify-center gap-1">
      {nav(-1, t("Previous"))}
      {pagesToShow(page, pageCount).map((p, i) => p === "…" ? <span key={`e${i}`} className={cn(item, "text-muted")}>…</span> : (
        <Link key={p} href={buildHref(p)} scroll={false} aria-label={t("Page {n}", { n: p })} aria-current={p === page ? "page" : undefined} className={cn(item, p === page ? "bg-brand text-white" : "text-forest hover:bg-sage-soft")}>{f.num(p, 0)}</Link>
      ))}
      {nav(1, t("Next"))}
    </nav>
  );
}
