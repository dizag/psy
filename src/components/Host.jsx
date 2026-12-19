import { frameSrc } from '../cast/cast.js';

/** Водещият. expression избира кадъра; оттук ще минава и анимацията на устата. */
export function Host({ ref, character, expression }) {
  return (
    <div ref={ref} className="host">
      <img key={character.alt} src={frameSrc(character, expression)} alt={character.alt}
        width={character.width} height={character.height} />
    </div>
  );
}
