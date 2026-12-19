/* Кой пита, с какво изражение и с какъв балон. Без DOM и без React. */
import { rotationAt } from '../lib/rotation.js';
import { HOSTS } from './cast.js';

const WORRY = ['страх', 'тревог', 'притесн', 'тъга', 'плач', 'безпоко', 'несигур',
  'гняв', 'ядос', 'раздразн', 'напрегн', 'конфликт', 'скандал', 'карат'];

/** Водещите се сменят по въпросите в случаен ред, който е постоянен за теста:
 *  при „Назад“ и при ново попълване въпросът е със същото лице. */
export const hostFor = (testNumber, index) => rotationAt(HOSTS, testNumber, index);

export function expressionFor(text = '') {
  const t = text.toLowerCase();
  return WORRY.some(k => t.includes(k)) ? 'worried' : 'calm';
}

/** Кратките реплики са „възклик“, дългите – спокоен балон. */
export const balloonShapeFor = (text = '') => (text.length <= 60 ? 'shout' : 'speech');
