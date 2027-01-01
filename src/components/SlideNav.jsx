import { useText } from '../i18n/useText.js';
import { IconButton } from './IconButton.jsx';
import { NEXT, PAUSE, PLAY, PREVIOUS } from './icons.jsx';
import './SlideNav.css';

/** Назад, пауза и напред за въртящ се банер. */
export function SlideNav({ label, playing, onBack, onToggle, onNext }) {
  const t = useText();
  return (
    <div className="slide-nav" role="group" aria-label={label}>
      <IconButton quiet icon={PREVIOUS} label={t('slides.back')} onClick={onBack} />
      <IconButton quiet icon={playing ? PAUSE : PLAY} label={t(playing ? 'slides.pause' : 'slides.play')} onClick={onToggle} />
      <IconButton quiet icon={NEXT} label={t('slides.next')} onClick={onNext} />
    </div>
  );
}
