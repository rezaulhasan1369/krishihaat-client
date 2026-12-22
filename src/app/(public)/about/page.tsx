import type { Metadata } from "next";
import { AboutView } from "@/features/about/AboutView";

export const metadata: Metadata = { title: "About", description: "KrishiHaat is a harvest pre-order platform that connects verified farmer groups with buyers across Bangladesh.", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return <AboutView />;
}
