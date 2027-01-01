import { useEffect } from 'react';

const OPENS = 0.34, CLOSES = 0.2; // различни прагове, за да не трепти устата
const HOLD_MS = 70;               // най-кратко време в едно положение
const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Отваря и затваря устата според level() (0–1). Без level героят стои неподвижно. */
export function useLipSync(figure, level) {
  useEffect(() => {
    const element = figure.current;
    if (!level || calmMotion()) return;
    let frame = 0, open = false, changed = 0, nod = 0;
    const tick = now => {
      const loud = level();
      nod += (loud - nod) * 0.12;
      element.style.setProperty('--voice', nod.toFixed(3));
      const next = open ? loud > CLOSES : loud > OPENS;
      if (next !== open && now - changed > HOLD_MS) {
        open = next; changed = now;
        element.dataset.mouth = open ? 'open' : 'closed';
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      delete element.dataset.mouth;
      element.style.removeProperty('--voice');
    };
  }, [figure, level]);
}
