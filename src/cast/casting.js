/* Кой пита, с какво изражение и с какъв балон. Без DOM и без React. */
import { rotationAt, stretchAt, wrap } from '../lib/rotation.js';
import { COVER_MEN, COVER_WOMEN, HOSTS } from './cast.js';

const WORRY = ['страх', 'тревог', 'притесн', 'тъга', 'плач', 'безпоко', 'несигур',
  'гняв', 'ядос', 'раздразн', 'напрегн', 'конфликт', 'скандал', 'карат'];

const SIDES = ['left', 'left', 'right', 'right']; // поравно, най-много три поред
const SIDE_SEED = 1000; // страната не зависи от това кой пита
const TURN_SEED = 2000;
const SPEAKER_CYCLE = 40; // след толкова стъпки говорещите се повтарят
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

const PLACES = ['left', 'right', 'after', 'before'];

/** Заглавната картинка: героите са в кръг, мъж до жена, а камерата е в средата.
 *  Всяка стъпка я завърта с един човек – десният минава отляво и срещу него идва
 *  нов; назад е обратното. Кръгът е различен за всяко зърно, редът в actors е
 *  постоянен. */
export const coverFor = (seed, step) => {
  const [m1, m2] = [0, 1].map(i => rotationAt(COVER_MEN, seed, i));
  const [w1, w2] = [0, 1].map(i => rotationAt(COVER_WOMEN, TURN_SEED + seed, i));
  const circle = [m1, w1, m2, w2];
  const start = seed % 2; // започва с мъж или с жена отляво
  return {
    actors: circle.map((character, i) => ({ character, place: PLACES[wrap(i - start - step, circle.length)] })),
    speaker: rotationAt(SIDES, SIDE_SEED + seed, wrap(step, SPEAKER_CYCLE)),
  };
};

export function expressionFor(text = '') {
  const t = text.toLowerCase();
  return WORRY.some(k => t.includes(k)) ? 'worried' : 'calm';
}

/** Кратките реплики са „възклик“, дългите – спокоен балон. */
export const balloonShapeFor = (text = '') => (text.length <= 60 ? 'shout' : 'speech');
