import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Language } from '../types/api';
import { TRANSLATIONS, type UIStrings } from './translations';

export const LANGUAGE_STORAGE_KEY = 'skillbridge_user_language';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: UIStrings;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY) as Language | null;
      if (saved === 'en' || saved === 'si' || saved === 'ta') {
        return saved;
      }
    } catch {
      // ignore localStorage error
    }
    return 'en';
  });

  const setLanguage = (newLang: Language) => {
    if (newLang !== 'en' && newLang !== 'si' && newLang !== 'ta') return;
    setLanguageState(newLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
    } catch {
      // ignore localStorage error
    }
  };

  // Sync to document element lang attribute
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = {
    language,
    setLanguage,
    t: TRANSLATIONS[language],
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
