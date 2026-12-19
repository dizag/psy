import { useEffect } from 'react';
import { useLanguage } from '../hooks/useLanguage.js';
import bg from './bg.js';
import { LANGUAGES } from './languages.js';
import { translator } from './translate.js';
import { TextContext } from './useText.js';

const TRANSLATORS = Object.fromEntries(LANGUAGES.map(l => [l.id, translator(l.texts, bg)]));

/** Дава t() на избрания език на всичко вътре и превежда заглавието на страницата. */
export function TextProvider({ children }) {
  const t = TRANSLATORS[useLanguage()[0]];
  useEffect(() => { document.title = t('app.title'); }, [t]);
  return <TextContext value={t}>{children}</TextContext>;
}
