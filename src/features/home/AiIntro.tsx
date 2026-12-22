"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/shared/Motion";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { useT } from "@/providers/PrefsProvider";

export function AiIntro() {
  const t = useT();
  return (
    <section aria-labelledby="ai-h" className="container-page pt-24">
      <div className="grid items-center gap-10 overflow-hidden rounded-[2rem] bg-brand-deep p-6 text-ivory sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:p-14">
        <Reveal>
          <p className="text-eyebrow flex items-center gap-2 text-[#E2B27A]"><Sparkles className="h-4 w-4" aria-hidden />{t("Harvest Assistant")}</p>
          <h2 id="ai-h" className="text-h2 mt-3">{t("Ask about crops, quantities and what is arriving soon.")}</h2>
          <p className="mt-4 max-w-lg leading-relaxed text-ivory/80">{t("Describe what you need — “10 kg of fresh fruit from Rajshahi” — and the Harvest Assistant, powered by Google Gemini, answers using the harvests that are actually open on KrishiHaat and links you to their batch pages. It never invents prices or quantities.")}</p>
          <LinkButton href="/ai-assistant" variant="amber" size="lg" className="mt-7" icon={<ArrowRight className="order-last h-5 w-5" aria-hidden />}>{t("Ask the Assistant")}</LinkButton>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="rounded-2xl bg-canvas p-5 text-ink shadow-xl" aria-label={t("Illustrative example conversation")}>
            <div className="mb-4 flex items-center justify-between"><p className="text-sm font-bold text-forest-deep">{t("Example conversation")}</p><Badge tone="amber">{t("Illustration")}</Badge></div>
            <div className="space-y-3 text-sm">
              <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-3 text-white">{t("Which harvests are arriving soon?")}</p>
              <p className="max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-3">{t("You get a short answer plus matching batch cards pulled from the open harvests listed on the marketplace.")}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
