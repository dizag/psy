import { useLayoutEffect, useState } from 'react';

/** Измерва балона и къде е устата на говорещия спрямо него.
 *  Ползва offset* – те не се влияят от текущите CSS преходи. */
export function useBalloonLayout({ field, balloon, host, mouth, beat }) {
  const [layout, setLayout] = useState(null);
  useLayoutEffect(() => {
    const measure = () => {
      const f = field.current, b = balloon.current, h = host.current;
      if (!f || !b || !h) return;
      setLayout({
        width: b.offsetWidth,
        height: b.offsetHeight,
        target: {
          x: f.offsetLeft + f.clientLeft + h.offsetLeft + mouth.x * h.offsetWidth - b.offsetLeft,
          y: f.offsetTop + f.clientTop + h.offsetTop + mouth.y * h.offsetHeight - b.offsetTop,
        },
      });
    };
    measure(); // преди първото рисуване, за да няма текст без балон
    const ro = new ResizeObserver(measure);
    ro.observe(field.current);
    ro.observe(balloon.current);
    return () => ro.disconnect();
  }, [field, balloon, host, mouth.x, mouth.y, beat]);
  return layout;
}
