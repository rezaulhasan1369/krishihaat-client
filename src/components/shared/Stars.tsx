"use client";

import { Star } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { useFormat, useT } from "@/providers/PrefsProvider";

/** Read-only star display. The numeric value is exposed as text (never colour or shape alone). */
export function Stars({ value, className, size = "md" }: { value: number; className?: string; size?: "sm" | "md" | "lg" }) {
  const t = useT();
  const f = useFormat();
  const dim = size === "lg" ? "h-6 w-6" : size === "sm" ? "h-3.5 w-3.5" : "h-4.5 w-4.5";
  const full = Math.round(value);
  return (
    <span role="img" aria-label={t("{rating} out of 5 stars", { rating: f.num(value, 1) })} className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} aria-hidden className={cn(dim, i <= full ? "fill-amber text-amber" : "fill-transparent text-line-strong")} />)}
    </span>
  );
}

/** Keyboard-accessible 1–5 rating input built from native radio buttons (arrow keys move the selection). */
export function StarInput({ value, onChange, label, error }: { value: number; onChange: (v: number) => void; label: string; error?: string }) {
  const t = useT();
  const f = useFormat();
  const name = useId();
  return (
    <fieldset aria-describedby={error ? `${name}-e` : undefined}>
      <legend className="mb-1.5 text-sm font-semibold text-ink">{label}<span className="ml-0.5 text-danger" aria-hidden>*</span></legend>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <label key={i} className="relative cursor-pointer rounded-lg p-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-amber">
            <input type="radio" name={name} value={i} checked={value === i} onChange={() => onChange(i)} className="sr-only" aria-label={t("{n} of 5 stars", { n: f.num(i, 0) })} />
            <Star aria-hidden className={cn("h-8 w-8 transition-colors", i <= value ? "fill-amber text-amber" : "fill-transparent text-line-strong hover:text-amber")} />
          </label>
        ))}
        {value > 0 && <span className="ml-2 text-sm font-semibold text-muted" aria-hidden>{f.num(value, 0)}/{f.num(5, 0)}</span>}
      </div>
      {error && <p id={`${name}-e`} role="alert" className="text-meta mt-1 font-medium text-danger">{error}</p>}
    </fieldset>
  );
}
