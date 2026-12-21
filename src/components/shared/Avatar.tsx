"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

/** Only http(s) and data-image URLs are attempted; anything else (empty, malformed, javascript:) goes straight to the initials fallback. */
function usable(photo?: string | null): photo is string {
  if (!photo) return false;
  const p = photo.trim();
  return /^https?:\/\//i.test(p) || /^data:image\//i.test(p);
}

/**
 * Round avatar. Shows the profile photo when it is a usable URL and it actually loads; otherwise (no photo, invalid URL, blocked or failed
 * request, e.g. an expired Google profile-picture link) it shows the user's initials, so a broken-image icon is never rendered.
 *
 * A plain <img> is used on purpose instead of next/image: profile photos come from several hosts (ImgBB uploads, Google accounts at
 * lh3.googleusercontent.com), the optimiser only allows ImgBB, and Google's image host rejects requests that send a Referer
 * (hence referrerPolicy="no-referrer").
 */
export function Avatar({ name, photo, className }: { name: string; photo?: string | null; className?: string }) {
  // Remember WHICH url failed, so a new photo (after a profile update) is attempted again without an effect.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showPhoto = usable(photo) && failedUrl !== photo;
  return showPhoto ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo}
      alt=""
      width={64}
      height={64}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setFailedUrl(photo)}
      className={cn("h-9 w-9 shrink-0 rounded-full bg-sage-soft object-cover", className)}
    />
  ) : (
    <span aria-hidden className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage-soft text-xs font-extrabold text-forest", className)}>{initials(name)}</span>
  );
}
