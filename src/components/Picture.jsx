import { useState } from 'react';
import { LoadingDots } from './LoadingDots.jsx';
import './Picture.css';

/** Картинка, която се появява плавно, щом се зареди; дотогава на мястото ѝ има знак.
 *  Ако не се зареди, остава описанието ѝ. */
export function Picture({ className = '', ...image }) {
  const [waiting, setWaiting] = useState(true);
  const settle = () => setWaiting(false);
  return (
    <>
      <img className={`picture ${className}`.trim()} data-waiting={waiting || undefined} {...image}
        ref={img => { if (img?.complete) settle(); }} onLoad={settle} onError={settle} />
      {waiting && <span className="picture-wait"><LoadingDots /></span>}
    </>
  );
}
