import { ArrowRight } from "lucide-react";
import { HarvestCard } from "@/components/shared/HarvestCard";
import { Reveal, Stagger, StaggerItem } from "@/components/shared/Motion";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EmptyState } from "@/components/ui/States";
import { LinkButton } from "@/components/ui/Button";
import type { Batch } from "@/types/domain";

export function LatestHarvests({ batches, unavailable = false }: { batches: Batch[]; unavailable?: boolean }) {
  return (
    <section aria-labelledby="latest-h" className="container-page pt-20">
      <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <SectionHeading eyebrow="Open for pre-order" title="Latest harvests, straight from the farm" description="Reserve your kilos now and receive them after the planned harvest date." />
        <LinkButton href="/batches" variant="secondary" icon={<ArrowRight className="order-last h-4 w-4" aria-hidden />} className="self-start sm:self-auto">View All Harvests</LinkButton>
      </Reveal>
      <h2 id="latest-h" className="sr-only">Latest open harvest batches</h2>
      {unavailable ? (
        <EmptyState className="mt-10" title="Live harvests are temporarily unavailable" description="We could not reach the marketplace just now. Please refresh in a moment, or open the full list of harvests." />
      ) : batches.length === 0 ? (
        <EmptyState className="mt-10" title="No open harvests yet" description="Farmer groups are preparing the next season. Check back soon." />
      ) : (
        <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {batches.map((b, i) => <StaggerItem key={b.id} className="h-full"><HarvestCard batch={b} priority={i < 3} /></StaggerItem>)}
        </Stagger>
      )}
    </section>
  );
}
