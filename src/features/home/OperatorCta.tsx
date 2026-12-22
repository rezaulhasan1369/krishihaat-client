"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { Reveal } from "@/components/shared/Motion";
import { LinkButton } from "@/components/ui/Button";
import { useT } from "@/providers/PrefsProvider";

export function OperatorCta() {
  const t = useT();
  return (
    <section aria-labelledby="op-h" className="container-page pt-24">
      <div className="relative overflow-hidden rounded-[2rem]">
        <Image src="/images/landscape-morning.webp" alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-deep/95 via-brand-deep/80 to-brand-deep/40" aria-hidden />
        <Reveal className="relative max-w-2xl p-8 text-ivory sm:p-12 lg:p-16">
          <p className="text-eyebrow text-[#E2B27A]">{t("For farmer groups")}</p>
          <h2 id="op-h" className="text-h1 mt-3">{t("Grow your harvest. Reach buyers directly.")}</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-ivory/85">{t("Register as an operator, get verified by an admin, then list planned harvests with your own price and quantity. Buyers reserve by the kilo before you harvest.")}</p>
          <LinkButton href="/register?type=operator" variant="amber" size="lg" className="mt-8" icon={<ArrowRight className="order-last h-5 w-5" aria-hidden />}>{t("Register as an Operator")}</LinkButton>
        </Reveal>
      </div>
    </section>
  );
}
