import { Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { publicLinks } from "@/lib/nav";

const categories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];

/** Brand marks are decorative placeholders: no real company profiles exist yet, so they are not links. */
const Social = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <span role="img" aria-label={`${label} (profile not published yet)`} title={`${label} – coming soon`} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-ivory/85">
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>{children}</svg>
  </span>
);

/** Optional public contact address (a public value by nature). Unset = no contact block is invented. */
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

export function Footer() {
  return (
    <footer className="mt-24 bg-forest-deep text-ivory/90">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/75">Rooted in trust. Grown for you. KrishiHaat connects verified farmer groups with buyers who want seasonal harvests, pre-ordered by the kilo.</p>
          <div className="mt-5 flex gap-2.5">
            <Social label="X"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117Z" /></Social>
            <Social label="Facebook"><path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.95.4-1.7 1.8-1.7H17V3.8c-.3 0-1.3-.1-2.4-.1-2.5 0-4.1 1.5-4.1 4.2v2.6H7.7v3.3h2.8V22Z" /></Social>
            <Social label="YouTube"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200C2 8.800 2 12 2 12s0 3.200.4 4.800a2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800C22 15.200 22 12 22 12s0-3.200-.4-4.800ZM10 15V9l5.200 3Z" /></Social>
          </div>
        </div>
        <nav aria-label="Footer quick links">
          <h2 className="text-eyebrow text-[#E2B27A]">Quick links</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {publicLinks.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-white hover:underline">{l.label}</Link></li>)}
            <li><Link href="/register" className="hover:text-white hover:underline">Sell your harvest</Link></li>
            <li><Link href="/status" className="hover:text-white hover:underline">System status</Link></li>
          </ul>
        </nav>
        <nav aria-label="Crop categories">
          <h2 className="text-eyebrow text-[#E2B27A]">Crop categories</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => <li key={c}><Link href={`/batches?category=${encodeURIComponent(c)}`} className="hover:text-white hover:underline">{c}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2 className="text-eyebrow text-[#E2B27A]">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {CONTACT_EMAIL ? <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-white hover:underline">{CONTACT_EMAIL}</a></li> : <li className="text-ivory/75">Contact details have not been published yet. Questions can be asked through the Harvest Assistant.</li>}
            <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-start justify-between gap-2 py-5 text-xs text-ivory/65 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} KrishiHaat. Academic project – Programming Hero Assignment 10.</p>
          <p>Harvest photography from Wikimedia Commons – <Link href="/credits" className="underline hover:text-white">image credits</Link>.</p>
        </div>
      </div>
    </footer>
  );
}
