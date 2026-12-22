"use client";

import { cn } from "@/lib/cn";
import { useTl } from "@/providers/PrefsProvider";

export function SectionHeading({ eyebrow, title, description, align = "left", className, light }: { eyebrow?: string; title: string; description?: string; align?: "left" | "center"; className?: string; light?: boolean }) {
  const tl = useTl();
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className={cn("text-eyebrow mb-3", light ? "text-[#E2B27A]" : "text-amber-ink")}>{tl(eyebrow)}</p>}
      <h2 className={cn("text-h2", light ? "text-ivory" : "text-forest-deep")}>{tl(title)}</h2>
      {description && <p className={cn("mt-4 text-base leading-relaxed", light ? "text-ivory/80" : "text-muted")}>{tl(description)}</p>}
    </div>
  );
}
