import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import { SessionProvider } from "@/providers/SessionProvider";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://krishihaat-a10.vercel.app";
// Preview/branch deployments are never indexed; only the production deployment is.
const indexable = process.env.VERCEL_ENV === "production" || !process.env.VERCEL_ENV;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "KrishiHaat – Farm-to-home harvest pre-orders", template: "%s | KrishiHaat" },
  description: "Pre-order fresh, seasonal harvests directly from verified farmer groups across Bangladesh.",
  openGraph: { title: "KrishiHaat", description: "Rooted in trust. Grown for you.", siteName: "KrishiHaat", type: "website", images: ["/images/hero-paddy.webp"] },
  alternates: { canonical: "/" },
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#234C3D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${playfair.variable}`}>
      <body className="min-h-dvh">
        <SessionProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
          {children}
          <Toaster position="top-center" richColors closeButton toastOptions={{ classNames: { toast: "font-sans" } }} />
        </SessionProvider>
      </body>
    </html>
  );
}
