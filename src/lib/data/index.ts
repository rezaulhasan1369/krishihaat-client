/**
 * Single data-access boundary for the UI. Every function performs a REAL request to the KrishiHaat API (see lib/http.ts).
 * Search, filtering, sorting and pagination are done by MongoDB on the server; nothing here synthesises data or falls back to fixtures.
 */
import { API_BASE_URL } from "@/lib/config";
import { ApiError, apiUrl, authHeader, clearJwt, ensureJwt, request } from "@/lib/http";
import type { AppUser, Batch, BatchStatus, Crop, CropCategory, Order, OrderStatus, Payment, PublicReview, Review, ResultState, ReviewSummary, Role } from "@/types/domain";
import type { Lang } from "@/lib/i18n/core";

export type BatchSort = "price-asc" | "price-desc" | "date-asc";
export interface BatchQuery { q?: string; category?: string; district?: string; sort?: BatchSort; page?: number; perPage?: number }
export interface Paged<T> { items: T[]; total: number; page: number; pageCount: number; perPage: number }
export const PER_PAGE = 9;
type S = AbortSignal | undefined;

/* ----------------------------- public marketplace ----------------------------- */
export const listBatches = (q: BatchQuery = {}, signal?: S) => request<Paged<Batch>>("/batches", { query: { ...q, perPage: q.perPage ?? PER_PAGE }, signal });
export const latestOpenBatches = (n = 6, signal?: S) => request<Batch[]>("/batches/latest", { query: { limit: n }, signal });
export const getBatch = (id: string, signal?: S) => request<Batch>(`/batches/${encodeURIComponent(id)}`, { signal });
export const listCrops = (signal?: S) => request<Crop[]>("/crops", { signal });

/* ----------------------------------- profile ---------------------------------- */
export const getMe = (signal?: S) => request<AppUser>("/users/me", { signal });
export const updateMe = (patch: Partial<Pick<AppUser, "name" | "phone" | "address" | "district" | "farmName">> & { image?: string }) => request<AppUser>("/users/me", { method: "PATCH", body: patch });

/* ----------------------------------- buyer ------------------------------------ */
export type OrderRow = Order & { batch: Batch | null };
export interface BuyerDashboard { stats: { totalOrders: number; activeOrders: number; totalKg: number; totalSpent: number; demoSpent: number }; recentOrders: OrderRow[]; recentPayments: Payment[] }
export const buyerDashboard = (signal?: S) => request<BuyerDashboard>("/dashboard/user", { signal });
export const listMyOrders = (q: { status?: OrderStatus; page?: number; perPage?: number } = {}, signal?: S) => request<Paged<OrderRow>>("/orders/me", { query: q, signal });
export const listMyPayments = (q: { status?: string; page?: number; perPage?: number } = {}, signal?: S) => request<Paged<Payment>>("/payments/me", { query: q, signal });
export interface NewOrder { batchId: string; quantityKg: number; deliveryAddress: string; deliveryDistrict: string; contactName: string; contactPhone: string; requestKey: string }
export const createOrder = (o: NewOrder) => request<Order & { idempotentReplay?: boolean }>("/orders", { method: "POST", body: o });
export const cancelOrder = (id: string) => request<Order>(`/orders/${id}/status`, { method: "PATCH", body: { status: "cancelled" } });
export const initiatePayment = (orderId: string) => request<{ transactionId: string; gatewayUrl: string; amount: number; currency: string; reused: boolean }>("/payments/initiate", { method: "POST", body: { orderId } });
export interface VerifiedResult { state: ResultState; payment: Payment; order: { id: string; batchTitle: string; quantityKg: number; amount: number; status: OrderStatus; paymentState: string } | null; gateway: { configured: boolean; mode: "sandbox" }; /** Outcome of asking the gateway just now. "unreachable" = could not ask (never a failure). */ reconcile?: "settled" | "pending" | "unverified" | "unreachable" }
export const verifyPayment = (transactionId: string, signal?: S) => request<VerifiedResult>(`/payments/verify/${encodeURIComponent(transactionId)}`, { signal });

/* ---------------------------------- operator ---------------------------------- */
export interface OperatorDashboard { stats: { totalBatches: number; openBatches: number; kgSold: number; revenue: number; pendingOrders: number; demoRevenue: number }; recentBatches: Batch[]; recentOrders: { id: string; batchId: string; batchTitle: string; buyerName: string; quantityKg: number; amount: number; status: OrderStatus; paymentState: string; createdAt: string }[] }
export const operatorDashboard = (signal?: S) => request<OperatorDashboard>("/dashboard/operator", { signal });
export const listMyBatches = (q: { page?: number; perPage?: number; status?: BatchStatus } = {}, signal?: S) => request<Paged<Batch>>("/operator/batches", { query: { perPage: 50, ...q }, signal });
export interface BatchInput { title: string; cropId: string; description: string; harvestDate: string; district: string; image: string; totalKg: number; pricePerKg: number; minOrderKg: number; deliveryCharge: number }
export const createBatch = (b: BatchInput) => request<Batch>("/batches", { method: "POST", body: b });
export const updateBatch = (id: string, b: Partial<BatchInput>) => request<Batch>(`/batches/${id}`, { method: "PATCH", body: b });
export const setBatchStatus = (id: string, status: BatchStatus) => request<Batch>(`/batches/${id}/status`, { method: "PATCH", body: { status } });
export const deleteBatch = (id: string) => request<{ deleted: boolean }>(`/batches/${id}`, { method: "DELETE" });
export const setOrderStatus = (id: string, status: "dispatched" | "delivered" | "cancelled") => request<Order>(`/orders/${id}/status`, { method: "PATCH", body: { status } });
export interface BatchOrders { batch: Batch; items: (Order & { buyerAccountName?: string })[]; total: number; confirmedKg: number }
export const listBatchOrders = (id: string, signal?: S) => request<BatchOrders>(`/batches/${id}/orders`, { signal });

/* ------------------------------------ admin ----------------------------------- */
export interface AdminDashboard { stats: { totalUsers: number; totalBuyers: number; totalOperators: number; pendingVerification: number; totalBatches: number; totalOrders: number; validRevenue: number; demoRevenue: number; needsReconciliation: number }; recentBatches: Batch[] }
export interface AdminAnalytics { revenueByCategory: { category: CropCategory; revenue: number; demoRevenue: number }[]; ordersOverTime: { key: string; month: string; orders: number }[] }
export const adminDashboard = (signal?: S) => request<AdminDashboard>("/dashboard/admin", { signal });
export const adminAnalytics = (months = 6, signal?: S) => request<AdminAnalytics>("/dashboard/admin/analytics", { query: { months }, signal });
export const listAdminUsers = (q: { q?: string; role?: Role; verified?: "true" | "false"; page?: number; perPage?: number } = {}, signal?: S) => request<Paged<AppUser>>("/admin/users", { query: { perPage: 20, ...q }, signal });
export const setOperatorVerified = (id: string, verified: boolean) => request<AppUser>(`/admin/users/${id}/verify`, { method: "PATCH", body: { verified } });
export const setUserStatus = (id: string, status: "active" | "suspended") => request<AppUser>(`/admin/users/${id}/status`, { method: "PATCH", body: { status } });
export const setUserRole = (id: string, role: Role) => request<AppUser>(`/admin/users/${id}/role`, { method: "PATCH", body: { role } });
export const listAdminBatches = (q: { q?: string; status?: BatchStatus; page?: number; perPage?: number } = {}, signal?: S) => request<Paged<Batch>>("/admin/batches", { query: { perPage: 20, ...q }, signal });
export interface CropInput { name: string; category: CropCategory; image: string; season: string; description: string; active: boolean }
export const createCrop = (c: CropInput) => request<Crop>("/crops", { method: "POST", body: c });
export const updateCrop = (id: string, c: Partial<CropInput>) => request<Crop>(`/crops/${id}`, { method: "PATCH", body: c });
export const deleteCrop = (id: string) => request<{ deleted: boolean }>(`/crops/${id}`, { method: "DELETE" });
export interface AdminPayments extends Paged<Payment> { validRevenue: number; verifiedRevenue: number; demoRevenue: number; needsReconciliation: number; heldForReview: number }
export const listAdminPayments = (q: { status?: string; q?: string; page?: number; perPage?: number } = {}, signal?: S) => request<AdminPayments>("/admin/payments", { query: { perPage: 20, ...q }, signal });
/** mode "record": store an admin-typed reference (manual, NOT gateway evidence). mode "verify": ask the gateway; only it can mark a refund completed. */
export const reconcileRefund = (id: string, b: { mode: "record" | "verify"; refundRef?: string; note?: string }) => request<Payment>(`/admin/payments/${id}/reconcile-refund`, { method: "POST", body: b });
export const decideHeldPayment = (id: string, decision: "release" | "refund") => request<{ payment: Payment }>(`/admin/payments/${id}/risk-decision`, { method: "POST", body: { decision } });
export const reconcilePendingPayments = () => request<{ examined: number; changed: number; settled: number; pending: number; unverified: number; unreachable: number }>("/admin/payments/reconcile-pending", { method: "POST", body: {} });

/* ----------------------------- AI assistant / uploads ------------------------- */
export interface AssistantReply { reply: string | null; aiGenerated: boolean; model: string | null; batches: Batch[]; notice: string; error?: { code: string; message: string } }
export const askAssistant = (message: string, history: { role: "user" | "assistant"; text: string }[], lang: Lang, signal?: S) => request<AssistantReply>("/assistant/chat", { method: "POST", body: { message, history, lang }, signal, timeoutMs: 30_000 });

/* ------------------------------ ratings & reviews ------------------------------ */
export interface BatchReviews { summary: ReviewSummary; items: PublicReview[]; total: number; page: number; pageCount: number; perPage: number }
export const listBatchReviews = (batchId: string, q: { page?: number; perPage?: number } = {}, signal?: S) => request<BatchReviews>(`/batches/${encodeURIComponent(batchId)}/reviews`, { query: q, signal });
export const submitReview = (orderId: string, b: { rating: number; comment: string }) => request<Review>(`/orders/${orderId}/review`, { method: "POST", body: b });
export const editReview = (orderId: string, b: { rating: number; comment: string }) => request<Review>(`/orders/${orderId}/review`, { method: "PUT", body: b });
export const removeReview = (orderId: string) => request<{ deleted: boolean }>(`/orders/${orderId}/review`, { method: "DELETE" });

/* ----------------------------- AI description generator / invoices ------------ */
export interface DescriptionRequest { cropId: string; district: string; harvestDate?: string; season?: string; quality: string; keywords?: string[]; lang?: Lang }
export interface DescriptionDraft { description: string; aiGenerated: true; model: string; notice: string }
/** Operator-only. Returns an editable draft; nothing is stored or published by this call. */
export const generateBatchDescription = (b: DescriptionRequest, signal?: S) => request<DescriptionDraft>("/ai/batch-description", { method: "POST", body: b, signal, timeoutMs: 30_000 });

/** An invoice exists for paid orders and for paid orders that were later refunded/refund-pending (the PDF labels those states). */
export const invoiceEligible = (paymentState?: string) => paymentState === "paid" || paymentState === "refund_pending" || paymentState === "refunded";

/**
 * Downloads the server-generated PDF for one of the caller's own orders. The request carries only the order id; every figure on the
 * document comes from the server. Errors use the standard envelope (ApiError) so the UI can say exactly why no invoice exists.
 */
export async function downloadInvoice(orderId: string): Promise<{ filename: string }> {
  let res: Response;
  try {
    res = await fetch(apiUrl(`/orders/${encodeURIComponent(orderId)}/invoice`), { cache: "no-store", credentials: API_BASE_URL ? "include" : "same-origin", headers: { Accept: "application/pdf", ...(await authHeader()) }, signal: AbortSignal.timeout(30_000) });
  } catch {
    throw new ApiError(0, "NETWORK", "Can't reach the server. Check your connection and try again.");
  }
  if (!res.ok || !(res.headers.get("content-type") ?? "").toLowerCase().includes("application/pdf")) {
    const j = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
    throw new ApiError(res.status, j?.error?.code ?? "HTTP_ERROR", j?.error?.message ?? "The invoice could not be downloaded.");
  }
  const filename = /filename="?([^";]+)"?/i.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "KrishiHaat-Invoice.pdf";
  const blob = new Blob([await res.arrayBuffer()], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  // iOS Safari ignores the download attribute on blob links: open the PDF in a tab there so it can be viewed/saved via the share sheet.
  if (typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent)) window.open(url, "_blank", "noopener");
  else {
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return { filename };
}

/** Uploads raw image bytes (validated again on the server by content) and returns the hosted https URL. Reports progress. Sends the session JWT as a bearer token (renewed once on a 401). */
export function uploadImage(file: File, kind: "batch" | "crop" | "profile", onProgress?: (pct: number) => void, signal?: AbortSignal): Promise<{ url: string }> {
  const attempt = (renewed: boolean): Promise<{ url: string }> => new Promise((resolve, reject) => {
    void (async () => {
      if (renewed) clearJwt();
      const auth = renewed ? ((await ensureJwt(true)) ? await authHeader() : {}) : await authHeader();
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `/api/uploads/image?kind=${kind}`);
      xhr.withCredentials = true;
      xhr.setRequestHeader("Content-Type", file.type);
      for (const [k, v] of Object.entries(auth)) xhr.setRequestHeader(k, v);
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
      xhr.onerror = () => reject(Object.assign(new Error("Can't reach the server. Check your connection and try again."), { code: "NETWORK" }));
      xhr.onabort = () => reject(new DOMException("Aborted", "AbortError"));
      xhr.onload = () => {
        let j: { success?: boolean; data?: { url: string }; error?: { message?: string; code?: string } } | null = null;
        try { j = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
        if (xhr.status >= 200 && xhr.status < 300 && j?.success && j.data?.url) resolve(j.data);
        else if (xhr.status === 401 && !renewed) attempt(true).then(resolve, reject); // the token may simply have expired: renew once, nothing was stored on a 401
        else reject(Object.assign(new Error(j?.error?.message ?? `Upload failed (${xhr.status}).`), { code: j?.error?.code, status: xhr.status }));
      };
      signal?.addEventListener("abort", () => xhr.abort(), { once: true });
      xhr.send(file);
    })();
  });
  return attempt(false);
}

/* ------------------------------ authentication (Better Auth) ------------------ */
export const signInEmail = (email: string, password: string) => request<{ token?: string; user?: { id: string } }>("/auth/sign-in/email", { method: "POST", body: { email, password, rememberMe: true }, raw: true });
export interface SignUpInput { name: string; email: string; password: string; phone: string; district: string; address?: string; accountType: "user" | "operator"; farmName?: string }
export const signUpEmail = (b: SignUpInput) => request<{ token?: string; user?: { id: string } }>("/auth/sign-up/email", { method: "POST", body: b, raw: true });
/** Starts Google OAuth: returns the Google consent URL; the callback is handled by Better Auth on the API. */
export const startGoogle = (callbackURL: string) => request<{ url?: string; redirect?: boolean }>("/auth/sign-in/social", { method: "POST", body: { provider: "google", callbackURL, errorCallbackURL: "/login?error=oauth", newUserCallbackURL: callbackURL }, raw: true });
