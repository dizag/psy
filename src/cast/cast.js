/* Данни за водещите. Всички рисунки гледат надясно и са с прозрачен фон
 * (scripts/build_cast.py). mouth = устата като дял от ширината/височината;
 * балонът сочи към нея, а бъдещата анимация ще сменя кадрите там. */

const blondeWoman = {
  alt: 'Руса жена',
  width: 615, height: 1100,
  mouth: { x: 0.9, y: 0.75 },
  frames: { calm: 'smile_woman', worried: 'worried_woman' }, // еднакъв кадър, различна уста
};
const bandanaWoman = {
  alt: 'Тъмнокоса жена с червена кърпа на точки',
  width: 815, height: 1100,
  mouth: { x: 0.94, y: 0.58 },
  frames: { calm: 'calm_woman' },
};

const blondMan = {
  alt: 'Рус мъж',
  width: 920, height: 1100,
  mouth: { x: 0.9, y: 0.77 },
  frames: { calm: 'surprised_man' },
};

const humphMan = {
  alt: 'Усмихнат мъж, подпрял глава на ръцете си',
  width: 889, height: 1100,
  mouth: { x: 0.87, y: 0.665 },
  frames: { calm: 'humph_man' },
};

/** Двойките на заглавната картинка: винаги мъж и жена. Русият мъж не води тестове. */
export const COVER_COUPLES = [blondMan, humphMan].flatMap(man =>
  [bandanaWoman, blondeWoman].map(woman => [man, woman]));

/** Водещите на тестовете; всеки винаги е на своя фон. */
export const HOSTS = [
  { character: blondeWoman, backdrop: 'rings' },
  { character: bandanaWoman, backdrop: 'halftone' },
  { character: humphMan, backdrop: 'rays' },
];

export const frameSrc = (character, expression) =>
  `visuals/${character.frames[expression] ?? character.frames.calm}.webp`;

/** Кадрите от заглавната картинка, за предварително зареждане. */
export const COVER_FRAMES = [...new Set(COVER_COUPLES.flat())].map(c => frameSrc(c, 'calm'));

/** Всички кадри на водещите, за предварително зареждане. */
export const HOST_FRAMES = HOSTS.flatMap(({ character }) =>
  Object.keys(character.frames).map(name => frameSrc(character, name)));
