import { useState } from 'react';
import { COVER_BACKDROPS } from '../cast/cast.js';
import { coverFor } from '../cast/casting.js';
import { rotationAt, wrap } from '../lib/rotation.js';
import { useSlides } from './useSlides.js';

const EVERY = 4500; // мс за прочитане на едно име

/** Всички фонове, които представянето може да покаже. */
export const SHOW_BACKDROPS = [...COVER_BACKDROPS.values()].flat();

/** Представяне на тестовете един по един, в случаен ред, нов при всяко отваряне.
 *  cover е сцената за текущия тест, а slides и hold управляват смяната. */
export function useTestShow(tests) {
  const [seed] = useState(() => Math.floor(Math.random() * 1e9));
  const [held, hold] = useState(false);
  const slides = useSlides({ every: EVERY, held });
  return {
    test: rotationAt(tests, seed, wrap(slides.step, tests.length)),
    cover: coverFor(seed, slides.step),
    slides,
    hold,
  };
}
