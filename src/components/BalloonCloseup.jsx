import './BalloonCloseup.css';

// Няколко едри вълни с остри върхове навън, различни горе и долу. Разтягат се по ширина.
const TOP = 'M-10 40V22Q20 34 62 12Q110 30 168 4Q222 27 281 8Q330 32 372 15Q392 26 410 24V40';
const BOTTOM = 'M-10 0V14Q30 4 88 30Q140 10 196 36Q250 12 318 28Q356 8 410 20V0';

function Edge({ d }) {
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Балон в едър план за дълъг текст: ръбът се вижда горе и долу, а отстрани
 *  балонът излиза извън рамката (Tray) и тя го изрязва. */
export function BalloonCloseup({ children }) {
  return (
    <div className="balloon-closeup">
      <Edge d={TOP} />
      <div className="balloon-closeup-text">{children}</div>
      <Edge d={BOTTOM} />
    </div>
  );
}
