"use client";

import { Sprout } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { buttonStyles } from "@/components/ui/Button";
import { useT } from "@/providers/PrefsProvider";

export default function NotFound() {
  const t = useT();
  return (
    <main className="grid min-h-[80dvh] place-items-center px-5 py-16 text-center">
      <div className="max-w-md">
        <Logo className="mb-10" />
        <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full bg-sage-soft text-forest"><Sprout className="h-10 w-10" aria-hidden /></div>
        <p className="text-eyebrow text-amber-ink">{t("Error 404")}</p>
        <h1 className="text-h1 mt-2 text-forest-deep">{t("This row has not been planted yet.")}</h1>
        <p className="mt-4 text-muted">{t("The page you are looking for does not exist, or the harvest has moved. Let us take you back to the fields.")}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/" className={buttonStyles("primary", "lg")}>{t("Back to Home")}</Link><Link href="/batches" className={buttonStyles("secondary", "lg")}>{t("Browse Harvests")}</Link></div>
      </div>
    </main>
  );
}
