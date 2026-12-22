"use client";

import { ErrorState } from "@/components/ui/States";
import { useT } from "@/providers/PrefsProvider";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  const t = useT();
  return <ErrorState title={t("This dashboard view failed to load")} onRetry={reset} />;
}
