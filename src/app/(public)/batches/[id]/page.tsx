import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BatchDetailView } from "@/features/batches/BatchDetailView";
import { loadBatch as getBatch } from "./data";
import { formatBDT } from "@/lib/format";

export const dynamic = "force-dynamic";
type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const b = await getBatch((await params).id);
  return b ? { title: b.title, description: `${b.cropName} from ${b.farmName}, ${b.district}. ${formatBDT(b.pricePerKg)} per kg.`, openGraph: { images: [b.image] } } : { title: "Batch not found" };
}

export default async function BatchDetails({ params }: { params: Params }) {
  const batch = await getBatch((await params).id);
  if (!batch) notFound();
  return <BatchDetailView batch={batch} />;
}
