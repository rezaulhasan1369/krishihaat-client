import { cache } from "react";
import { getBatch as fetchBatch } from "@/lib/data";
import { ApiError } from "@/lib/http";
import type { Batch } from "@/types/domain";

/** One request-scoped fetch shared by the layout (404 decision), metadata and the page. 404/400 (unknown or malformed id) -> null; any other failure surfaces in the error boundary. */
export const loadBatch = cache(async (id: string): Promise<Batch | null> => {
  try { return await fetchBatch(id); } catch (e) { if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null; throw e; }
});
