import { useRef } from 'react';
import { Balloon } from './Balloon.jsx';
import { Host } from './Host.jsx';
import { Panel } from './Panel.jsx';
import { useBalloonLayout } from './useBalloonLayout.js';
import './Stage.css';

const IN_FRONT = 0.1; // опашката спира пред устата, за да не покрива лицето

/** Всички рисунки гледат надясно; отдясно героят е огледален. */
const mouthOf = ({ mouth }, side) => {
  const x = mouth.x + IN_FRONT;
  return { x: side === 'right' ? 1 - x : x, y: mouth.y };
};

/** Сцената: водещият отляво или отдясно (host.side), балонът до него на същия ред.
 *  level: функция за силата на гласа (0–1), докато водещият говори.
 *  beat се сменя при всяка нова реплика. */
export function Stage({ host, expression = 'calm', shape, level, beat = 0, children }) {
  const { character, backdrop, side } = host;
  const field = useRef(null), balloon = useRef(null), person = useRef(null);
  const layout = useBalloonLayout({
    field, balloon, beat,
    host: person,
    mouth: mouthOf(character, side),
  });
  return (
    <div className="stage" data-side={side} style={{ '--ratio': character.width / character.height }}>
      <div className="stage-scene">
        <Panel ref={field} backdrop={backdrop}>
          <Host ref={person} character={character} expression={expression} level={level} />
        </Panel>
        <Balloon key={beat} ref={balloon} shape={shape} layout={layout}>{children}</Balloon>
      </div>
    </div>
  );
}
