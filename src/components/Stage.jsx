import { useRef } from 'react';
import { mouthOf, ratioOf } from '../cast/mouth.js';
import { Balloon } from './Balloon.jsx';
import { Host } from './Host.jsx';
import { Panel } from './Panel.jsx';
import { useBalloonLayout } from './useBalloonLayout.js';
import './Stage.css';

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
    <div className="stage" data-side={side} style={{ '--ratio': ratioOf(character) }}>
      <div className="stage-scene">
        <Panel ref={field} backdrop={backdrop}>
          <Host ref={person} character={character} expression={expression} level={level} />
        </Panel>
        <Balloon key={beat} ref={balloon} shape={shape} layout={layout}>{children}</Balloon>
      </div>
    </div>
  );
}
