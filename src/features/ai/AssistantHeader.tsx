"use client";

import { useT } from "@/providers/PrefsProvider";

export function AssistantHeader() {
  const t = useT();
  return (
    <header className="mx-auto max-w-3xl text-center">
      <p className="text-eyebrow text-amber-ink">{t("Harvest Assistant")}</p>
      <h1 className="text-h1 mt-2 text-forest-deep">{t("Find the right harvest, faster.")}</h1>
      <p className="mt-3 text-muted">{t("Signed-in buyers can describe what they need and the assistant will point to matching open batches. Answers are AI-generated and only use public marketplace listings; always confirm price and availability on the batch page.")}</p>
    </header>
  );
}
