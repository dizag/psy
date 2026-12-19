import { useRef } from 'react';
import { Balloon } from './Balloon.jsx';
import { Host } from './Host.jsx';
import { Panel } from './Panel.jsx';
import { useBalloonLayout } from './useBalloonLayout.js';
import './Cover.css';

const IN_FRONT = 0.1; // опашката спира пред устата

/** Заглавната картинка: двама герои един срещу друг, балонът е между тях, а
 *  footer – под него. Говори speaker ('left' | 'right'); beat се сменя при
 *  всяка нова реплика. Десният е огледален, защото всички рисунки гледат надясно. */
export function Cover({ left, right, backdrop, speaker = 'left', beat = 0, footer, children }) {
  const field = useRef(null), balloon = useRef(null);
  const leftHost = useRef(null), rightHost = useRef(null);
  const isLeft = speaker === 'left';
  const { mouth } = isLeft ? left : right;
  const x = mouth.x + IN_FRONT;
  const layout = useBalloonLayout({
    field, balloon, beat,
    host: isLeft ? leftHost : rightHost,
    mouth: { x: isLeft ? x : 1 - x, y: mouth.y },
  });
  return (
    <div className="cover" data-speaker={speaker} style={{
      '--left-ratio': left.width / left.height,
      '--right-ratio': right.width / right.height,
    }}>
      <div className="cover-scene">
        <Panel ref={field} backdrop={backdrop}>
          <Host ref={leftHost} character={left} expression="calm" />
          <Host ref={rightHost} character={right} expression="calm" />
        </Panel>
        <Balloon key={beat} ref={balloon} shape="shout" layout={layout}>{children}</Balloon>
        {footer && <div className="cover-footer">{footer}</div>}
      </div>
    </div>
  );
}
