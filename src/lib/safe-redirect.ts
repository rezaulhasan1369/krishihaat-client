/**
 * Open-redirect guard for ?next=… . Only same-site, path-only destinations inside the application are allowed:
 * must start with a single "/", no scheme, no protocol-relative "//", no backslashes or control characters,
 * and must resolve (when parsed against a dummy origin) to that same origin and an allow-listed area.
 */
const ALLOWED = ["/dashboard", "/batches", "/payment", "/ai-assistant", "/about", "/"];
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || next.length > 300) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || /[\u0000-\u001f\u007f\\]/.test(next) || /^\/+[a-z][a-z0-9+.-]*:/i.test(next)) return fallback;
  try {
    const u = new URL(next, "https://app.invalid");
    if (u.origin !== "https://app.invalid") return fallback;
    const ok = ALLOWED.some((p) => (p === "/" ? u.pathname === "/" : u.pathname === p || u.pathname.startsWith(`${p}/`)));
    return ok ? `${u.pathname}${u.search}` : fallback;
  } catch { return fallback; }
}
