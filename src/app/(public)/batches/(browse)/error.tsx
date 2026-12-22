"use client";

import { ErrorState } from "@/components/ui/States";
import { useT } from "@/providers/PrefsProvider";

export default function BatchesError({ reset }: { error: Error; reset: () => void }) {
  const t = useT();
  return <div className="container-page py-16"><ErrorState title={t("Harvests could not be loaded")} message={t("The listing is temporarily unavailable. Please try again.")} onRetry={reset} /></div>;
}
