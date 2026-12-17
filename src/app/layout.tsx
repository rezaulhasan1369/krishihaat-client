import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import { PREVIEW_ENABLED } from "@/lib/preview";
import { PreviewProvider } from "@/providers/PreviewProvider";
import { PreviewBar } from "@/components/shared/PreviewBar";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://krishihaat-a10.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "KrishiHaat – Farm-to-home harvest pre-orders", template: "%s | KrishiHaat" },
  description: "Pre-order fresh, seasonal harvests directly from verified farmer groups across Bangladesh.",
  openGraph: { title: "KrishiHaat", description: "Rooted in trust. Grown for you.", siteName: "KrishiHaat", type: "website", images: ["/images/hero-paddy.webp"] },
  alternates: { canonical: "/" },
  // Preview deployments must never be indexed.
  robots: PREVIEW_ENABLED ? { index: false, follow: false } : { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#234C3D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${playfair.variable}`}>
      <body className="min-h-dvh">
        <PreviewProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
          <PreviewBar />
          {children}
          <Toaster position="top-center" richColors closeButton toastOptions={{ classNames: { toast: "font-sans" } }} />
        </PreviewProvider>
      </body>
    </html>
  );
}
