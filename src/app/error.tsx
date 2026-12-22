"use client";

import { ErrorState } from "@/components/ui/States";
import { useT } from "@/providers/PrefsProvider";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  return <main className="container-page py-20"><ErrorState title={t("Something went wrong")} message={t("An unexpected error occurred while loading this page. You can try again.")} onRetry={reset} /></main>;
}
