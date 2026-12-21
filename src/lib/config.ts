const raw = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").trim();

/**
 * OPTIONAL absolute API origin for direct (cross-origin) mode. Leave EMPTY (recommended) to use the same-origin /api proxy,
 * which makes the Better Auth cookie first-party. No secret is ever read from a NEXT_PUBLIC_ variable.
 */
export const API_BASE_URL = raw.replace(/\/+$/, "");
export const APP_VERSION = "0.4.0";
