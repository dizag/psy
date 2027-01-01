/* Данни за водещите. Всички рисунки гледат надясно и са с прозрачен фон
 * (scripts/build_cast.py). mouth = устата като дял от ширината/височината;
 * балонът сочи към нея. Всеки водещ има две пози във frames: calm и open,
 * същата рисунка с отворена уста (scripts/build_talk.mjs), и глас voice, който отговаря на пола и вида му;
 * кой точно е той, решава всеки език (src/voice/sources).
 * Описанията са в езиковия файл под cast.<id>. */

const blondeWoman = {
  id: 'blonde_woman',
  width: 615, height: 1100,
  mouth: { x: 0.9, y: 0.75 },
  frames: { calm: 'smile_woman', open: 'worried_woman' },
  voice: 'young_woman',
};
const bandanaWoman = {
  id: 'bandana_woman',
  width: 815, height: 1100,
  mouth: { x: 0.94, y: 0.58 },
  frames: { calm: 'calm_woman', open: 'calm_woman_talk' },
  voice: 'woman',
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
  frames: { calm: 'humph_man', open: 'humph_man_talk' },
  voice: 'man',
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

/** Позите, в които може да застане водещ. */
export const POSES = ['calm', 'open'];

export const frameSrc = (character, pose) =>
  `visuals/${character.frames[pose] ?? character.frames.calm}.webp`;

/** Всички кадри на водещите, за предварително зареждане. */
export const HOST_FRAMES = HOSTS.flatMap(({ character }) =>
  Object.keys(character.frames).map(name => frameSrc(character, name)));
