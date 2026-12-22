"use client";

import { BadgeCheck, CalendarDays, ChevronRight, MapPin, Package, Truck, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { OrderPanel } from "@/features/batches/OrderPanel";
import { ReviewsSection } from "@/features/reviews/ReviewsSection";
import { Avatar } from "@/components/shared/Avatar";
import { Stars } from "@/components/shared/Stars";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { batchStatusMeta, deriveBatchStatus } from "@/lib/status";
import { useFormat, useT, useTl } from "@/providers/PrefsProvider";
import type { Batch } from "@/types/domain";

/** Batch details. The operator's own district (their registered base) is shown separately from the district the produce comes from. */
export function BatchDetailView({ batch }: { batch: Batch }) {
  const t = useT();
  const tl = useTl();
  const f = useFormat();
  const status = deriveBatchStatus(batch);
  const available = Math.max(0, batch.availableKg ?? batch.totalKg - batch.soldKg);
  const facts = [
    { icon: MapPin, label: t("Harvest district"), value: batch.district },
    { icon: CalendarDays, label: t("Harvest date"), value: f.date(batch.harvestDate) },
    { icon: Wallet, label: t("Price"), value: `${f.bdt(batch.pricePerKg)} ${t("/ kg")}` },
    { icon: Package, label: t("Minimum order"), value: f.kg(batch.minOrderKg) },
    { icon: Truck, label: t("Delivery charge"), value: f.bdt(batch.deliveryCharge) },
  ];
  return (
    <div className="container-page py-8 sm:py-12">
      <nav aria-label={t("Breadcrumb")} className="mb-6 flex items-center gap-1.5 text-sm text-muted">
        <Link href="/batches" className="hover:text-forest hover:underline">{t("Harvest Batches")}</Link><ChevronRight className="h-3.5 w-3.5" aria-hidden /><span className="truncate text-ink" aria-current="page">{batch.title}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <div className="min-w-0">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-sage-soft shadow-card">
            <Image src={batch.image} alt={t("{crop} from {farm}", { crop: batch.cropName, farm: batch.farmName })} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2"><Badge tone="neutral">{tl(batch.category)}</Badge><StatusBadge meta={batchStatusMeta[status]} /><span className="text-eyebrow text-amber-ink">{batch.cropName}</span></div>
          <h1 className="text-h1 mt-3 text-forest-deep">{batch.title}</h1>
          {batch.farmRating && batch.farmRating.count > 0 && (
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted" data-testid="farm-rating"><Stars value={batch.farmRating.average} size="sm" /><span><strong className="text-ink">{f.num(batch.farmRating.average, 1)}</strong> {t("farm rating")} · {t("{count} reviews", { count: f.num(batch.farmRating.count, 0) })}</span></p>
          )}
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">{batch.description}</p>
          <dl className="mt-8 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl border border-line bg-surface p-4"><dt className="text-table-label flex items-center gap-1.5"><Icon className="h-3.5 w-3.5" aria-hidden />{label}</dt><dd className="mt-1.5 font-bold text-forest-deep">{value}</dd></div>
            ))}
          </dl>
          <div className="mt-6 rounded-xl border border-line bg-surface p-5">
            <div className="flex items-end justify-between gap-3"><p className="font-bold">{t("Availability")}</p><p className="text-sm text-muted">{t("{avail} left of {total}", { avail: f.kg(available), total: f.kg(batch.totalKg) })}</p></div>
            <Progress className="mt-3" value={batch.soldKg} max={batch.totalKg} label={t("Kilograms reserved")} tone={available === 0 ? "amber" : "forest"} />
          </div>
          <section aria-labelledby="farm-h" className="mt-6 flex items-center gap-4 rounded-xl border border-line bg-surface p-5">
            <Avatar name={batch.farmName} className="h-14 w-14 text-base" />
            <div className="min-w-0">
              <h2 id="farm-h" className="text-eyebrow text-muted">{t("Grown by")}</h2>
              <p className="flex items-center gap-1.5 text-lg font-bold text-forest-deep"><span className="truncate">{batch.farmName}</span>{batch.operatorVerified && <BadgeCheck className="h-5 w-5 shrink-0 text-success" aria-label={t("Verified operator")} />}</p>
              <p className="text-sm text-muted">{t("Operator: {name}", { name: batch.operatorName })} · {batch.operatorVerified ? t("Verified by KrishiHaat admin") : t("Awaiting verification")}</p>
              {batch.operatorDistrict && <p className="text-sm text-muted">{t("Operator’s district: {district}", { district: batch.operatorDistrict })}</p>}
            </div>
          </section>
          <ReviewsSection batchId={batch.id} />
        </div>
        <div className="min-w-0"><OrderPanel batch={batch} /></div>
      </div>
    </div>
  );
}
