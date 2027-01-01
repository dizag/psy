import { useRef } from 'react';
import { mouthOf, ratioOf } from '../cast/mouth.js';
import { BackdropFade } from './BackdropFade.jsx';
import { Balloon } from './Balloon.jsx';
import { Host } from './Host.jsx';
import { Panel } from './Panel.jsx';
import { useBalloonLayout } from './useBalloonLayout.js';
import './Cover.css';

/** Заглавната картинка: двама герои един срещу друг, балонът е между тях, а
 *  footer – под него. actors са всички герои със страна ('left' | 'right') и
 *  onStage; от всяка страна в кадър е точно един, другите чакат зад ръба.
 *  backdrop е един от backdrops.
 *  step се сменя при всяка реплика. */
export function Cover({ actors, backdrops, backdrop, speaker, step, footer, children }) {
  const field = useRef(null), balloon = useRef(null), speaking = useRef(null);
  const at = side => actors.find(a => a.onStage && a.side === side).character;
  const layout = useBalloonLayout({
    field, balloon, host: speaking, beat: step,
    mouth: mouthOf(at(speaker), speaker),
  });
  return (
    <div className="cover" data-speaker={speaker} style={{
      '--left-ratio': ratioOf(at('left')),
      '--right-ratio': ratioOf(at('right')),
    }}>
      <div className="cover-scene">
        <Panel ref={field}>
          <BackdropFade names={backdrops} current={backdrop} />
          {actors.map(({ character, side, onStage }) => (
            <div key={character.id} ref={onStage && side === speaker ? speaking : null}
              className="cover-actor" data-side={side} data-on-stage={onStage}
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
