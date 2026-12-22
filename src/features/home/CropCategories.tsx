"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/shared/Motion";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { cn } from "@/lib/cn";
import { useT, useTl } from "@/providers/PrefsProvider";

const cats = [
  { name: "Fruit", img: "crop-mango", blurb: "Mangoes, litchi, pineapple", span: "col-span-2 row-span-2" },
  { name: "Vegetable", img: "market-vegetables", blurb: "Field-fresh and cold-stored", span: "col-span-2 lg:col-span-2" },
  { name: "Rice & Grain", img: "crop-rice", blurb: "Aromatic new crop", span: "" },
  { name: "Fish", img: "crop-hilsa", blurb: "River catch, iced", span: "" },
  { name: "Honey & Dairy", img: "crop-honey", blurb: "Wild-flower honey", span: "col-span-1 lg:col-span-2" },
  { name: "Spice", img: "crop-turmeric", blurb: "Turmeric, mustard", span: "col-span-1 lg:col-span-2" },
];

export function CropCategories() {
  const t = useT();
  const tl = useTl();
  return (
    <section aria-labelledby="cats-h" className="container-page pt-24">
      <Reveal><SectionHeading eyebrow={t("Crops in season")} title={t("Shop by what is growing")} description={t("Six families of produce, each linked to the harvests open right now.")} /></Reveal>
      <h2 id="cats-h" className="sr-only">{t("Crop categories")}</h2>
      <div className="mt-10 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] sm:gap-4 lg:grid-cols-4 lg:auto-rows-[200px]">
        {cats.map((c, i) => (
          <Reveal key={c.name} delay={i * 0.05} className={cn("min-h-0", c.span)}>
            <Link href={`/batches?category=${encodeURIComponent(c.name)}`} className="group relative block h-full overflow-hidden rounded-2xl bg-sage-soft">
              <Image src={`/images/${c.img}.webp`} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/80 via-brand-deep/10 to-transparent" aria-hidden />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                <div><p className="text-card-title">{tl(c.name)}</p><p className="text-meta text-white/80">{tl(c.blurb)}</p></div>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface/20 backdrop-blur transition-colors group-hover:bg-amber group-hover:text-forest-deep"><ArrowUpRight className="h-4 w-4" aria-hidden /></span>
              </div>
              <span className="sr-only">{t("Browse {name} harvests", { name: tl(c.name) })}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
