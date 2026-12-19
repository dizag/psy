/* Кой пита, с какво изражение и с какъв балон. Без DOM и без React. */
import { HOSTS } from './cast.js';

const WORRY = ['страх', 'тревог', 'притесн', 'тъга', 'плач', 'безпоко', 'несигур',
  'гняв', 'ядос', 'раздразн', 'напрегн', 'конфликт', 'скандал', 'карат'];

/** Един водещ за целия тест; в съседните тестове двете се редуват. */
export const hostFor = (testNumber) => HOSTS[testNumber % HOSTS.length];

export function expressionFor(text = '') {
  const t = text.toLowerCase();
  return WORRY.some(k => t.includes(k)) ? 'worried' : 'calm';
}

/** Кратките реплики са „възклик“, дългите – спокоен балон. */
export const balloonShapeFor = (text = '') => (text.length <= 60 ? 'shout' : 'speech');
