import { VoiceBar } from '../components/VoiceBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { isSpoken } from '../voice/languages.js';
import { setVoiceWanted } from '../voice/preference.js';
import { enterRoom, leaveRoom } from '../voice/room.js';
import { useRoom } from '../voice/useRoom.js';

const start = () => { setVoiceWanted(true); enterRoom(); };
const stop = () => { setVoiceWanted(false); leaveRoom(); };

/** Свързва лентата с разговора. talk = {activity, heard, repeat} от екрана.
 *  canTap: на екрана има отговори за натискане. Включването и спирането са и избор за следващите тестове. */
export function VoiceControls({ talk, canTap = false }) {
  const room = useRoom();
  const [language] = useLanguage();
  if (!isSpoken(language)) return null;
  return <VoiceBar {...room} canTap={canTap} activity={talk.activity} heard={talk.heard}
    onStart={start} onStop={stop} onRepeat={talk.repeat} />;
}
