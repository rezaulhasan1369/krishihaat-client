import { API_BASE_URL } from "./config";

/**
 * The single HTTP boundary to the KrishiHaat API.
 *  - Default mode is SAME-ORIGIN: the browser calls /api/* on the site itself and Next.js proxies it to the API (see next.config.ts),
 *    so the Better Auth session cookie is a first-party cookie and works in every browser, with no third-party-cookie dependency.
 *  - Every response is parsed against the documented envelope { success, data } | { success:false, error:{code,message,details} }.
 *  - Private responses are never cached by the browser or Next.js (cache: "no-store").
 *  - Only idempotent GET requests are retried (once) on network failure or 502/503/504. Mutations are never auto-retried.
 *  - No silent fallback data: failures surface as ApiError to the caller.
 */
export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string, readonly details?: unknown) {
    super(message);
    this.name = "ApiError";
  }
  /** Field-level validation messages when the API supplied them. */
  get fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    if (Array.isArray(this.details)) for (const d of this.details as { path?: string; message?: string }[]) if (d?.path && d.message && !out[d.path]) out[d.path] = d.message;
    return out;
  }
}

export const SESSION_EXPIRED_EVENT = "kh:session-expired";
type Query = Record<string, string | number | boolean | undefined | null>;
export interface RequestOptions { method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"; body?: unknown; query?: Query; signal?: AbortSignal; timeoutMs?: number; raw?: boolean }

const qs = (q?: Query) => {
  if (!q) return "";
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};
const sleep = (ms: number, signal?: AbortSignal) => new Promise<void>((res, rej) => {
  const t = setTimeout(res, ms);
  signal?.addEventListener("abort", () => { clearTimeout(t); rej(signal.reason); }, { once: true });
});

/** Server components call the API origin directly (SERVER-ONLY env); browsers use the same-origin /api proxy. */
const serverOrigin = () => (process.env.API_ORIGIN ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:5000")).replace(/\/+$/, "");
export const apiUrl = (path: string, query?: Query) => {
  const base = typeof window === "undefined" ? serverOrigin() : API_BASE_URL;
  if (typeof window === "undefined" && !base) throw new ApiError(0, "NOT_CONFIGURED", "The API origin is not configured for this deployment.");
  return `${base}/api${path}${qs(query)}`;
};

export async function request<T = unknown>(path: string, o: RequestOptions = {}): Promise<T> {
  const method = o.method ?? "GET";
  const attempts = method === "GET" ? 2 : 1;
  let last: ApiError | null = null;
  for (let i = 0; i < attempts; i++) {
    const timeout = AbortSignal.timeout(o.timeoutMs ?? 20_000);
    const signal = o.signal ? AbortSignal.any([o.signal, timeout]) : timeout;
    try {
      const res = await fetch(apiUrl(path, o.query), {
        method, signal, cache: "no-store", credentials: API_BASE_URL ? "include" : "same-origin",
        headers: { Accept: "application/json", ...(o.body !== undefined && !(o.body instanceof Blob) ? { "Content-Type": "application/json" } : {}) },
        body: o.body === undefined ? undefined : o.body instanceof Blob ? o.body : JSON.stringify(o.body),
      });
      const json = (await res.json().catch(() => null)) as { success?: boolean; data?: T; error?: { code?: string; message?: string; details?: unknown }; message?: string; code?: string } | null;
      if (res.ok && json && json.success !== false) return (o.raw ? json : json.data) as T;
      if (res.ok && o.raw) return (json ?? {}) as T;
      // Better Auth (/api/auth/*) answers with { code, message } instead of the KrishiHaat envelope.
      const code = json?.error?.code ?? json?.code ?? (res.status === 401 ? "UNAUTHENTICATED" : "HTTP_ERROR");
      const err = new ApiError(res.status, code, json?.error?.message ?? json?.message ?? (res.status >= 500 ? "The server is unavailable right now. Please try again shortly." : `Request failed (${res.status}).`), json?.error?.details);
      if (res.status === 401 && typeof window !== "undefined" && path !== "/users/me") window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      if ([502, 503, 504].includes(res.status) && i + 1 < attempts) { last = err; await sleep(600, o.signal); continue; }
      throw err;
    } catch (e) {
      if (e instanceof ApiError) throw e;
      if (o.signal?.aborted) throw e; // the caller cancelled: not an error to display
      const timedOut = timeout.aborted;
      last = new ApiError(0, timedOut ? "TIMEOUT" : "NETWORK", timedOut ? "The request took too long. Please try again." : "Can't reach the server. Check your connection and try again.");
      if (i + 1 < attempts) { await sleep(600, o.signal); continue; }
      throw last;
    }
  }
  throw last ?? new ApiError(0, "NETWORK", "Request failed.");
}

export const isAbort = (e: unknown) => (e instanceof DOMException && e.name === "AbortError") || (e instanceof Error && e.name === "AbortError");
