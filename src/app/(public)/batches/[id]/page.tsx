import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BatchDetailView } from "@/features/batches/BatchDetailView";
import { getBatch as fetchBatch } from "@/lib/data";
import { ApiError } from "@/lib/http";
import type { Batch } from "@/types/domain";
import { formatBDT } from "@/lib/format";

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
  return <BatchDetailView batch={batch} />;
}
