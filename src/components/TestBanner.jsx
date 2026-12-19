import { SHOW_BACKDROPS } from '../hooks/useTestShow.js';
import { useText } from '../i18n/useText.js';
import { hyphenateLong } from '../lib/hyphenate.js';
import { Cover } from './Cover.jsx';
import { SlideNav } from './SlideNav.jsx';
import './TestBanner.css';

/** Жив банер: героите предлагат тестовете и се сменят един по един. show идва от
 *  useTestShow. Балонът е бутон към показания тест; докато е посочен, чака. */
export function TestBanner({ show, onPick }) {
  const t = useText();
  const { test, cover, slides, hold } = show;
  return (
    <Cover {...cover} backdrops={SHOW_BACKDROPS} step={slides.step}
      footer={<SlideNav label={t('banner.nav')} playing={slides.playing}
        onBack={slides.back} onToggle={slides.toggle} onNext={slides.next} />}>
      <button type="button" className="banner-pick" onClick={() => onPick(test)}
        onPointerEnter={e => hold(e.pointerType === 'mouse')} onPointerLeave={() => hold(false)}
        onFocus={() => hold(true)} onBlur={() => hold(false)}>
        <strong>{hyphenateLong(test.title)}</strong>
        <span>{t('banner.start')}</span>
      </button>
    </Cover>
  );
}
