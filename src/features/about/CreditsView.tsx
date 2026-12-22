"use client";

import { IMAGE_CREDITS } from "@/lib/image-credits";
import { useT } from "@/providers/PrefsProvider";

export function CreditsView() {
  const t = useT();
  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-eyebrow text-amber-ink">{t("Credits")}</p>
        <h1 className="text-h1 mt-2 text-forest-deep">{t("Image credits")}</h1>
        <p className="mt-3 text-muted">{t("Photographs are openly licensed works from Wikimedia Commons, resized and converted to WebP. CC BY and CC BY-SA licences require credit; images are shown unchanged apart from cropping and compression. Photographs uploaded by operators belong to those operators.")}</p>
      </header>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="sr-only">{t("Image attributions")}</caption>
          <thead className="bg-canvas text-xs uppercase tracking-wide text-muted"><tr><th scope="col" className="px-4 py-3">{t("Image")}</th><th scope="col" className="px-4 py-3">{t("Original work")}</th><th scope="col" className="px-4 py-3">{t("Author")}</th><th scope="col" className="px-4 py-3">{t("Licence")}</th></tr></thead>
          <tbody className="divide-y divide-line">
            {IMAGE_CREDITS.map((c) => (
              <tr key={c.file}>
                <td className="px-4 py-3 font-mono text-xs">{c.file}</td>
                <td className="px-4 py-3"><a href={c.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest underline">{c.title}</a></td>
                <td className="px-4 py-3">{c.author}</td>
                <td className="px-4 py-3">{c.licence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
