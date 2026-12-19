import { useState } from 'react';
import { COVER_BACKDROPS } from '../cast/cast.js';
import { coverFor } from '../cast/casting.js';
import { useSlides } from '../hooks/useSlides.js';
import { hyphenateLong } from '../lib/hyphenate.js';
import { rotationAt, wrap } from '../lib/rotation.js';
import { Cover } from './Cover.jsx';
import { SlideNav } from './SlideNav.jsx';
import './TestBanner.css';

const BACKDROPS = [...COVER_BACKDROPS.values()].flat();
const EVERY = 4500; // мс за прочитане на едно име

/** Жив банер: героите предлагат тестовете един по един в случаен ред, нов при всяко
 *  отваряне, и се сменят един по един. Балонът е бутон към показания тест; докато е посочен, чака. */
export function TestBanner({ tests, onPick }) {
  const [seed] = useState(() => Math.floor(Math.random() * 1e9));
  const [held, setHeld] = useState(false);
  const { step, playing, back, next, toggle } = useSlides({ every: EVERY, held });
  const test = rotationAt(tests, seed, wrap(step, tests.length));
  return (
    <Cover {...coverFor(seed, step)} backdrops={BACKDROPS} step={step}
      footer={<SlideNav label="Смяна на теста в банера" playing={playing} onBack={back} onToggle={toggle} onNext={next} />}>
      <button type="button" className="banner-pick" onClick={() => onPick(test)}
        onPointerEnter={e => setHeld(e.pointerType === 'mouse')} onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <strong>{hyphenateLong(test.title)}</strong>
        <span>Започни теста</span>
      </button>
    </Cover>
  );
}
