import { BadgeCheck, CalendarDays, ChevronRight, MapPin, Package, Truck, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderPanel } from "@/features/batches/OrderPanel";
import { Avatar } from "@/components/shared/Avatar";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { getBatch as fetchBatch } from "@/lib/data";
import { ApiError } from "@/lib/http";
import type { Batch } from "@/types/domain";
import { formatBDT, formatDate } from "@/lib/format";
import { batchStatusMeta, deriveBatchStatus } from "@/lib/status";

export const dynamic = "force-dynamic";
type Params = Promise<{ id: string }>;

/** 404 (unknown / malformed id) -> null so the page renders the not-found state; any other failure surfaces in the error boundary. */
async function getBatch(id: string): Promise<Batch | null> {
  try { return await fetchBatch(id); } catch (e) { if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null; throw e; }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const b = await getBatch((await params).id);
  return b ? { title: b.title, description: `${b.cropName} from ${b.farmName}, ${b.district}. ${formatBDT(b.pricePerKg)} per kg.`, openGraph: { images: [b.image] } } : { title: "Batch not found" };
}

export default async function BatchDetails({ params }: { params: Params }) {
  const batch = await getBatch((await params).id);
  if (!batch) notFound();
  const status = deriveBatchStatus(batch);
  const available = Math.max(0, batch.availableKg ?? batch.totalKg - batch.soldKg);
  const facts = [
    { icon: MapPin, label: "District", value: batch.district },
    { icon: CalendarDays, label: "Harvest date", value: formatDate(batch.harvestDate) },
    { icon: Wallet, label: "Price", value: `${formatBDT(batch.pricePerKg)} / kg` },
    { icon: Package, label: "Minimum order", value: `${batch.minOrderKg} kg` },
    { icon: Truck, label: "Delivery charge", value: formatBDT(batch.deliveryCharge) },
  ];
  return (
    <div className="container-page py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-muted">
        <Link href="/batches" className="hover:text-forest hover:underline">Harvest Batches</Link><ChevronRight className="h-3.5 w-3.5" aria-hidden /><span className="truncate text-ink" aria-current="page">{batch.title}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <div className="min-w-0">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-sage-soft shadow-card">
            <Image src={batch.image} alt={`${batch.cropName} from ${batch.farmName}`} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2"><Badge tone="neutral">{batch.category}</Badge><StatusBadge meta={batchStatusMeta[status]} /><span className="text-eyebrow text-amber-ink">{batch.cropName}</span></div>
          <h1 className="text-h1 mt-3 text-forest-deep">{batch.title}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">{batch.description}</p>
          <dl className="mt-8 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl border border-line bg-white p-4"><dt className="text-table-label flex items-center gap-1.5"><Icon className="h-3.5 w-3.5" aria-hidden />{label}</dt><dd className="mt-1.5 font-bold text-forest-deep">{value}</dd></div>
            ))}
          </dl>
          <div className="mt-6 rounded-xl border border-line bg-white p-5">
            <div className="flex items-end justify-between gap-3"><p className="font-bold">Availability</p><p className="text-sm text-muted"><strong className="text-ink">{available} kg</strong> left of {batch.totalKg} kg</p></div>
            <Progress className="mt-3" value={batch.soldKg} max={batch.totalKg} label="Kilograms reserved" tone={available === 0 ? "amber" : "forest"} />
          </div>
          <section aria-labelledby="farm-h" className="mt-6 flex items-center gap-4 rounded-xl border border-line bg-white p-5">
            <Avatar name={batch.farmName} className="h-14 w-14 text-base" />
            <div className="min-w-0">
              <h2 id="farm-h" className="text-eyebrow text-muted">Grown by</h2>
              <p className="flex items-center gap-1.5 text-lg font-bold text-forest-deep"><span className="truncate">{batch.farmName}</span>{batch.operatorVerified && <BadgeCheck className="h-5 w-5 shrink-0 text-success" aria-label="Verified operator" />}</p>
              <p className="text-sm text-muted">Operator: {batch.operatorName} · {batch.operatorVerified ? "Verified by KrishiHaat admin" : "Awaiting verification"}</p>
            </div>
          </section>
        </div>
        <div className="min-w-0"><OrderPanel batch={batch} /></div>
      </div>
    </div>
  );
}
