/* Светла или тъмна тема. Без изрично избрана тема важи тази на устройството.
 * Запазената се прилага в index.html, преди да се покаже страницата. */
import { createEmitter } from './emitter.js';
import { remembered } from './remembered.js';

const saved = remembered('psy-theme');
const root = document.documentElement;
const deviceDark = matchMedia('(prefers-color-scheme: dark)');
const { notify, subscribe } = createEmitter();

const deviceTheme = () => (deviceDark.matches ? 'dark' : 'light');

/** Лентата на браузъра взима цвета на страницата. */
function tintBrowserBar() {
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
}

function changed() {
  tintBrowserBar();
  notify();
}

export const currentTheme = () => root.dataset.theme ?? deviceTheme();

/** Избор, който съвпада с устройството, не се пази: темата пак следва устройството. */
export function setTheme(theme) {
  const own = theme === deviceTheme() ? null : theme;
  if (own) root.dataset.theme = own;
  else delete root.dataset.theme;
  saved.write(own);
  changed();
}

export const subscribeTheme = subscribe;

deviceDark.addEventListener('change', changed);
tintBrowserBar();
