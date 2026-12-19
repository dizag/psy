import bg from './bg.js';
import en from './en.js';
import fr from './fr.js';

/** Езикът, на който са данните в public/tests и пълният речник. */
export const SOURCE = 'bg';

/** Нов език: речник тук и преводи на тестовете в public/tests/<id>/. */
export const LANGUAGES = [
  { id: 'bg', name: 'Български', texts: bg },
  { id: 'en', name: 'English', texts: en },
  { id: 'fr', name: 'Français', texts: fr },
];
