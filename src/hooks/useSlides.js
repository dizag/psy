import { useEffect, useState } from 'react';

const stillByDefault = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Върти count кадъра в кръг. held спира временно (напр. докато се чете),
 *  а playing е изборът на човека. Ръчната смяна започва времето отначало. */
export function useSlides(count, { every, held }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !stillByDefault());
  const go = by => setIndex(i => (i + by + count) % count);

  useEffect(() => {
    if (!playing || held || count < 2) return undefined;
    const timer = setTimeout(() => setIndex(i => (i + 1) % count), every);
    return () => clearTimeout(timer);
  }, [playing, held, count, every, index]);

  return { index, playing, next: () => go(1), back: () => go(-1), toggle: () => setPlaying(p => !p) };
}
