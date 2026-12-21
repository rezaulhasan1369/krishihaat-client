"use client";

import { BadgeCheck, CalendarClock, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { LinkButton } from "@/components/ui/Button";

const upBase = (delay: number, reduce = false) => ({ initial: reduce ? false : { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const } });

export function Hero({ nextHarvest }: { nextHarvest?: { title: string; when: string } }) {
  const reduce = useReducedMotion() ?? false;
  const up = (d: number) => upBase(d, reduce);
  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid items-center gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-24 lg:pt-20">
        <div>
          <motion.p {...up(0)} className="text-eyebrow inline-flex items-center gap-2 rounded-full bg-sage-soft px-3.5 py-1.5 text-forest"><span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden />Harvest pre-orders · Bangladesh</motion.p>
          <motion.h1 {...up(0.08)} className="text-display mt-5 text-forest-deep">From the fields. <em className="font-medium text-amber-deep not-italic">To your family.</em></motion.h1>
          <motion.p {...up(0.16)} className="mt-6 max-w-xl text-lg leading-relaxed text-muted">Pre-order fresh, seasonal harvests directly from verified farmers across Bangladesh. Know where your food comes from and enjoy it at the right time.</motion.p>
          <motion.div {...up(0.24)} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/batches" size="lg" icon={<ArrowRight className="order-last h-5 w-5" aria-hidden />}>Browse Harvests</LinkButton>
            <LinkButton href="/register?type=operator" variant="secondary" size="lg">Sell Your Harvest</LinkButton>
          </motion.div>
          <motion.ul {...up(0.32)} className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-forest">
            <li className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-sage" aria-hidden />Verified farmer groups</li>
            <li className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-sage" aria-hidden />Direct from the farm</li>
            <li className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-sage" aria-hidden />Harvested to order</li>
          </motion.ul>
        </div>
        <motion.div initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-sage-soft shadow-card sm:aspect-[4/3.4] lg:aspect-[4/4.4]">
            <Image src="/images/hero-paddy.webp" alt="Green paddy field under a clear sky in the Bangladeshi countryside" fill priority fetchPriority="high" sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/35 via-transparent to-transparent" aria-hidden />
          </div>
          <motion.div initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6 }} className="absolute -bottom-5 left-3 right-3 flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-card sm:left-auto sm:right-6 sm:max-w-xs">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-soft text-amber-ink"><CalendarClock className="h-5 w-5" aria-hidden /></span>
            <div className="min-w-0 text-sm"><p className="text-eyebrow text-amber-ink !text-[0.65rem]">Next harvest</p><p className="truncate font-bold text-forest-deep">{nextHarvest?.title ?? "Seasonal harvests open soon"}</p>{nextHarvest && <p className="text-meta text-muted">{nextHarvest.when}</p>}</div>
          </motion.div>
          <div className="absolute -left-4 top-8 hidden w-36 overflow-hidden rounded-2xl border-4 border-ivory shadow-card lg:block">
            <Image src="/images/crop-mango.webp" alt="Himsagar mangoes in a basket" width={288} height={216} className="aspect-[4/3] object-cover" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
