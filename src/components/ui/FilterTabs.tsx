"use client";

import { cn } from "@/lib/cn";
import { useTl } from "@/providers/PrefsProvider";

/** Segmented filter control (toggle buttons). Scrolls horizontally on narrow screens. */
export function FilterTabs<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const tl = useTl();
  return (
    <div role="group" aria-label={tl(label)} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {options.map((o) => (
        <button key={o.value} aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cn("h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors", value === o.value ? "border-forest bg-brand text-white" : "border-line bg-surface text-ink hover:bg-sage-soft")}>
          {tl(o.label)}
        </button>
      ))}
    </div>
  );
}
