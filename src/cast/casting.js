/* Кой пита, с какво изражение и с какъв балон. Без DOM и без React. */
import { rotationAt, stretchAt } from '../lib/rotation.js';
import { COVER_COUPLES, HOSTS } from './cast.js';

const WORRY = ['страх', 'тревог', 'притесн', 'тъга', 'плач', 'безпоко', 'несигур',
  'гняв', 'ядос', 'раздразн', 'напрегн', 'конфликт', 'скандал', 'карат'];

const SIDES = ['left', 'left', 'right', 'right']; // поравно, най-много три поред
const SIDE_SEED = 1000; // страната не зависи от това кой пита
const TURN_SEED = 2000;
const TURN = { min: 1, max: 3 }; // колко поредни въпроса задава един водещ

/** Кой пита и от коя страна. Водещият задава от един до три въпроса и
 *  тогава идва друг. Редът е случаен, но постоянен за теста: при „Назад“ и при
 *  ново попълване въпросът е със същото лице на същото място. */
export const hostFor = (testNumber, index) => {
  const turn = stretchAt(TURN_SEED + testNumber, index, TURN);
  return {
    ...rotationAt(HOSTS, testNumber, turn),
    side: rotationAt(SIDES, SIDE_SEED + testNumber, turn),
  };
};

/** Кои двама са на заглавната картинка на дадената стъпка, кой къде стои и кой
 *  говори. На всяка стъпка поне единият е нов. */
export const coverFor = (seed, step) => {
  const [man, woman] = rotationAt(COVER_COUPLES, seed, step);
  const manIsLeft = rotationAt(SIDES, TURN_SEED + seed, step) === 'left';
  return {
    left: manIsLeft ? man : woman,
    right: manIsLeft ? woman : man,
    speaker: rotationAt(SIDES, SIDE_SEED + seed, step),
  };
};

export function expressionFor(text = '') {
  const t = text.toLowerCase();
  return WORRY.some(k => t.includes(k)) ? 'worried' : 'calm';
}

/** Кратките реплики са „възклик“, дългите – спокоен балон. */
export const balloonShapeFor = (text = '') => (text.length <= 60 ? 'shout' : 'speech');
