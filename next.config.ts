import type { NextConfig } from "next";

/**
 * API_ORIGIN is a SERVER-ONLY variable (not NEXT_PUBLIC_): the origin of the KrishiHaat API that /api/* is proxied to.
 * Proxying keeps the Better Auth session cookie first-party (no third-party-cookie dependency) and keeps the API origin out of the bundle.
 * Leave NEXT_PUBLIC_API_BASE_URL empty to use this proxy.
 */
const API_ORIGIN = (process.env.API_ORIGIN ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:5000")).replace(/\/+$/, "");

/**
 * Production architecture = SAME-ORIGIN PROXY: the browser only ever calls /api/* on this site and Next.js forwards it to API_ORIGIN
 * (first-party Better Auth cookie, no CORS, API origin kept out of the bundle).
 * A leftover NEXT_PUBLIC_API_BASE_URL (the older direct cross-origin mode) would silently bypass that proxy, because NEXT_PUBLIC_ values are
 * inlined into the browser bundle at build time. So on Vercel it is IGNORED (forced empty) unless ALLOW_CROSS_ORIGIN_API=1 is set on purpose,
 * and a Vercel build without API_ORIGIN fails loudly instead of shipping a site whose /api calls go nowhere.
 * Local development is untouched (.env.local may still use direct mode).
 */
const ON_VERCEL = !!process.env.VERCEL;
const ALLOW_CROSS_ORIGIN = process.env.ALLOW_CROSS_ORIGIN_API === "1";
const STALE_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").trim();
if (ON_VERCEL && !API_ORIGIN) throw new Error("API_ORIGIN is not set for this Vercel environment. Set it to the KrishiHaat API origin (https://…) so /api/* can be proxied.");
if (ON_VERCEL && STALE_BASE && !ALLOW_CROSS_ORIGIN) console.warn("[krishihaat] NEXT_PUBLIC_API_BASE_URL is set on Vercel but is IGNORED: the same-origin /api proxy (API_ORIGIN) is the supported architecture. Remove the variable.");

const nextConfig: NextConfig = {
  reactCompiler: true,
  env: ON_VERCEL && !ALLOW_CROSS_ORIGIN ? { NEXT_PUBLIC_API_BASE_URL: "" } : {},
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Operator/admin uploads are hosted on ImgBB (i.ibb.co). Nothing else is allowed.
    remotePatterns: [
      { protocol: "https", hostname: "i.ibb.co" }, { protocol: "https", hostname: "*.ibb.co" },
      // Local browser testing against the mock image host only (scripts/dev-mocks.ts); never set on Vercel.
      ...(process.env.MOCK_IMAGE_HOST === "1" && !process.env.VERCEL ? [{ protocol: "http" as const, hostname: "127.0.0.1", port: "5103" }] : []),
    ],
    ...(process.env.MOCK_IMAGE_HOST === "1" && !process.env.VERCEL ? { dangerouslyAllowLocalIP: true } : {}),
  },
  async rewrites() {
    return API_ORIGIN ? [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }] : [];
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
};

export default nextConfig;
