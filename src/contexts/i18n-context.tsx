'use client';

import React, { createContext, useState, useCallback, ReactNode } from 'react';
import type { NodeType } from '@/lib/types';
import en from '@/locales/en.json';
import ptBR from '@/locales/pt-br.json';

type Translations = typeof ptBR;
type Locale = 'en' | 'pt-br';

const translations: Record<Locale, Translations> = {
  en,
  'pt-br': ptBR,
};

interface I18nContextType {
  language: Locale;
  t: (key: keyof Translations, options?: { [key: string]: string | number }) => string;
  tNodeType: (key: NodeType) => string;
  changeLanguage: (lang: Locale) => void;
}

export const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Locale>('pt-br');

  const changeLanguage = (lang: Locale) => {
    setLanguage(lang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  };

  const t = useCallback((key: keyof Translations, options?: { [key: string]: string | number }) => {
    let translation = translations[language][key] || translations['pt-br'][key];
    if (options) {
      Object.keys(options).forEach(k => {
        translation = translation.replace(`{{${k}}}`, String(options[k]));
      });
    }
    return translation;
  }, [language]);

  const tNodeType = useCallback((key: NodeType) => {
    return t(key as keyof Translations);
  }, [t]);

  return (
    <I18nContext.Provider value={{ language, t, changeLanguage, tNodeType }}>
      {children}
    </I18nContext.Provider>
  );
};
