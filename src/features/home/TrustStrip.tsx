"use client";

import { CalendarCheck, Handshake, Lock, ReceiptText, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/shared/Motion";
import { useT, useTl } from "@/providers/PrefsProvider";

const items = [
  { icon: ShieldCheck, title: "Verified farmer groups", text: "Operators are reviewed by an admin before they can list a harvest." },
  { icon: ReceiptText, title: "Transparent pricing", text: "Price per kg and delivery charge are shown before you order." },
  { icon: Lock, title: "Secure pre-orders", text: "Payment is handled through a hosted gateway, never on our pages." },
  { icon: CalendarCheck, title: "Seasonal produce", text: "Harvests are planned by date, so you buy what is actually in season." },
  { icon: Handshake, title: "Direct from the farm", text: "Fewer middle steps between the field and your kitchen." },
];

export function TrustStrip() {
  const t = useT();
  const tl = useTl();
  return (
    <section aria-labelledby="trust-h" className="border-y border-line bg-surface">
      <div className="container-page py-10">
        <h2 id="trust-h" className="sr-only">{t("Why buyers trust KrishiHaat")}</h2>
        <Reveal>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
            {items.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3.5 lg:flex-col lg:gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest"><Icon className="h-5 w-5" aria-hidden /></span>
                <div><p className="font-bold text-forest-deep">{tl(title)}</p><p className="text-meta mt-1 leading-relaxed text-muted">{tl(text)}</p></div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
