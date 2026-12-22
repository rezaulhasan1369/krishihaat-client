"use client";

import { PackageCheck, Scale, Search, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/shared/Motion";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { useT, useTl } from "@/providers/PrefsProvider";

const steps = [
  { icon: Search, title: "Choose a Harvest", text: "Browse open batches by crop, district and harvest date." },
  { icon: Scale, title: "Pre-order in kg", text: "Pick the quantity you need. The total, including delivery, is shown upfront." },
  { icon: ShieldCheck, title: "Pay Securely", text: "Complete payment on the hosted gateway to confirm your reservation." },
  { icon: PackageCheck, title: "Get It Delivered After Harvest", text: "The farmer harvests on the planned date and dispatches your order." },
];

export function HowItWorks() {
  const t = useT();
  const tl = useTl();
  return (
    <section aria-labelledby="how-h" className="mt-24 bg-sage-soft/60 py-20">
      <div className="container-page">
        <Reveal><SectionHeading eyebrow={t("How it works")} title={t("Four simple steps from field to kitchen")} align="center" /></Reveal>
        <h2 id="how-h" className="sr-only">{t("How KrishiHaat works")}</h2>
        <div className="relative mt-14">
        <div className="absolute left-[12%] right-[12%] top-8 hidden h-px border-t-2 border-dashed border-sage/50 lg:block" aria-hidden />
        <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative">
              <Reveal delay={i * 0.08} className="flex gap-5 lg:flex-col lg:items-center lg:text-center">
                <span className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full border border-line bg-surface text-forest shadow-card">
                  <Icon className="h-7 w-7" aria-hidden />
                  <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-amber text-xs font-extrabold text-forest-deep" aria-hidden>{i + 1}</span>
                </span>
                <div><h3 className="text-card-title text-forest-deep"><span className="sr-only">{t("Step {n}:", { n: i + 1 })} </span>{tl(title)}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{tl(text)}</p></div>
              </Reveal>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}
