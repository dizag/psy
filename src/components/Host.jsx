import { frameSrc } from '../cast/cast.js';
import { useText } from '../i18n/useText.js';
import { Picture } from './Picture.jsx';
import './Host.css';

/** Водещият в една неподвижна поза. */
export function Host({ ref, character, pose }) {
  const t = useText();
  return (
    <div ref={ref} className="host">
      <div className="host-figure">
        <Picture key={character.id} className="host-still" src={frameSrc(character, pose)}
          alt={t(`cast.${character.id}`)} width={character.width} height={character.height} />
      </div>
    </div>
  );
}
