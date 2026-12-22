/**
 * Public contact details and social profiles shown in the footer.
 *
 * KrishiHaat is an academic project, so by default the footer shows CLEARLY LABELLED ILLUSTRATIVE details (an `.example` e-mail address, a
 * masked, non-dialable telephone example (+880 1XXX-XXXXXX) and a non-specific address). They are not a real business contact and nobody should be invited to rely on
 * them. If the OWNER later sets real values through the NEXT_PUBLIC_* variables below, those replace the illustrative ones automatically.
 * Nothing here is a secret; never put a secret in a NEXT_PUBLIC_* variable.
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

/** Owner-authorised illustrative placeholders (not real contact points). */
export const ILLUSTRATIVE = {
  email: "hello@krishihaat.example",
  phoneLabel: "+880 1XXX-XXXXXX (masked demo number)",
  address: "Bangladesh — illustrative project location",
} as const;

export const contact = (() => {
  const email = clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL);
  const phone = clean(process.env.NEXT_PUBLIC_CONTACT_PHONE);
  const address = clean(process.env.NEXT_PUBLIC_CONTACT_ADDRESS).slice(0, 200);
  const realEmail = EMAIL.test(email) ? email : "";
  const realPhone = PHONE.test(phone) ? phone : "";
  return {
    email: realEmail || ILLUSTRATIVE.email,
    /** A real number only when the owner configured one; otherwise a masked, non-dialable example with no tel: link. */
    phone: realPhone || ILLUSTRATIVE.phoneLabel,
    /** tel: href without spaces/punctuation ("" for the illustrative label, which must not be dialable) */
    phoneHref: realPhone ? `tel:${realPhone.replace(/[^\d+]/g, "")}` : "",
    address: address || ILLUSTRATIVE.address,
    /** true while any of the three values is still a placeholder */
    illustrative: !realEmail || !realPhone || !address,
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

/** The project's own public repositories: real, verifiable links that need no owner decision. */
const PROJECT_REPOSITORY = "https://github.com/rezaulhasan1369/krishihaat-client";
const SERVER_REPOSITORY = "https://github.com/rezaulhasan1369/krishihaat-server";

/** True while the X (formerly Twitter) account is only a demo placeholder: the footer then shows a non-clickable X mark, never a link to an account that does not exist. */
export const xIsPlaceholder = !socialUrl("x", process.env.NEXT_PUBLIC_SOCIAL_X);

export const socials: { key: SocialKey; label: string; href: string }[] = ([
  { key: "x", label: "X", href: socialUrl("x", process.env.NEXT_PUBLIC_SOCIAL_X) },
  { key: "facebook", label: "Facebook", href: socialUrl("facebook", process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK) },
  { key: "youtube", label: "YouTube", href: socialUrl("youtube", process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE) },
  { key: "linkedin", label: "LinkedIn", href: socialUrl("linkedin", process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN) },
  { key: "instagram", label: "Instagram", href: socialUrl("instagram", process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM) },
  { key: "github", label: "GitHub — client repository", href: socialUrl("github", process.env.NEXT_PUBLIC_SOCIAL_GITHUB) || PROJECT_REPOSITORY },
  { key: "github", label: "GitHub — server repository", href: SERVER_REPOSITORY },
] as const).filter((s) => s.href);
