import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Manrope, Noto_Sans_Bengali, Noto_Serif_Bengali, Playfair_Display } from "next/font/google";
import { PrefsProvider } from "@/providers/PrefsProvider";
import { SessionProvider } from "@/providers/SessionProvider";
import { asLang, asTheme, LANG_COOKIE, THEME_COOKIE, translate } from "@/lib/i18n/core";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });
// Bengali glyphs (loaded by the browser only when Bangla text is on the page, via unicode-range).
const bengali = Noto_Sans_Bengali({ variable: "--font-bengali", subsets: ["bengali"], display: "swap" });
const bengaliSerif = Noto_Serif_Bengali({ variable: "--font-bengali-serif", subsets: ["bengali"], display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://krishihaat-a10.vercel.app";
// Preview/branch deployments are never indexed; only the production deployment is.
const indexable = process.env.VERCEL_ENV === "production" || !process.env.VERCEL_ENV;

export async function generateMetadata(): Promise<Metadata> {
  const lang = asLang((await cookies()).get(LANG_COOKIE)?.value);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: translate(lang, "KrishiHaat – Farm-to-home harvest pre-orders"), template: "%s | KrishiHaat" },
    description: translate(lang, "Pre-order fresh, seasonal harvests directly from verified farmer groups across Bangladesh."),
    openGraph: { title: "KrishiHaat", description: "Rooted in trust. Grown for you.", siteName: "KrishiHaat", type: "website", images: ["/images/hero-paddy.webp"] },
    alternates: { canonical: "/" },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}
export const viewport: Viewport = { themeColor: "#234C3D", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const lang = asLang(jar.get(LANG_COOKIE)?.value);
  const theme = asTheme(jar.get(THEME_COOKIE)?.value);
  return (
    <html lang={lang} data-theme={theme} className={`${manrope.variable} ${playfair.variable} ${bengali.variable} ${bengaliSerif.variable}`} style={{ colorScheme: theme }}>
      <body className="min-h-dvh">
        <PrefsProvider initialLang={lang} initialTheme={theme}>
          <SessionProvider>{children}</SessionProvider>
        </PrefsProvider>
      </body>
    </html>
  );
}
