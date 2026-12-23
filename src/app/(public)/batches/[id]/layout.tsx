import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { loadBatch } from "./data";

export const dynamic = "force-dynamic";

/**
 * Decides 404 BEFORE the segment's loading boundary streams: a loading.tsx on the page would otherwise commit HTTP 200 first and turn an
 * unknown batch id into a soft 404. The layout awaits the (cached) batch, so a missing batch is a real 404 and the skeleton still shows on client navigations.
 */
export default async function BatchLayout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  if (!(await loadBatch((await params).id))) notFound();
  return children;
}
