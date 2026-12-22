import type { Metadata } from "next";
import { CreditsView } from "@/features/about/CreditsView";

export const metadata: Metadata = { title: "Image credits", description: "Attribution and licences for the photographs used on KrishiHaat." };

export default function CreditsPage() {
  return <CreditsView />;
}
