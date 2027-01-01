/* Кой пита, от коя страна и с какъв балон. Без DOM и без React. */
import { rotationAt, stretchAt, wrap } from '../lib/rotation.js';
import { COVER_BACKDROPS, COVER_MEN, COVER_WOMEN, HOSTS, POSES } from './cast.js';

const SIDES = ['left', 'left', 'right', 'right']; // поравно, най-много три поред
const SIDE_SEED = 1000; // страната не зависи от това кой пита
const TURN_SEED = 2000;
const POSE_SEED = 3000;
const SPEAKER_CYCLE = 40; // след толкова стъпки говорещите се повтарят
const TURN = { min: 1, max: 3 }; // колко поредни въпроса задава един водещ
const POSE = { min: 1, max: 2 }; // колко поредни въпроса остава една поза

/** Кой пита, от коя страна и в каква поза. Водещият задава от един до три въпроса и
 *  тогава идва друг. Редът е случаен, но постоянен за теста: при „Назад“ и при
 *  ново попълване въпросът е със същото лице на същото място.
 *  Позата се сменя само между въпросите, не докато водещият говори. */
export const hostFor = (testNumber, index) => {
  const turn = stretchAt(TURN_SEED + testNumber, index, TURN);
  return {
    ...rotationAt(HOSTS, testNumber, turn),
    side: rotationAt(SIDES, SIDE_SEED + testNumber, turn),
    pose: POSES[stretchAt(POSE_SEED + testNumber, index, POSE) % POSES.length],
  };
};

/** С чий глас се задава въпросът. */
export const voiceFor = (testNumber, index) => hostFor(testNumber, index).character.voice;

/** Кой стои на едно от двете места: сменя се на всяка втора стъпка. */
const turnAt = (step, offset) => wrap(Math.floor((step + offset) / 2), 2);

/** Заглавната картинка: мъжете са от едната страна, жените от другата. Всяка
 *  стъпка сменя само единия, ту отляво, ту отдясно; другият остава на място.
 *  onStage казва кой е в кадър. Фонът се сменя заедно с мъжа. Страните и първата двойка зависят от зърното. */
export const coverFor = (seed, step) => {
  const menLeft = rotationAt(SIDES, TURN_SEED + seed, 0) === 'left';
  const shift = wrap(seed, 4); // откъде започва четворката двойки
  const at = step + shift;
  const row = (characters, side, offset) => characters.map((character, i) => (
    { character, side, onStage: i === turnAt(at, offset) }));
  const menOffset = menLeft ? 0 : 1;
  const choices = COVER_BACKDROPS.get(COVER_MEN[turnAt(at, menOffset)]);
  return {
    actors: [
      ...row(menLeft ? COVER_MEN : COVER_WOMEN, 'left', 0),
      ...row(menLeft ? COVER_WOMEN : COVER_MEN, 'right', 1),
    ],
    backdrop: choices[wrap(Math.floor((at + menOffset) / 4), choices.length)],
    speaker: rotationAt(SIDES, SIDE_SEED + seed, wrap(step, SPEAKER_CYCLE)),
  };
};

/** Кратките реплики са „възклик“, дългите – спокоен балон. */
export const balloonShapeFor = (text = '') => (text.length <= 60 ? 'shout' : 'speech');
