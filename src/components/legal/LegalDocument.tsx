"use client";

import type { ReactNode } from "react";
import { useLang, useT } from "@/providers/PrefsProvider";

export interface LegalSection { id: string; title: string; body: ReactNode }

/** Shared layout for the public Privacy Policy and Terms of Use pages (no authentication; server-rendered; responsive). */
export function LegalDocument({ eyebrow, title, intro, updated, sections }: { eyebrow: string; title: string; intro: ReactNode; updated: string; sections: LegalSection[] }) {
  const t = useT();
  const { lang } = useLang();
  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-eyebrow text-amber-ink">{eyebrow}</p>
        <h1 className="text-h1 mt-2 text-forest-deep">{title}</h1>
        <p className="mt-3 text-muted">{intro}</p>
        <p className="text-meta mt-3 text-muted">{t("Last updated: {date}", { date: updated })}</p>
        {lang === "bn" && <p role="note" lang="en" className="mt-4 max-w-2xl rounded-xl border border-amber/40 bg-amber-soft px-4 py-3 text-sm text-amber-ink">{t("This legal text is provided in English only. It is not professionally translated, so the English version is the authoritative one.")}</p>}
      </header>
      <div className="mt-8 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
        <nav aria-label={t("On this page")} className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-eyebrow text-forest">{t("On this page")}</p>
          <ol className="mt-3 space-y-2 text-sm">
            {sections.map((s, i) => <li key={s.id}><a href={`#${s.id}`} className="text-forest underline-offset-2 hover:underline">{i + 1}. {s.title}</a></li>)}
          </ol>
        </nav>
        <article lang="en" className="max-w-3xl space-y-9">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24">
              <h2 id={`${s.id}-h`} className="text-h3 text-forest-deep">{i + 1}. {s.title}</h2>
              <div className="mt-3 space-y-3 leading-relaxed text-ink [&_a]:font-semibold [&_a]:text-forest [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">{s.body}</div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
