import { useRef } from 'react';
import { Balloon } from './Balloon.jsx';
import { Host } from './Host.jsx';
import { Panel } from './Panel.jsx';
import { useBalloonLayout } from './useBalloonLayout.js';
import './Cover.css';

const IN_FRONT = 0.1; // опашката спира пред устата
const ratioOf = ({ width, height }) => width / height;

/** Заглавната картинка: двама герои един срещу друг, балонът е между тях, а
 *  footer – под него. actors са всички герои с място: 'left' и 'right' се
 *  виждат, 'before' и 'after' чакат извън кадър. Редът им трябва да е постоянен,
 *  за да се плъзгат при завъртане на камерата. step се сменя при всяка реплика. */
export function Cover({ actors, backdrop, speaker, step, footer, children }) {
  const field = useRef(null), balloon = useRef(null);
  const leftSeat = useRef(null), rightSeat = useRef(null);
  const at = place => actors.find(a => a.place === place).character;
  const isLeft = speaker === 'left';
  const { mouth } = at(speaker);
  const x = mouth.x + IN_FRONT;
  // Мери се мястото, а не героят: той още пътува натам.
  const layout = useBalloonLayout({
    field, balloon, beat: step,
    host: isLeft ? leftSeat : rightSeat,
    mouth: { x: isLeft ? x : 1 - x, y: mouth.y }, // десният е огледален
  });
  return (
    <div className="cover" data-speaker={speaker} style={{
      '--left-ratio': ratioOf(at('left')),
      '--right-ratio': ratioOf(at('right')),
      '--step': step,
    }}>
      <div className="cover-scene">
        <Panel ref={field} backdrop={backdrop}>
          <div ref={leftSeat} className="cover-place" data-place="left" style={{ '--ratio': ratioOf(at('left')) }} />
          <div ref={rightSeat} className="cover-place" data-place="right" style={{ '--ratio': ratioOf(at('right')) }} />
          {actors.map(({ character, place }) => (
            <div key={character.alt} className="cover-place cover-actor" data-place={place}
              style={{ '--ratio': ratioOf(character) }}>
              <Host character={character} expression="calm" />
            </div>
          ))}
        </Panel>
        <Balloon key={step} ref={balloon} shape="shout" layout={layout}>{children}</Balloon>
        {footer && <div className="cover-footer">{footer}</div>}
      </div>
    </div>
  );
}
