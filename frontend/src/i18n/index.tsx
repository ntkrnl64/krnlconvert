/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import en from "./locales/en";
import zh from "./locales/zh";
import ja from "./locales/ja";

// ── Locale registry ───────────────────────────────────────────────────────────

export type LocaleKey = "en" | "zh" | "ja";

export const LOCALES: Record<
  LocaleKey,
  { label: string; dict: Record<TranslationKey, string> }
> = {
  en: { label: "English", dict: en },
  zh: { label: "中文", dict: zh },
  ja: { label: "日本語", dict: ja },
};

export type TranslationKey = keyof typeof en;

// ── Context ───────────────────────────────────────────────────────────────────

interface I18nContextValue {
  locale: LocaleKey;
  setLocale: (l: LocaleKey) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  setLocale: () => {},
  t: (key) => key,
});

// ── Provider ─────────────────────────────────────────────────────────────────

function detectLocale(): LocaleKey {
  const nav = navigator.language.split("-")[0];
  if (nav in LOCALES) return nav as LocaleKey;
  return "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleKey>(() => {
    const saved = localStorage.getItem("krnl_locale");
    if (saved && saved in LOCALES) return saved as LocaleKey;
    return detectLocale();
  });

  const setLocale = useCallback((l: LocaleKey) => {
    setLocaleState(l);
    localStorage.setItem("krnl_locale", l);
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>): string => {
      const dict = LOCALES[locale].dict as Record<string, string>;
      let str = dict[key] ?? (en as Record<string, string>)[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          str = str.replace(`{${k}}`, String(v));
        }
      }
      return str;
    },
    [locale],
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useI18n() {
  return useContext(I18nContext);
}
