import type { ReactNode } from "react";
import { Badge } from "./Badge";
import { Card } from "./Card";

/** Chart wrapper. Chart data is synthetic during the UI phase and labelled as such. */
export function ChartPanel({ title, subtitle, children, synthetic = true }: { title: string; subtitle?: string; children: ReactNode; synthetic?: boolean }) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div><h3 className="text-card-title">{title}</h3>{subtitle && <p className="text-meta mt-0.5 text-muted">{subtitle}</p>}</div>
        {synthetic && <Badge tone="amber">Synthetic preview data</Badge>}
      </div>
      {children}
    </Card>
  );
}
