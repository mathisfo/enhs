"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Locale = "nb" | "en";
export type LocalizedString = Record<Locale, string>;

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (value: LocalizedString) => string;
};

const storageKey = "dfk-locale";
const fallbackLocale: Locale = "nb";

const I18nContext = createContext<I18nContextValue | null>(null);

function isLocale(value: string | null): value is Locale {
  return value === "nb" || value === "en";
}

function getBrowserLocale(): Locale {
  if (typeof window === "undefined") {
    return fallbackLocale;
  }

  const storedLocale = window.localStorage.getItem(storageKey);
  if (isLocale(storedLocale)) {
    return storedLocale;
  }

  const browserLocales = window.navigator.languages.length
    ? window.navigator.languages
    : [window.navigator.language];

  const browserLocale = browserLocales.find((language) =>
    language.toLowerCase().startsWith("en"),
  );

  return browserLocale ? "en" : fallbackLocale;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(fallbackLocale);

  useEffect(() => {
    setLocaleState(getBrowserLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale(nextLocale) {
        window.localStorage.setItem(storageKey, nextLocale);
        setLocaleState(nextLocale);
      },
      t(localized) {
        return localized[locale] ?? localized[fallbackLocale];
      },
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }

  return context;
}

export function T({ text }: { text: LocalizedString }) {
  const { t } = useI18n();

  return <>{t(text)}</>;
}
