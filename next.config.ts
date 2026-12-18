import type { NextConfig } from "next";

/**
 * API_ORIGIN is a SERVER-ONLY variable (not NEXT_PUBLIC_): the origin of the KrishiHaat API that /api/* is proxied to.
 * Proxying keeps the Better Auth session cookie first-party (no third-party-cookie dependency) and keeps the API origin out of the bundle.
 * Leave NEXT_PUBLIC_API_BASE_URL empty to use this proxy.
 */
const API_ORIGIN = (process.env.API_ORIGIN ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:5000")).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactCompiler: true,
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
