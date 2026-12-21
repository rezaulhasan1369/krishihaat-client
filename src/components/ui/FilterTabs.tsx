"use client";

import { cn } from "@/lib/cn";

/** Segmented filter control (toggle buttons). Scrolls horizontally on narrow screens. */
export function FilterTabs<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {options.map((o) => (
        <button key={o.value} aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cn("h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors", value === o.value ? "border-forest bg-forest text-white" : "border-line bg-white text-ink hover:bg-sage-soft")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
