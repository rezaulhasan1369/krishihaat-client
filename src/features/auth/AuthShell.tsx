"use client";

import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LangToggle, ThemeToggle } from "@/components/layout/Toggles";
import { useT, useTl } from "@/providers/PrefsProvider";

/** Split layout: form on one side, editorial photograph on the other (hidden on small screens). */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: string }) {
  const t = useT();
  const tl = useTl();
  return (
    <div className="grid min-h-[calc(100dvh-2.5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-8 sm:px-10 lg:px-16">
        <div className="flex flex-wrap items-center justify-between gap-3"><Logo /><div className="flex items-center gap-2"><LangToggle /><ThemeToggle /><Link href="/" className="text-sm font-semibold text-forest hover:underline">← {t("Back to site")}</Link></div></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-h1 text-forest-deep">{tl(title)}</h1>
          <p className="mt-2 text-muted">{tl(subtitle)}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-muted">{tl(footer)}</p>
        </div>
      </div>
      <aside className="relative hidden lg:block" aria-hidden>
        <Image src="/images/farmer-harvest.webp" alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/90 via-brand-deep/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-ivory">
          <p className="font-display text-4xl leading-tight">{t("Rooted in trust.")}<br />{t("Grown for you.")}</p>
          <p className="mt-3 max-w-sm text-ivory/80">{t("Direct harvest pre-orders from verified farmer groups across Bangladesh.")}</p>
        </div>
      </aside>
    </div>
  );
}
