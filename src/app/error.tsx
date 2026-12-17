"use client";

import { ErrorState } from "@/components/ui/States";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="container-page py-20"><ErrorState title="Something went wrong" message="An unexpected error occurred while loading this page. You can try again." onRetry={reset} /></main>;
}
