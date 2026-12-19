import { useText } from '../i18n/useText.js';
import './SlideNav.css';

const ICONS = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  pause: 'M9 6v12M15 6v12',
  play: 'M8 5.5v13l10-6.5z',
};

function IconButton({ icon, label, onClick }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true" data-icon={icon}><path d={ICONS[icon]} /></svg>
    </button>
  );
}

/** Назад, пауза и напред за въртящ се банер. */
export function SlideNav({ label, playing, onBack, onToggle, onNext }) {
  const t = useText();
  return (
    <div className="slide-nav" role="group" aria-label={label}>
      <IconButton icon="back" label={t('slides.back')} onClick={onBack} />
      <IconButton icon={playing ? 'pause' : 'play'} label={t(playing ? 'slides.pause' : 'slides.play')} onClick={onToggle} />
      <IconButton icon="next" label={t('slides.next')} onClick={onNext} />
    </div>
  );
}
