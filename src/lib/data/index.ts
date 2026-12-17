/**
 * Single data-access boundary for the UI.
 * PREVIEW MODE: every function reads synthetic fixtures. During backend integration each function
 * is replaced by a real API call (fetch to NEXT_PUBLIC_API_BASE_URL). Search, filtering, sorting and
 * pagination below run on fixtures ONLY for the UI preview - they are NOT the server-side
 * implementation required by the assignment challenges.
 */
import { batchById, batches, crops, orders, ordersForBatch, ordersForBuyer, payments, paymentsForBuyer, users } from "@/fixtures";
import { deriveBatchStatus } from "@/lib/status";
import type { Batch } from "@/types/domain";

export type BatchSort = "price-asc" | "price-desc" | "date-asc";
export interface BatchQuery { q?: string; category?: string; district?: string; sort?: BatchSort; page?: number; perPage?: number }
export interface Paged<T> { items: T[]; total: number; page: number; pageCount: number; perPage: number }
export const PER_PAGE = 9;

export async function listBatches(query: BatchQuery = {}): Promise<Paged<Batch>> {
  const { q = "", category = "", district = "", sort = "date-asc", perPage = PER_PAGE } = query;
  const needle = q.trim().toLowerCase();
  let items = batches.filter((b) => b.status === "open");
  if (needle) items = items.filter((b) => [b.title, b.cropName, b.district, b.farmName].some((s) => s.toLowerCase().includes(needle)));
  if (category) items = items.filter((b) => b.category === category);
  if (district) items = items.filter((b) => b.district === district);
  // Open batches first so sold-out / closed lots never crowd the top of the list.
  const rank = (b: Batch) => (deriveBatchStatus(b) === "open" ? 0 : 1);
  items = [...items].sort((a, b) =>
    rank(a) - rank(b) || (sort === "price-asc" ? a.pricePerKg - b.pricePerKg : sort === "price-desc" ? b.pricePerKg - a.pricePerKg : +new Date(a.harvestDate) - +new Date(b.harvestDate)));
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, query.page ?? 1), pageCount);
  return { items: items.slice((page - 1) * perPage, page * perPage), total, page, pageCount, perPage };
}

export async function latestOpenBatches(n = 6): Promise<Batch[]> {
  return batches
    .filter((b) => deriveBatchStatus(b) === "open")
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, n);
}

export const getBatch = async (id: string) => batchById(id) ?? null;
export const listBatchDistricts = async () => [...new Set(batches.map((b) => b.district))].sort();
export const listCrops = async () => crops;
export const listUsers = async () => users;
export const listAllBatches = async () => batches;
export const listOrdersForBuyer = async (id: string) => ordersForBuyer(id);
export const listOrdersForBatch = async (id: string) => ordersForBatch(id);
export const listBatchesForOperator = async (id: string) => batches.filter((b) => b.operatorId === id);
export const listPaymentsForBuyer = async (name: string) => paymentsForBuyer(name);
export const listPayments = async () => payments;
export const listOrders = async () => orders;

export type OrderRow = import("@/types/domain").Order & { batch: Batch };
const withBatch = (os: import("@/types/domain").Order[]): OrderRow[] => os.map((o) => ({ ...o, batch: batchById(o.batchId)! }));
export const listOrderRowsForBuyer = async (id: string) => withBatch(ordersForBuyer(id));
export const listOrderRowsForBatch = async (id: string) => withBatch(ordersForBatch(id));
