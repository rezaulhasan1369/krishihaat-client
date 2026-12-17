export const revalidate = 3600;

import { AiIntro } from "@/features/home/AiIntro";
import { CropCategories } from "@/features/home/CropCategories";
import { DirectFromFarmers } from "@/features/home/DirectFromFarmers";
import { Hero } from "@/features/home/Hero";
import { HowItWorks } from "@/features/home/HowItWorks";
import { LatestHarvests } from "@/features/home/LatestHarvests";
import { OperatorCta } from "@/features/home/OperatorCta";
import { TrustStrip } from "@/features/home/TrustStrip";
import { latestOpenBatches, listAllBatches } from "@/lib/data";
import { deriveBatchStatus } from "@/lib/status";
import { formatDate } from "@/lib/format";

export default async function Home() {
  const [latest, all] = await Promise.all([latestOpenBatches(6), listAllBatches()]);
  const next = all.filter((b) => deriveBatchStatus(b) === "open").sort((a, b) => +new Date(a.harvestDate) - +new Date(b.harvestDate))[0];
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
