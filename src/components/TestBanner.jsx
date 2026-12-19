import { useState } from 'react';
import { COVER } from '../cast/cast.js';
import { coverSpeakerFor } from '../cast/casting.js';
import { useSlides } from '../hooks/useSlides.js';
import { hyphenateLong } from '../lib/hyphenate.js';
import { rotationAt } from '../lib/rotation.js';
import { Cover } from './Cover.jsx';
import { SlideNav } from './SlideNav.jsx';
import './TestBanner.css';

const EVERY = 4500; // мс за прочитане на едно име

/** Жив банер: героите предлагат тестовете един по един в случаен ред, нов при
 *  всяко отваряне. Балонът е бутон към показания тест; докато е посочен, чака. */
export function TestBanner({ tests, onPick }) {
  const [seed] = useState(() => Math.floor(Math.random() * 1e9));
  const [held, setHeld] = useState(false);
  const { index, playing, back, next, toggle } = useSlides(tests.length, { every: EVERY, held });
  const test = rotationAt(tests, seed, index);
  return (
    <Cover {...COVER} speaker={coverSpeakerFor(seed, index)} beat={index}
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
