import { CalendarRange, Eye, Handshake, Leaf, Route } from "lucide-react";
import Image from "next/image";
import { Reveal } from "@/components/shared/Motion";
import { SectionHeading } from "@/components/shared/SectionHeading";

const points = [
  { icon: Route, title: "Fewer intermediaries", text: "Orders go from buyer to farmer group, with the platform in between only for trust and payment." },
  { icon: Eye, title: "Better transparency", text: "You see the farm, the district, the harvest date and the price per kg before you commit." },
  { icon: CalendarRange, title: "Planned harvesting", text: "Farmers harvest against reserved quantities instead of guessing what will sell." },
  { icon: Handshake, title: "Direct relationships", text: "Every batch names the farmer group behind it." },
  { icon: Leaf, title: "Fresh and seasonal", text: "Produce is picked close to dispatch and sold in its natural season." },
];

export function DirectFromFarmers() {
  return (
    <section aria-labelledby="direct-h" className="container-page pt-24">
      <div className="grid items-stretch overflow-hidden rounded-[2rem] border border-line bg-white shadow-card lg:grid-cols-2">
        <div className="relative min-h-72 lg:min-h-[34rem]">
          <Image src="/images/farmer-paddy.webp" alt="Farmers cutting ripe paddy by hand in an open field" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-forest-deep/85 p-5 text-ivory backdrop-blur sm:inset-x-6 sm:bottom-6">
            <p className="font-display text-xl leading-snug sm:text-2xl">&ldquo;Know the field your food came from.&rdquo;</p>
          </div>
        </div>
        <div className="p-6 sm:p-10 lg:p-14">
          <Reveal><SectionHeading eyebrow="Why buy directly" title="A shorter path between farm and table" /></Reveal>
          <h2 id="direct-h" className="sr-only">Why buy directly from farmers</h2>
          <ul className="mt-8 space-y-5">
            {points.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06}>
                <li className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest"><Icon className="h-5 w-5" aria-hidden /></span><div><p className="font-bold text-forest-deep">{title}</p><p className="mt-1 text-sm leading-relaxed text-muted">{text}</p></div></li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
