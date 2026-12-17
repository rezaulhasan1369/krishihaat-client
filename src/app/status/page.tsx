import type { Metadata } from "next";
import Link from "next/link";
import { InfraStatusPanel } from "@/features/infra/InfraStatusPanel";

export const metadata: Metadata = { title: "System status", robots: { index: false, follow: false } };

export default function StatusPage() {
  return (
    <div className="relative">
      <Link href="/" className="absolute left-4 top-4 text-sm font-semibold text-forest hover:underline sm:left-8">← KrishiHaat home</Link>
      <InfraStatusPanel />
    </div>
  );
}
