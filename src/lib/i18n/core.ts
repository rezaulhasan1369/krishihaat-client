import { bn, type BnKey } from "./bn";

/** Supported interface languages. English is the default; Bangla is a full translation of the interface (not of user-generated content). */
export type Lang = "en" | "bn";
export const LANGS: readonly Lang[] = ["en", "bn"];
export const LANG_COOKIE = "kh-lang";
export const THEME_COOKIE = "kh-theme";
export type Theme = "light" | "dark";
export type Vars = Record<string, string | number>;
/** Every static interface string is a typed key: the English text itself. A string without a Bangla entry fails the TypeScript build. */
export type MsgKey = BnKey;

export const asLang = (v: string | undefined | null): Lang => (v === "bn" ? "bn" : "en");
export const asTheme = (v: string | undefined | null): Theme => (v === "dark" ? "dark" : "light");

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);

/** English returns the key itself; Bangla returns the dictionary entry (falling back to English, never to an empty string). */
export function translate(lang: Lang, key: MsgKey, vars?: Vars): string {
  return fill(lang === "bn" ? bn[key] ?? key : key, vars);
}
/** For text that comes from data (status names, API labels): translated when a Bangla entry exists, otherwise shown as received. */
export function translateLoose(lang: Lang, text: string, vars?: Vars): string {
  const table = bn as Record<string, string>;
  return fill(lang === "bn" ? table[text] ?? text : text, vars);
}
export type Translate = (key: MsgKey, vars?: Vars) => string;

/* ---- Locale-aware formatting (Bangladesh time zone and BDT everywhere) ---- */
const TZ = "Asia/Dhaka";
const loc = (lang: Lang) => (lang === "bn" ? "bn-BD" : "en-BD");
export function makeFormat(lang: Lang) {
  const num = (n: number, max = 1) => new Intl.NumberFormat(loc(lang), { maximumFractionDigits: max }).format(n);
  return {
    num,
    bdt: (n: number) => `৳${new Intl.NumberFormat(loc(lang), { maximumFractionDigits: 0 }).format(n)}`,
    kg: (n: number) => `${num(n, 1)} ${lang === "bn" ? "কেজি" : "kg"}`,
    date: (iso: string) => new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", { day: lang === "bn" ? "numeric" : "2-digit", month: lang === "bn" ? "long" : "short", year: "numeric", timeZone: TZ }).format(new Date(iso)),
    /** "YYYY-MM" -> localised month and year (Asia/Dhaka month boundaries are already applied by the API). */
    monthYear: (key: string) => new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${key}-01T00:00:00Z`)),
    dateTime: (iso: string) => new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", { day: lang === "bn" ? "numeric" : "2-digit", month: lang === "bn" ? "long" : "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso)),
  };
}
export type Formatter = ReturnType<typeof makeFormat>;
