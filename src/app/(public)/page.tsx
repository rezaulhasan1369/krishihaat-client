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
  // The marketing page must still render when the API is briefly unavailable: degrade the live sections, never 500 the whole page.
  const [latestR, soonestR] = await Promise.allSettled([latestOpenBatches(6), listBatches({ sort: "date-asc", perPage: 50 })]);
  const latest = latestR.status === "fulfilled" ? latestR.value : [];
  // "Next harvest" teaser: the soonest UPCOMING orderable harvest (the listing itself is a pure harvest-date sort and may start with closed lots).
  const next = soonestR.status === "fulfilled" ? soonestR.value.items.find((b) => b.displayStatus === "open") : undefined;
  const unavailable = latestR.status === "rejected";
  return (
    <>
      <Hero nextHarvest={next && { title: next.title, when: `${formatDate(next.harvestDate)} · ${next.district}` }} />
      <TrustStrip />
      <LatestHarvests batches={latest} unavailable={unavailable} />
      <HowItWorks />
      <CropCategories />
      <DirectFromFarmers />
      <AiIntro />
      <OperatorCta />
    </>
  );
}
