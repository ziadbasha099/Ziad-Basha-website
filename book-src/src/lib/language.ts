/** Current language, its content and direction. */
import { createContext, useContext, useEffect, useState } from 'react';
import { portfolioAr } from '../data/portfolio';
import { portfolioEn } from '../data/portfolio.en';
import type { Portfolio } from '../data/types';
import { uiText, type UiText } from '../data/ui';
import { logger } from './logger';

export type Language = 'ar' | 'en';
export interface Localised { language: Language; isRtl: boolean; content: Portfolio; ui: UiText; toggle: () => void }

const STORAGE_KEY = 'book-language';

/** `?lang=` wins over the remembered choice; Arabic is the default. */
export function pickLanguage(search: string, stored: string | null): Language {
  const requested = new URLSearchParams(search).get('lang') ?? stored;
  return requested === 'en' ? 'en' : 'ar';
}

function readStored(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    logger.debug(`Language preference unavailable: ${String(error)}`);
    return null;
  }
}

function remember(language: Language): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch (error) {
    logger.debug(`Could not remember the language: ${String(error)}`);
  }
}

function localise(language: Language, toggle: () => void): Localised {
  const content = language === 'ar' ? portfolioAr : portfolioEn;
  return { language, isRtl: language === 'ar', content, ui: uiText[language], toggle };
}

export const LanguageContext = createContext<Localised>(localise('ar', () => {}));
export const useLanguage = (): Localised => useContext(LanguageContext);

/** State for the provider; keeps <html lang/dir> and the title in step. */
export function useLanguageState(): Localised {
  const [language, setLanguage] = useState<Language>(() => pickLanguage(window.location.search, readStored()));
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = uiText[language].documentTitle;
  }, [language]);
  const toggle = (): void => {
    const nextLanguage = language === 'ar' ? 'en' : 'ar';
    remember(nextLanguage);
    setLanguage(nextLanguage);
  };
  return localise(language, toggle);
}
