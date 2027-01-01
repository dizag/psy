import { VoiceSwitch } from '../components/VoiceSwitch.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { useText } from '../i18n/useText.js';
import { isSpoken } from '../voice/languages.js';
import { DOWNLOAD_MB } from '../voice/source.js';
import { useVoiceWanted } from '../voice/useVoiceWanted.js';
import './VoiceChoice.css';

/** Изборът преди теста и какво означава той. */
export function VoiceChoice() {
  const t = useText();
  const [language] = useLanguage();
  const [wanted, setWanted] = useVoiceWanted();
  if (!isSpoken(language)) return null;
  return (
    <div className="voice-choice">
      <VoiceSwitch on={wanted} onChange={setWanted} />
      <p>{wanted ? t('voice.about', { size: DOWNLOAD_MB }) : t('voice.about_without')}</p>
    </div>
  );
}
