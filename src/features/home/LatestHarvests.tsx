"use client";

import { ArrowRight } from "lucide-react";
import { HarvestCard } from "@/components/shared/HarvestCard";
import { Reveal, Stagger, StaggerItem } from "@/components/shared/Motion";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EmptyState } from "@/components/ui/States";
import { LinkButton } from "@/components/ui/Button";
import type { Batch } from "@/types/domain";
import { useT } from "@/providers/PrefsProvider";

export function LatestHarvests({ batches, unavailable = false }: { batches: Batch[]; unavailable?: boolean }) {
  const t = useT();
  return (
    <section aria-labelledby="latest-h" className="container-page pt-20">
      <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <SectionHeading eyebrow={t("Open for pre-order")} title={t("Latest harvests, straight from the farm")} description={t("Reserve your kilos now and receive them after the planned harvest date.")} />
        <LinkButton href="/batches" variant="secondary" icon={<ArrowRight className="order-last h-4 w-4" aria-hidden />} className="self-start sm:self-auto">{t("View All Harvests")}</LinkButton>
      </Reveal>
      <h2 id="latest-h" className="sr-only">{t("Latest open harvest batches")}</h2>
      {unavailable ? (
        <EmptyState className="mt-10" title={t("Live harvests are temporarily unavailable")} description={t("We could not reach the marketplace just now. Please refresh in a moment, or open the full list of harvests.")} />
      ) : batches.length === 0 ? (
        <EmptyState className="mt-10" title={t("No open harvests yet")} description={t("Farmer groups are preparing the next season. Check back soon.")} />
      ) : (
        <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {batches.map((b, i) => <StaggerItem key={b.id} className="h-full"><HarvestCard batch={b} priority={i < 3} /></StaggerItem>)}
        </Stagger>
      )}
    </section>
  );
}
