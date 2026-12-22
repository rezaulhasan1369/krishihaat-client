import type { Metadata } from "next";
import { InfraStatusPanel } from "@/features/infra/InfraStatusPanel";

export const metadata: Metadata = { title: "System status", robots: { index: false, follow: false } };

export default function StatusPage() {
  return (
    <div className="relative">
      <InfraStatusPanel />
    </div>
  );
}
