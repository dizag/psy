import { useEffect } from 'react';

const OPENS = 0.3, CLOSES = 0.16; // различни прагове, за да не трепти устата
const SMOOTH_MS = 120;            // отделните срички не се броят
const HOLD_MS = 450;              // най-кратко време в едно положение: комикс, а не филм
const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Отваря и затваря устата според level() (0–1). Без level героят стои неподвижно. */
export function useLipSync(figure, level) {
  useEffect(() => {
    const element = figure.current;
    if (!level || calmMotion()) return;
    let frame = 0, open = false, changed = 0, before = 0, loud = 0;
    const tick = now => {
      loud += (level() - loud) * (1 - Math.exp((before - now) / SMOOTH_MS));
      before = now;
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
    };
  }, [figure, level]);
}
