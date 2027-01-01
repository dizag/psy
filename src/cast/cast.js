/* Данни за водещите. Всички рисунки гледат надясно и са с прозрачен фон
 * (scripts/build_cast.py). mouth = устата като дял от ширината/височината;
 * балонът сочи към нея. Кадърът talk е същата поза с отворена уста; който го има,
 * може да води разговор на глас, с гласа voice.
 * Описанията са в езиковия файл под cast.<id>. */

const blondeWoman = {
  id: 'blonde_woman',
  width: 615, height: 1100,
  mouth: { x: 0.9, y: 0.75 },
  frames: { calm: 'smile_woman', worried: 'worried_woman', talk: 'worried_woman' }, // еднакъв кадър, различна уста
  voice: 'woman',
};
const bandanaWoman = {
  id: 'bandana_woman',
  width: 815, height: 1100,
  mouth: { x: 0.94, y: 0.58 },
  frames: { calm: 'calm_woman', talk: 'calm_woman_talk' },
  voice: 'woman2',
};

const blondMan = {
  id: 'blond_man',
  width: 920, height: 1100,
  mouth: { x: 0.9, y: 0.77 },
  frames: { calm: 'surprised_man' },
};

const humphMan = {
  id: 'humph_man',
  width: 889, height: 1100,
  mouth: { x: 0.87, y: 0.665 },
  frames: { calm: 'humph_man' },
};

/** Героите на заглавната картинка. Русият мъж не води тестове. */
export const COVER_MEN = [blondMan, humphMan];
export const COVER_WOMEN = [bandanaWoman, blondeWoman];

/** Фоновете на заглавната картинка вървят с мъжа; при няколко се редуват. */
export const COVER_BACKDROPS = new Map([
  [blondMan, ['rings', 'halftone']],
  [humphMan, ['rays']],
]);

/** Водещите на тестовете; всеки винаги е на своя фон. */
export const HOSTS = [
  { character: blondeWoman, backdrop: 'rings' },
  { character: bandanaWoman, backdrop: 'halftone' },
  { character: humphMan, backdrop: 'rays' },
];

export const frameSrc = (character, expression) =>
  `visuals/${character.frames[expression] ?? character.frames.calm}.webp`;

/** Всички кадри на водещите, за предварително зареждане. */
export const HOST_FRAMES = HOSTS.flatMap(({ character }) =>
  Object.keys(character.frames).map(name => frameSrc(character, name)));
