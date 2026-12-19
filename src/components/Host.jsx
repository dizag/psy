import { frameSrc } from '../cast/cast.js';
import { useText } from '../i18n/useText.js';

/** Водещият. expression избира кадъра; оттук ще минава и анимацията на устата. */
export function Host({ ref, character, expression }) {
  const t = useText();
  return (
    <div ref={ref} className="host">
      <img key={character.id} src={frameSrc(character, expression)} alt={t(`cast.${character.id}`)}
        width={character.width} height={character.height} />
    </div>
  );
}
