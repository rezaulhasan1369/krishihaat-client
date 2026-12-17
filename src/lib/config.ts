const raw = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").trim();

/** Backend base URL without trailing slash. Empty string means "not configured". */
export const API_BASE_URL = raw.replace(/\/+$/, "");

export const APP_VERSION = "0.1.0";

