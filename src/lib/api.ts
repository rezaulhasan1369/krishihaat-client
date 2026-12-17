import { API_BASE_URL } from "./config";

export type ProbeState = "loading" | "operational" | "unavailable" | "error";

export interface ProbeResult {
  state: ProbeState;
  detail: string;
  httpStatus?: number;
}

/** Real browser-side request; result reflects the actual HTTP response. */
export async function probe(path: string, signal?: AbortSignal): Promise<ProbeResult> {
  if (!API_BASE_URL) return { state: "error", detail: "NEXT_PUBLIC_API_BASE_URL is not configured" };
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { signal, cache: "no-store" });
    if (res.ok) return { state: "operational", detail: `HTTP ${res.status}`, httpStatus: res.status };
    if (res.status === 503) return { state: "unavailable", detail: "HTTP 503 (service unavailable)", httpStatus: 503 };
    return { state: "error", detail: `HTTP ${res.status}`, httpStatus: res.status };
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    return { state: "error", detail: "Network or CORS error" };
  }
}
