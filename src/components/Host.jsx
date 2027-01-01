import { useRef } from 'react';
import { frameSrc } from '../cast/cast.js';
import { useText } from '../i18n/useText.js';
import { Picture } from './Picture.jsx';
import { useLipSync } from './useLipSync.js';
import './Host.css';

/** Водещият. expression избира кадъра; level дава силата на гласа, докато говори. */
export function Host({ ref, character, expression, level }) {
  const t = useText();
  const figure = useRef(null);
  useLipSync(figure, level);
  const size = { width: character.width, height: character.height };
  return (
    <div ref={ref} className="host">
      <div ref={figure} className="host-figure">
        <Picture key={character.id} className="host-still" src={frameSrc(character, level ? 'calm' : expression)}
          alt={t(`cast.${character.id}`)} {...size} />
        {level && <img className="host-talk" src={frameSrc(character, 'talk')} alt="" {...size} />}
      </div>
    </div>
  );
}
