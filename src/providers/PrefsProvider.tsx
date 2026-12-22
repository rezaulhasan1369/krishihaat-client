"use client";

import { createContext, Fragment, useCallback, useContext, useMemo, useState } from "react";
import { Toaster } from "sonner";
import { asLang, asTheme, LANG_COOKIE, makeFormat, THEME_COOKIE, translate, translateLoose, type Formatter, type Lang, type Theme, type Translate } from "@/lib/i18n/core";

interface Prefs { lang: Lang; theme: Theme; setLang: (l: Lang) => void; setTheme: (t: Theme) => void; t: Translate; tl: (text: string) => string; f: Formatter }
const Ctx = createContext<Prefs | null>(null);

const writeCookie = (name: string, value: string) => { document.cookie = `${name}=${value}; Path=/; Max-Age=31536000; SameSite=Lax`; };

/**
 * Language and theme. The server reads the same two cookies, so the first HTML is already in the right language and theme (no flash, no
 * hydration mismatch). Changing the language re-keys the tree so every component, including those that only format dates or numbers, re-renders.
 */
export function PrefsProvider({ initialLang, initialTheme, children }: { initialLang: Lang; initialTheme: Theme; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(asLang(initialLang));
  const [theme, setThemeState] = useState<Theme>(asTheme(initialTheme));
  const setLang = useCallback((l: Lang) => {
    writeCookie(LANG_COOKIE, l); document.documentElement.lang = l; setLangState(l);
  }, []);
  const setTheme = useCallback((th: Theme) => {
    writeCookie(THEME_COOKIE, th); document.documentElement.dataset.theme = th; document.documentElement.style.colorScheme = th; setThemeState(th);
  }, []);
  const value = useMemo<Prefs>(() => ({ lang, theme, setLang, setTheme, t: (k, v) => translate(lang, k, v), tl: (s) => translateLoose(lang, s), f: makeFormat(lang) }), [lang, theme, setLang, setTheme]);
  return (
    <Ctx.Provider value={value}>
      <Fragment key={lang}>{children}</Fragment>
      <Toaster position="top-center" richColors closeButton theme={theme} duration={5000} toastOptions={{ classNames: { toast: "font-sans" } }} />
    </Ctx.Provider>
  );
}

function usePrefs(): Prefs {
  const v = useContext(Ctx);
  if (!v) throw new Error("PrefsProvider is missing");
  return v;
}
export const useT = (): Translate => usePrefs().t;
export const useTl = () => usePrefs().tl;
export const useLang = () => { const p = usePrefs(); return { lang: p.lang, setLang: p.setLang }; };
export const useTheme = () => { const p = usePrefs(); return { theme: p.theme, setTheme: p.setTheme }; };
export const useFormat = (): Formatter => usePrefs().f;
