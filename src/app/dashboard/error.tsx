"use client";

import { ErrorState } from "@/components/ui/States";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState title="This dashboard view failed to load" onRetry={reset} />;
}
