import { useText } from '../i18n/useText.js';
import { MICROPHONE, TAP } from './icons.jsx';
import './VoiceSwitch.css';

/** Избор как се попълва тестът: с разговор или само с натискане. */
export function VoiceSwitch({ on, onChange }) {
  const t = useText();
  const option = (value, icon, label) => (
    <button type="button" aria-pressed={on === value} onClick={() => onChange(value)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>{label}
    </button>
  );
  return (
    <div className="voice-switch" role="group" aria-label={t('voice.choice')}>
      {option(true, MICROPHONE, t('voice.with'))}
      {option(false, TAP, t('voice.without'))}
    </div>
  );
}
