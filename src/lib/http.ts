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
export interface RequestOptions { method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"; body?: unknown; query?: Query; signal?: AbortSignal; timeoutMs?: number; raw?: boolean; noJwt?: boolean; /** internal: this call is already the one retry after a token renewal */ renewed?: boolean }

/**
 * Session-bound JWT (issued by GET /api/auth/token, 15 minutes). The API accepts ONLY this bearer token on business routes (Challenge 2):
 * the HttpOnly Better Auth session cookie is used solely to establish a session, to mint/renew this token (`GET /api/auth/token`) and to end
 * the session - it is never a fallback credential. The token is held in MEMORY ONLY (never localStorage, cookies or URLs). The server revokes
 * it the moment its session ends (logout, suspension, expiry); a 401 therefore means "sign in again" once one renewal attempt has failed.
 */
let jwt: { token: string; exp: number } | null = null;
let jwtInflight: Promise<void> | null = null;
/** Anonymous visitors have no session: remember that briefly instead of asking on every public request. */
let noSessionUntil = 0;
/** What the last session probe found. "anonymous" is a normal answer (HTTP 200, no console error); "unreachable" means the API could not be asked. */
export type SessionProbe = "unknown" | "session" | "anonymous" | "unreachable";
let probe: SessionProbe = "unknown";
export const sessionProbe = (): SessionProbe => probe;
const JWT_SHAPE = /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/;
export const clearJwt = () => { jwt = null; };
/** Call after a successful sign-in / sign-up so the next request asks the server for a token instead of trusting the "anonymous" memory. */
export const sessionEstablished = () => { noSessionUntil = 0; };
const jwtExpiry = (t: string) => {
  try { return Number(JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp) * 1000; } catch { return NaN; }
};
/** Fetches (or renews) the in-memory JWT using the session cookie. Resolves true when a usable token is held. Browser only. */
export async function ensureJwt(force = false): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (!force && jwt && jwt.exp - 60_000 > Date.now()) return true;
  if (!force && !jwt && noSessionUntil > Date.now()) return false;
  if (force) jwt = null;
  jwtInflight ??= (async () => {
    try {
      const init: RequestInit = { cache: "no-store", credentials: API_BASE_URL ? "include" : "same-origin", headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10_000) };
      // 1) Is there a session? get-session answers 200 with a null body for anonymous visitors (no 401 noise in the console).
      const sres = await fetch(apiUrl("/auth/get-session"), init);
      const sj = sres.ok ? ((await sres.json().catch(() => null)) as { session?: unknown } | null) : null;
      if (!sres.ok) { jwt = null; probe = "unreachable"; return; }
      if (!sj?.session) { jwt = null; probe = "anonymous"; noSessionUntil = Date.now() + 15_000; return; }
      // 2) A session exists: the cookie mints the bearer token that every business route requires.
      const res = await fetch(apiUrl("/auth/token"), init);
      const j = res.ok ? ((await res.json().catch(() => null)) as { token?: string } | null) : null;
      const t = j?.token;
      if (!t || !JWT_SHAPE.test(t)) { jwt = null; probe = res.status === 401 ? "anonymous" : "unreachable"; if (res.status === 401) noSessionUntil = Date.now() + 15_000; return; }
      const exp = jwtExpiry(t);
      jwt = { token: t, exp: Number.isFinite(exp) ? exp : Date.now() + 10 * 60_000 };
      probe = "session";
    } catch { jwt = null; probe = "unreachable"; } finally { jwtInflight = null; }
  })();
  await jwtInflight;
  return !!jwt;
}
/** Authorization header for callers that use fetch directly (e.g. binary downloads); renews the token first. Empty when there is no session. */
export async function authHeader(): Promise<Record<string, string>> {
  return (await ensureJwt()) && jwt ? { Authorization: `Bearer ${jwt.token}` } : {};
}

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
    // Browser: attach the session's JWT to everything except the Better Auth endpoints themselves (those use the cookie by design).
    const useJwt = typeof window !== "undefined" && !o.noJwt && !path.startsWith("/auth/");
    const bearer = useJwt && (await ensureJwt()) && jwt ? jwt.token : null;
    const timeout = AbortSignal.timeout(o.timeoutMs ?? 20_000);
    const signal = o.signal ? AbortSignal.any([o.signal, timeout]) : timeout;
    try {
      const res = await fetch(apiUrl(path, o.query), {
        method, signal, cache: "no-store", credentials: API_BASE_URL ? "include" : "same-origin",
        headers: { Accept: "application/json", ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}), ...(o.body !== undefined && !(o.body instanceof Blob) ? { "Content-Type": "application/json" } : {}) },
        body: o.body === undefined ? undefined : o.body instanceof Blob ? o.body : JSON.stringify(o.body),
      });
      const json = (await res.json().catch(() => null)) as { success?: boolean; data?: T; error?: { code?: string; message?: string; details?: unknown }; message?: string; code?: string } | null;
      if (res.ok && typeof window !== "undefined" && path.startsWith("/auth/") && method === "POST") {
        if (path.includes("sign-out")) { clearJwt(); noSessionUntil = Date.now() + 15_000; } else sessionEstablished();
      }
      if (res.ok && json && json.success !== false) return (o.raw ? json : json.data) as T;
      if (res.ok && o.raw) return (json ?? {}) as T;
      // Better Auth (/api/auth/*) answers with { code, message } instead of the KrishiHaat envelope.
      const code = json?.error?.code ?? json?.code ?? (res.status === 401 ? "UNAUTHENTICATED" : "HTTP_ERROR");
      const err = new ApiError(res.status, code, json?.error?.message ?? json?.message ?? (res.status >= 500 ? "The server is unavailable right now. Please try again shortly." : `Request failed (${res.status}).`), json?.error?.details);
      // A rejected JWT is renewed once through the session cookie (it may simply have expired); if the session itself is gone the 401 stands.
      // Nothing was processed on a 401, so retrying (even a mutation) once with the renewed token is safe.
      if (res.status === 401 && bearer && !o.renewed) {
        clearJwt();
        if (await ensureJwt(true)) return request<T>(path, { ...o, renewed: true });
      }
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
