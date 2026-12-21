import type { ReactNode } from "react";
import { Card } from "./Card";

/** Chart wrapper: title, subtitle and the chart body. Data provenance is stated in the subtitle by the caller. */
export function ChartPanel({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="mb-4"><h3 className="text-card-title">{title}</h3>{subtitle && <p className="text-meta mt-0.5 text-muted">{subtitle}</p>}</div>
      {children}
    </Card>
  );
}
