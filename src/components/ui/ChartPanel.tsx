"use client";

import type { ReactNode } from "react";
import { Card } from "./Card";
import { useTl } from "@/providers/PrefsProvider";

/** Chart wrapper: title, subtitle and the chart body. Data provenance is stated in the subtitle by the caller. */
export function ChartPanel({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const tl = useTl();
  return (
    <Card className="p-5">
      <div className="mb-4"><h3 className="text-card-title">{tl(title)}</h3>{subtitle && <p className="text-meta mt-0.5 text-muted">{tl(subtitle)}</p>}</div>
      {children}
    </Card>
  );
}
