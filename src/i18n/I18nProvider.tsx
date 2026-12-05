import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { translations, type Language, type TranslationKey } from './translations';

const languageStorageKey = 'wini.language';

type TranslationParams = Record<string, string | number>;

type I18nContextValue = {
  language: Language;
  isRTL: boolean;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function deviceLanguage(): Language {
  const languageCode = getLocales()[0]?.languageCode;

  if (languageCode === 'ar' || languageCode === 'en' || languageCode === 'fr') {
    return languageCode;
  }

  return 'fr';
}

function translate(language: Language, key: TranslationKey, params?: TranslationParams) {
  let value = translations[language][key] ?? translations.fr[key];

  Object.entries(params ?? {}).forEach(([param, replacement]) => {
    value = value.replaceAll(`{{${param}}}`, String(replacement));
  });

  return value;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(deviceLanguage);

  useEffect(() => {
    AsyncStorage.getItem(languageStorageKey)
      .then((storedLanguage) => {
        if (storedLanguage === 'ar' || storedLanguage === 'en' || storedLanguage === 'fr') {
          setLanguageState(storedLanguage);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    AsyncStorage.setItem(languageStorageKey, nextLanguage).catch(() => undefined);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) => translate(language, key, params),
    [language],
  );

  const value = useMemo(
    () => ({
      language,
      isRTL: language === 'ar',
      setLanguage,
      t,
    }),
    [language, setLanguage, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }

  return context;
}
