"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { Field } from "@/components/ui/Field";
import { uploadImage } from "@/lib/data";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX = 2 * 1024 * 1024;

/**
 * Image field: validates type/size, uploads the bytes to the API (which re-validates the real content and hosts it on ImgBB),
 * shows progress, and reports the resulting https URL. The ImgBB key never reaches the browser.
 */
export function ImageUpload({ label = "Image", kind, value, onChange, error, required, hint }: { label?: string; kind: "batch" | "crop" | "profile"; value: string; onChange: (url: string) => void; error?: string; required?: boolean; hint?: string }) {
  const [pct, setPct] = useState<number | null>(null);
  const [localErr, setLocalErr] = useState<string | null>(null);
  // The URL whose preview failed to load (e.g. an expired external profile picture): show the placeholder instead of a broken-image icon.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const ctl = useRef<AbortController | null>(null);

  const pick = async (file?: File) => {
    if (!file) return;
    setLocalErr(null);
    if (!TYPES.includes(file.type)) return setLocalErr("Choose a JPEG, PNG or WebP image.");
    if (file.size > MAX) return setLocalErr("The image must be 2 MB or smaller.");
    ctl.current?.abort();
    ctl.current = new AbortController();
    setPct(0);
    try {
      const r = await uploadImage(file, kind, setPct, ctl.current.signal);
      onChange(r.url);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setLocalErr(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally { setPct(null); }
  };

  return (
    <Field label={label} required={required} error={error ?? localErr ?? undefined} hint={hint ?? "JPEG, PNG or WebP, up to 2 MB."}>
      {(a) => (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative grid h-28 w-40 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-line bg-ivory text-muted">
            {value && failedUrl !== value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="Selected image preview" referrerPolicy="no-referrer" onError={() => setFailedUrl(value)} className="h-full w-full object-cover" />
            ) : <ImagePlus className="h-7 w-7" aria-hidden />}
            {pct !== null && <div className="absolute inset-0 grid place-items-center bg-white/80" role="status"><span className="flex items-center gap-2 text-sm font-bold text-forest"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />{pct}%</span></div>}
          </div>
          <input id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="file" accept={TYPES.join(",")} disabled={pct !== null} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }}
            className="block w-full text-sm text-muted file:mr-4 file:h-11 file:cursor-pointer file:rounded-full file:border-0 file:bg-sage-soft file:px-5 file:font-semibold file:text-forest hover:file:bg-sage/30" />
        </div>
      )}
    </Field>
  );
}
