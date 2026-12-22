"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { contact, socials, xIsPlaceholder, type SocialKey } from "@/lib/contact";
import { publicLinks } from "@/lib/nav";
import { useT, useTl } from "@/providers/PrefsProvider";

const categories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];

/** Brand glyphs (single-path, currentColor). "X" is the current X logo, not the retired bird. */
const GLYPH: Record<SocialKey, string> = {
  x: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117Z",
  facebook: "M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.95.4-1.7 1.8-1.7H17V3.8c-.3 0-1.3-.1-2.4-.1-2.5 0-4.1 1.5-4.1 4.2v2.6H7.7v3.3h2.8V22Z",
  youtube: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200C2 8.800 2 12 2 12s0 3.200.4 4.800a2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800C22 15.200 22 12 22 12s0-3.200-.4-4.800ZM10 15V9l5.200 3Z",
  linkedin: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3Zm6.5 0h3.83v1.57h.06c.53-1 1.84-2.07 3.78-2.07 4.04 0 4.78 2.66 4.78 6.12v5.88h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75v5.29h-4Z",
  instagram: "M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.25-2.9a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Z",
  github: "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.8c.85 0 1.71.11 2.51.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z",
};

/** A real outbound link to a profile the owner configured (see lib/contact.ts). Nothing is rendered for an unconfigured network. */
function Social({ id, label, href }: { id: SocialKey; label: string; href: string }) {
  const t = useT();
  return (
  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={t("KrishiHaat on {name} (opens in a new tab)", { name: label })} title={label} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-ivory/85 transition-colors hover:border-white/60 hover:bg-surface/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden><path d={GLYPH[id]} /></svg>
  </a>
  );
}

/** The X mark for an academic demo without an X account: visible (spec), clearly not a link, announced honestly to assistive technology. */
function XPlaceholder() {
  const t = useT();
  return (
  <span role="img" aria-label={t("X: demo placeholder, this academic project has no X account")} title={t("X — demo placeholder (no account)")} className="grid h-10 w-10 cursor-not-allowed place-items-center rounded-full border border-dashed border-white/30 text-ivory/60">
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden><path d={GLYPH.x} /></svg>
  </span>
  );
}

export function Footer() {
  const t = useT();
  const tl = useTl();
  return (
    <footer className="mt-24 bg-brand-deep text-ivory/90">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/75">{t("Rooted in trust. Grown for you. KrishiHaat connects verified farmer groups with buyers who want seasonal harvests, pre-ordered by the kilo.")}</p>
          <ul className="mt-5 flex flex-wrap gap-2.5" aria-label={t("Social links")}>
            {xIsPlaceholder && <li><XPlaceholder /></li>}
            {socials.map((x) => <li key={x.href}><Social id={x.key} label={x.label} href={x.href} /></li>)}
          </ul>
        </div>
        <nav aria-label={t("Footer quick links")}>
          <h2 className="text-eyebrow text-[#E2B27A]">{t("Quick links")}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {publicLinks.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-white hover:underline">{t(l.label)}</Link></li>)}
            <li><Link href="/register" className="hover:text-white hover:underline">{t("Sell your harvest")}</Link></li>
            <li><Link href="/status" className="hover:text-white hover:underline">{t("System status")}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t("Crop categories")}>
          <h2 className="text-eyebrow text-[#E2B27A]">{t("Crop categories")}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => <li key={c}><Link href={`/batches?category=${encodeURIComponent(c)}`} className="hover:text-white hover:underline">{tl(c)}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2 className="text-eyebrow text-[#E2B27A]">{t("Contact")}</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><a href={`mailto:${contact.email}`} className="break-all hover:text-white hover:underline">{contact.email}</a></li>
            <li className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{contact.phoneHref ? <a href={contact.phoneHref} className="hover:text-white hover:underline">{contact.phone}</a> : <span>{t("+880 1XXX-XXXXXX (masked demo number)")}</span>}</li>
            <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><address className="not-italic">{contact.illustrative ? t("Bangladesh — illustrative project location") : contact.address}</address></li>
            {contact.illustrative && <li className="text-xs leading-relaxed text-ivory/65">{t("Illustrative project details for this academic demo (masked phone, example e-mail and address, placeholder X mark) — not a real business contact or support line.")}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-start justify-between gap-2 py-5 text-xs text-ivory/65 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} KrishiHaat. {t("Academic project – Programming Hero Assignment 10.")}</p>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1" aria-label={t("Legal and credits")}>
            <li><Link href="/privacy" className="underline hover:text-white">{t("Privacy Policy")}</Link></li>
            <li><Link href="/terms" className="underline hover:text-white">{t("Terms of Use")}</Link></li>
            <li>{t("Photography from Wikimedia Commons –")} <Link href="/credits" className="underline hover:text-white">{t("image credits")}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
