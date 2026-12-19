import './TitleBalloon.css';

/** Заглавие в малък балон. Стои от страната на говорещия над него (side: left или
 *  right), а стрелката сочи нагоре към него. */
export function TitleBalloon({ side = 'left', children }) {
  return (
    <h2 className="title-balloon" data-side={side}>
      <svg viewBox="0 0 34 26" aria-hidden="true"><path d="M12 26Q10 12 3 2Q22 9 32 26" /></svg>
      {children}
    </h2>
  );
}
