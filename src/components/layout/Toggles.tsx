"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLang, useT, useTheme } from "@/providers/PrefsProvider";

/** Segmented English / বাংলা switch. Both options are real buttons (aria-pressed), reachable by keyboard; the choice is stored in a cookie. */
export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useLang();
  const t = useT();
  const opt = (value: "en" | "bn", text: string, aria: string) => (
    <button type="button" lang={value} aria-pressed={lang === value} aria-label={`${text} – ${aria}`} onClick={() => setLang(value)}
      className={cn("h-8 min-w-9 rounded-full px-2.5 text-xs font-bold transition-colors", lang === value ? "bg-brand text-white" : "text-ink/80 hover:bg-sage-soft")}>
      {text}
    </button>
  );
  return (
    <div role="group" aria-label={t("Language")} className={cn("inline-flex items-center rounded-full border border-line bg-surface p-0.5", className)}>
      {opt("en", "EN", "English")}
      {opt("bn", "বাং", "বাংলা")}
    </div>
  );
}

/** Light / dark switch. The label names the action (what pressing it does), and the state is exposed through aria-pressed on a toggle button. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const t = useT();
  const dark = theme === "dark";
  return (
    <button type="button" aria-pressed={dark} aria-label={dark ? t("Switch to light mode") : t("Switch to dark mode")} title={dark ? t("Light mode") : t("Dark mode")} onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn("grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-forest transition-colors hover:bg-sage-soft", className)}>
      {dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
    </button>
  );
}

/** Skip link (first focusable element). */
export function SkipLink() {
  const t = useT();
  return <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">{t("Skip to content")}</a>;
}
