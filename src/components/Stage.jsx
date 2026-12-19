import { useRef } from 'react';
import { Balloon } from './Balloon.jsx';
import { Host } from './Host.jsx';
import { Panel } from './Panel.jsx';
import { useBalloonLayout } from './useBalloonLayout.js';
import './Stage.css';

const IN_FRONT = 0.1; // опашката спира пред устата, за да не покрива лицето

/** Сцената: водещият отляво, балонът до него на същия ред.
 *  beat се сменя при всяка нова реплика. */
export function Stage({ host, expression = 'calm', shape, beat = 0, children }) {
  const { character, backdrop } = host;
  const field = useRef(null), balloon = useRef(null), person = useRef(null);
  const layout = useBalloonLayout({
    field, balloon, beat,
    host: person,
    mouth: { x: character.mouth.x + IN_FRONT, y: character.mouth.y },
  });
  return (
    <div className="stage" style={{ '--ratio': character.width / character.height }}>
      <div className="stage-scene">
        <Panel ref={field} backdrop={backdrop}>
          <Host ref={person} character={character} expression={expression} />
        </Panel>
        <Balloon key={beat} ref={balloon} shape={shape} layout={layout}>{children}</Balloon>
      </div>
    </div>
  );
}
