/* Избраният език. Без избор или при непознат запис важи основният. */
import { LANGUAGES, SOURCE } from '../i18n/languages.js';
import { createEmitter } from './emitter.js';
import { remembered } from './remembered.js';

const saved = remembered('psy-language');
const { notify, subscribe } = createEmitter();
const known = id => LANGUAGES.some(l => l.id === id);

const first = saved.read();
let current = known(first) ? first : SOURCE;
document.documentElement.lang = current;

export const currentLanguage = () => current;
export const subscribeLanguage = subscribe;

export function setLanguage(id) {
  current = id;
  document.documentElement.lang = id;
  saved.write(id);
  notify();
}
