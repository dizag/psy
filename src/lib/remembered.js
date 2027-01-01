/** Една запазена стойност в хранилището на браузъра. Без достъп до него
 *  стойността важи само докато страницата е отворена. */
export const remembered = (key, storage = () => localStorage) => ({
  read() {
    try { return storage().getItem(key); } catch { return null; }
  },
  /** null изтрива записа. */
  write(value) {
    try {
      if (value === null) storage().removeItem(key);
      else storage().setItem(key, value);
    } catch { /* няма къде да се запише */ }
  },
});
