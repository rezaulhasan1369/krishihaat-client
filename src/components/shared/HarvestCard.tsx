import { BadgeCheck, CalendarDays, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { formatBDT, formatDate } from "@/lib/format";
import { batchStatusMeta, deriveBatchStatus } from "@/lib/status";
import type { Batch } from "@/types/domain";

/** Equal-height harvest card used on home, listing and AI recommendations. */
export function HarvestCard({ batch, priority }: { batch: Batch; priority?: boolean }) {
  const status = deriveBatchStatus(batch);
  const available = Math.max(0, batch.totalKg - batch.soldKg);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card transition-shadow hover:shadow-[0_18px_40px_-18px_rgb(23_56_43/0.35)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-sage-soft">
        <Image src={batch.image} alt={`${batch.cropName} harvest – ${batch.title}`} fill priority={priority} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        <Badge tone="neutral" className="absolute left-3 top-3 bg-white/95 text-forest-deep shadow-sm">{batch.category}</Badge>
        {status !== "open" && <StatusBadge meta={batchStatusMeta[status]} className="absolute right-3 top-3 bg-white shadow-sm" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-eyebrow text-amber-ink">{batch.cropName}</p>
        <h3 className="text-card-title mt-1.5 line-clamp-2 min-h-[2.6em] text-forest-deep">{batch.title}</h3>
        <ul className="text-meta mt-3 space-y-1.5 text-muted">
          <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />{batch.district}</li>
          <li className="flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden />Harvest {formatDate(batch.harvestDate)}</li>
          <li className="flex items-center gap-2 text-ink"><span className="truncate font-semibold">{batch.farmName}</span>{batch.operatorVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="Verified farmer group" />}</li>
        </ul>
        <div className="mt-4 flex items-end justify-between gap-3">
          <p><span className="text-stat !text-[1.5rem] text-forest-deep">{formatBDT(batch.pricePerKg)}</span><span className="text-meta text-muted"> / kg</span></p>
          <p className="text-meta text-right text-muted">Min. order {batch.minOrderKg} kg</p>
        </div>
        <div className="mt-3">
          <Progress value={batch.soldKg} max={batch.totalKg} label={`${batch.title}: ${batch.soldKg} of ${batch.totalKg} kg reserved`} tone={available === 0 ? "amber" : "forest"} />
          <p className="text-meta mt-1.5 text-muted"><strong className="text-ink">{available} kg</strong> available of {batch.totalKg} kg</p>
        </div>
        <Link href={`/batches/${batch.id}`} className={buttonStyles("primary", "md", "mt-auto w-full")} aria-label={`View details: ${batch.title}`}>View Details</Link>
      </div>
    </article>
  );
}
