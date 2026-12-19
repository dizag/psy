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

/** Двете водещи и фонът зад всяка от тях. Заедно са само на заглавната картинка. */
export const HOSTS = [
  { character: blondeWoman, backdrop: 'rings' },
  { character: bandanaWoman, backdrop: 'halftone' },
];

export const frameSrc = (character, expression) =>
  `visuals/${character.frames[expression] ?? character.frames.calm}.webp`;
