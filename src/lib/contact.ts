/**
 * Public contact details and social profiles shown in the footer. Every value comes from a NEXT_PUBLIC_* variable that the OWNER sets;
 * nothing here is invented, and anything unset (or malformed) is simply not rendered. All values are public by nature - never put a secret here.
 *
 *   NEXT_PUBLIC_CONTACT_EMAIL     support e-mail address
 *   NEXT_PUBLIC_CONTACT_PHONE     phone number, e.g. +8801XXXXXXXXX (digits, spaces, +, -, parentheses)
 *   NEXT_PUBLIC_CONTACT_ADDRESS   postal address (one line)
 *   NEXT_PUBLIC_SOCIAL_X / _FACEBOOK / _YOUTUBE / _LINKEDIN / _INSTAGRAM   full https profile URLs on the matching platform
 *   NEXT_PUBLIC_SOCIAL_GITHUB     optional; defaults to the project's public client repository
 */
const clean = (v: string | undefined) => (v ?? "").trim();

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
const PHONE = /^\+?[0-9][0-9\s\-()]{6,18}[0-9]$/;

export const contact = (() => {
  const email = clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL);
  const phone = clean(process.env.NEXT_PUBLIC_CONTACT_PHONE);
  const address = clean(process.env.NEXT_PUBLIC_CONTACT_ADDRESS).slice(0, 200);
  return {
    email: EMAIL.test(email) ? email : "",
    phone: PHONE.test(phone) ? phone : "",
    /** tel: href without spaces/punctuation */
    phoneHref: PHONE.test(phone) ? `tel:${phone.replace(/[^\d+]/g, "")}` : "",
    address,
  };
})();

export type SocialKey = "x" | "facebook" | "youtube" | "linkedin" | "instagram" | "github";
const HOSTS: Record<SocialKey, RegExp> = {
  x: /^(www\.)?(x|twitter)\.com$/i,
  facebook: /^(www\.|m\.)?(facebook|fb)\.com$/i,
  youtube: /^(www\.|m\.)?youtube\.com$|^youtu\.be$/i,
  linkedin: /^(www\.)?linkedin\.com$/i,
  instagram: /^(www\.)?instagram\.com$/i,
  github: /^(www\.)?github\.com$/i,
};
/** Accepts only https URLs whose host belongs to the stated platform (a typo or a foreign link is dropped, not rendered). */
export function socialUrl(key: SocialKey, raw: string | undefined): string {
  const v = clean(raw);
  if (!v) return "";
  try {
    const u = new URL(v);
    return u.protocol === "https:" && !u.username && !u.password && HOSTS[key].test(u.hostname) && u.pathname.length > 1 ? u.toString() : "";
  } catch { return ""; }
}

/** The project's own public repository: a real, verifiable link that needs no owner decision. */
const PROJECT_REPOSITORY = "https://github.com/rezaulhasan1369/krishihaat-client";

export const socials: { key: SocialKey; label: string; href: string }[] = ([
  { key: "x", label: "X", href: socialUrl("x", process.env.NEXT_PUBLIC_SOCIAL_X) },
  { key: "facebook", label: "Facebook", href: socialUrl("facebook", process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK) },
  { key: "youtube", label: "YouTube", href: socialUrl("youtube", process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE) },
  { key: "linkedin", label: "LinkedIn", href: socialUrl("linkedin", process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN) },
  { key: "instagram", label: "Instagram", href: socialUrl("instagram", process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM) },
  { key: "github", label: "GitHub", href: socialUrl("github", process.env.NEXT_PUBLIC_SOCIAL_GITHUB) || PROJECT_REPOSITORY },
] as const).filter((s) => s.href);
