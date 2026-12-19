/* Кой пита, с какво изражение и с какъв балон. Без DOM и без React. */
import { rotationAt } from '../lib/rotation.js';
import { HOSTS } from './cast.js';

const WORRY = ['страх', 'тревог', 'притесн', 'тъга', 'плач', 'безпоко', 'несигур',
  'гняв', 'ядос', 'раздразн', 'напрегн', 'конфликт', 'скандал', 'карат'];

const SIDES = ['left', 'left', 'right', 'right']; // поравно, най-много три поред
const SIDE_SEED = 1000; // страната не зависи от това кой пита

/** Кой пита и от коя страна. Редът е случаен, но постоянен за теста: при
 *  „Назад“ и при ново попълване въпросът е със същото лице на същото място. */
export const hostFor = (testNumber, index) => ({
  ...rotationAt(HOSTS, testNumber, index),
  side: rotationAt(SIDES, SIDE_SEED + testNumber, index),
});

export function expressionFor(text = '') {
  const t = text.toLowerCase();
  return WORRY.some(k => t.includes(k)) ? 'worried' : 'calm';
}

/** Кратките реплики са „възклик“, дългите – спокоен балон. */
export const balloonShapeFor = (text = '') => (text.length <= 60 ? 'shout' : 'speech');
