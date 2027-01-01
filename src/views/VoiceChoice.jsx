import { VoiceSwitch } from '../components/VoiceSwitch.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { useText } from '../i18n/useText.js';
import { sourceFor } from '../voice/sources/index.js';
import { useVoiceWanted } from '../voice/useVoiceWanted.js';
import './VoiceChoice.css';

/** Изборът преди теста и какво означава той. */
export function VoiceChoice() {
  const t = useText();
  const [language] = useLanguage();
  const [wanted, setWanted] = useVoiceWanted();
  const source = sourceFor(language);
  if (!source) return null;
  return (
    <div className="voice-choice">
      <VoiceSwitch on={wanted} onChange={setWanted} />
      <p>{wanted ? t('voice.about', { size: source.downloadMb }) : t('voice.about_without')}</p>
    </div>
  );
}
