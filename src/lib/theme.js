/* Светла или тъмна тема. Без изрично избрана тема важи тази на устройството.
 * Запазената се прилага в index.html, преди да се покаже страницата. */
const KEY = 'psy-theme';
const root = document.documentElement;
const deviceDark = matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set();

const deviceTheme = () => (deviceDark.matches ? 'dark' : 'light');

function remember(theme) {
  try {
    if (theme) localStorage.setItem(KEY, theme);
    else localStorage.removeItem(KEY);
  } catch { /* без достъп до хранилището изборът важи до презареждане */ }
}

/** Лентата на браузъра взима цвета на страницата. */
function tintBrowserBar() {
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
}

function changed() {
  tintBrowserBar();
  listeners.forEach(listener => listener());
}

export const currentTheme = () => root.dataset.theme ?? deviceTheme();

/** Избор, който съвпада с устройството, не се пази: темата пак следва устройството. */
export function setTheme(theme) {
  const own = theme === deviceTheme() ? null : theme;
  if (own) root.dataset.theme = own;
  else delete root.dataset.theme;
  remember(own);
  changed();
}

export function subscribeTheme(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

deviceDark.addEventListener('change', changed);
tintBrowserBar();
