import { ArrowRight, ClipboardCheck, ShieldCheck, Sprout, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { Reveal } from "@/components/shared/Motion";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = { title: "About", description: "KrishiHaat is a harvest pre-order platform that connects verified farmer groups with buyers across Bangladesh.", alternates: { canonical: "/about" } };

const roles = [
  { icon: Users, title: "Buyers", text: "Browse open batches, reserve kilos before the harvest, pay through the hosted gateway and track every order." },
  { icon: Sprout, title: "Operators", text: "Farmer groups publish planned harvests with their own price and quantity, then dispatch and deliver against confirmed orders." },
  { icon: ShieldCheck, title: "Admins", text: "The platform team verifies operators, curates the crop catalogue and oversees batches and transactions." },
];

export default function AboutPage() {
  return (
    <div>
      <section className="container-page grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <Reveal>
          <p className="text-eyebrow text-amber-ink">About KrishiHaat</p>
          <h1 className="text-display mt-3 text-forest-deep">A shorter road from field to family.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">KrishiHaat — “krishi” for agriculture, “haat” for the village market — is a harvest pre-order platform. Farmers plan a harvest, buyers reserve their share by the kilo, and the produce is picked for the people who asked for it.</p>
        </Reveal>
        <Reveal delay={0.1} className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-card">
          <Image src="/images/farmer-harvest.webp" alt="A farmer threshing freshly cut paddy beside a field" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </Reveal>
      </section>

      <section className="bg-white py-16">
        <div className="container-page">
          <Reveal><SectionHeading eyebrow="Who it is for" title="Three roles, one marketplace" /></Reveal>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {roles.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="h-full"><Reveal delay={i * 0.08} className="h-full"><div className="h-full rounded-2xl border border-line bg-ivory p-6"><span className="grid h-12 w-12 place-items-center rounded-xl bg-sage-soft text-forest"><Icon className="h-6 w-6" aria-hidden /></span><h2 className="text-h3 mt-4 text-forest-deep">{title}</h2><p className="mt-2 text-sm leading-relaxed text-muted">{text}</p></div></Reveal></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page grid items-center gap-10 py-16 lg:grid-cols-[1fr_1.1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-card"><Image src="/images/market-vegetables.webp" alt="A vegetable seller weighing produce at a market stall" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" /></div>
        <Reveal>
          <SectionHeading eyebrow="Our approach" title="Planned harvests, honest prices" />
          <ul className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
            <li className="flex gap-3"><ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden /><span><strong className="text-ink">Harvest dates are public.</strong> Every batch shows when it will be harvested and how much is still available.</span></li>
            <li className="flex gap-3"><ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden /><span><strong className="text-ink">Operators are reviewed.</strong> Only admin-verified farmer groups can publish batches.</span></li>
            <li className="flex gap-3"><ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden /><span><strong className="text-ink">Prices are explicit.</strong> You see the price per kg and the delivery charge before you pay.</span></li>
          </ul>
          <p className="mt-6 rounded-xl border border-amber/40 bg-amber-soft px-4 py-3 text-sm text-amber-ink">This site is an academic project (Programming Hero Assignment 10). The batches shown are sample data used to demonstrate the interface.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><LinkButton href="/batches" icon={<ArrowRight className="order-last h-4 w-4" aria-hidden />}>Browse Harvests</LinkButton><LinkButton href="/register?type=operator" variant="secondary">Register as an Operator</LinkButton></div>
        </Reveal>
      </section>
    </div>
  );
}
