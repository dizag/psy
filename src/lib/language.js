/* Избраният език. Без избор или при непознат запис важи основният. */
import { LANGUAGES, SOURCE } from '../i18n/languages.js';

const KEY = 'psy-language';
const listeners = new Set();
const known = id => LANGUAGES.some(l => l.id === id);

function saved() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

let current = known(saved()) ? saved() : SOURCE;
document.documentElement.lang = current;

export const currentLanguage = () => current;

export function setLanguage(id) {
  current = id;
  document.documentElement.lang = id;
  try { localStorage.setItem(KEY, id); } catch { /* изборът важи до презареждане */ }
  listeners.forEach(listener => listener());
}

export function subscribeLanguage(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
