// Latest harvests and the "next harvest" teaser come straight from MongoDB on every request.
export const dynamic = "force-dynamic";

import { AiIntro } from "@/features/home/AiIntro";
import { CropCategories } from "@/features/home/CropCategories";
import { DirectFromFarmers } from "@/features/home/DirectFromFarmers";
import { Hero } from "@/features/home/Hero";
import { HowItWorks } from "@/features/home/HowItWorks";
import { LatestHarvests } from "@/features/home/LatestHarvests";
import { OperatorCta } from "@/features/home/OperatorCta";
import { TrustStrip } from "@/features/home/TrustStrip";
import { latestOpenBatches, listBatches } from "@/lib/data";
import { formatDate } from "@/lib/format";

export default async function Home() {
  const [latest, soonest] = await Promise.all([latestOpenBatches(6), listBatches({ sort: "date-asc", perPage: 1 })]);
  const next = soonest.items[0];
  return (
    <>
      <Hero nextHarvest={next && { title: next.title, when: `${formatDate(next.harvestDate)} · ${next.district}` }} />
      <TrustStrip />
      <LatestHarvests batches={latest} />
      <HowItWorks />
      <CropCategories />
      <DirectFromFarmers />
      <AiIntro />
      <OperatorCta />
    </>
  );
}
