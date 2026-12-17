import { API_BASE_URL } from "./config";

export type ProbeState = "loading" | "operational" | "unavailable" | "error";

export interface ProbeResult {
  state: ProbeState;
  detail: string;
  httpStatus?: number;
}

const TIMEOUT_MS = 8000;

/** Validates the documented health envelope: { success: true, data: { ... } }. */
type Validator = (body: unknown) => boolean;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
export const validateApiHealth: Validator = (b) => isObj(b) && b.success === true && isObj(b.data) && b.data.status === "ok";
export const validateDbHealth: Validator = (b) => isObj(b) && b.success === true && isObj(b.data) && b.data.database === "connected";

/** Real browser-side request; result reflects the actual HTTP response, with a timeout and shape check. */
export async function probe(path: string, validate: Validator, signal?: AbortSignal): Promise<ProbeResult> {
  if (!API_BASE_URL) return { state: "error", detail: "NEXT_PUBLIC_API_BASE_URL is not configured" };
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { signal: combined, cache: "no-store" });
    if (res.status === 503) return { state: "unavailable", detail: "HTTP 503 (service unavailable)", httpStatus: 503 };
    if (!res.ok) return { state: "error", detail: `HTTP ${res.status}`, httpStatus: res.status };
    const body: unknown = await res.json().catch(() => null);
    if (!validate(body)) return { state: "error", detail: "Unexpected response format", httpStatus: res.status };
    return { state: "operational", detail: `HTTP ${res.status}`, httpStatus: res.status };
  } catch (e) {
    if (signal?.aborted) throw e; // caller cancelled (unmount / refresh)
    if (timeout.aborted) return { state: "error", detail: "Request timed out" };
    return { state: "error", detail: "Network or CORS error" };
  }
}
