import { useRef } from 'react';
import { Balloon } from './Balloon.jsx';
import { Host } from './Host.jsx';
import { Panel } from './Panel.jsx';
import { useBalloonLayout } from './useBalloonLayout.js';
import './Cover.css';

const IN_FRONT = 0.1; // опашката спира пред устата

/** Заглавната картинка: двете водещи една срещу друга, балонът е между тях.
 *  Говори лявата; дясната е огледална, защото всички рисунки гледат надясно. */
export function Cover({ left, right, backdrop, children }) {
  const field = useRef(null), balloon = useRef(null), speaker = useRef(null);
  const layout = useBalloonLayout({
    field, balloon, host: speaker,
    mouth: { x: left.mouth.x + IN_FRONT, y: left.mouth.y },
  });
  return (
    <div className="cover" style={{
      '--left-ratio': left.width / left.height,
      '--right-ratio': right.width / right.height,
    }}>
      <div className="cover-scene">
        <Panel ref={field} backdrop={backdrop}>
          <Host ref={speaker} character={left} expression="calm" />
          <Host character={right} expression="calm" />
        </Panel>
        <Balloon ref={balloon} shape="shout" layout={layout}>{children}</Balloon>
      </div>
    </div>
  );
}
