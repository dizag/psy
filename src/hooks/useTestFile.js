import { useEffect, useState } from 'react';
import { SOURCE } from '../i18n/languages.js';
import { withTexts } from '../i18n/withTexts.js';

const LOADING = { file: null, data: null, error: null };

async function getJson(url, signal) {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(`${url} (${r.status})`);
  return r.json();
}

async function load(file, language, signal) {
  const [data, texts] = await Promise.all([
    getJson(`tests/${file}`, signal),
    language === SOURCE ? null : getJson(`tests/${language}/${file}`, signal),
  ]);
  return texts ? withTexts(data, texts) : data;
}

/** Файл от public/tests на избрания език. Друг файл никога не показва данните на
 *  стария, а при смяна на езика старият текст стои, докато дойде новият. */
export function useTestFile(file, language) {
  const [state, setState] = useState(LOADING);
  useEffect(() => {
    if (!file) return undefined;
    const ctrl = new AbortController();
    load(file, language, ctrl.signal)
      .then(data => setState({ file, data, error: null }))
      .catch(e => { if (e.name !== 'AbortError') setState({ file, data: null, error: e.message }); });
    return () => ctrl.abort();
  }, [file, language]);
  return state.file === file ? state : LOADING;
}
