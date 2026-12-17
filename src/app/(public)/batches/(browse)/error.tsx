"use client";

import { ErrorState } from "@/components/ui/States";

export default function BatchesError({ reset }: { error: Error; reset: () => void }) {
  return <div className="container-page py-16"><ErrorState title="Harvests could not be loaded" message="The listing is temporarily unavailable. Please try again." onRetry={reset} /></div>;
}
