import './TitleBalloon.css';

/** Заглавие в малък балон със стрелка наляво. */
export function TitleBalloon({ children }) {
  return (
    <h2 className="title-balloon">
      <svg viewBox="0 0 34 30" aria-hidden="true"><path d="M34 4Q20 12 3 25Q22 25 34 20" /></svg>
      {children}
    </h2>
  );
}
