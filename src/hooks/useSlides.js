import { useEffect, useState } from 'react';

const stillByDefault = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Брояч за въртящ се банер: step расте напред и намалява назад, без край.
 *  held спира временно (напр. докато се чете), а playing е изборът на човека.
 *  Ръчната смяна започва времето отначало. */
export function useSlides({ every, held }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(() => !stillByDefault());
  const go = by => setStep(s => s + by);

  useEffect(() => {
    if (!playing || held) return undefined;
    const timer = setTimeout(() => setStep(s => s + 1), every);
    return () => clearTimeout(timer);
  }, [playing, held, every, step]);

  return { step, playing, next: () => go(1), back: () => go(-1), toggle: () => setPlaying(p => !p) };
}
