import { VoiceBar } from '../components/VoiceBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { isSpoken } from '../voice/sources/index.js';
import { setVoiceWanted } from '../voice/preference.js';
import { enterRoom, leaveRoom } from '../voice/room.js';
import { useRoom } from '../voice/useRoom.js';

const stop = () => { setVoiceWanted(false); leaveRoom(); };

/** Свързва лентата с разговора. talk = {activity, heard, repeat} от екрана.
 *  canTap: на екрана има отговори за натискане. Включването и спирането са и избор за следващите тестове. */
export function VoiceControls({ talk, canTap = false }) {
  const room = useRoom();
  const [language] = useLanguage();
  if (!isSpoken(language)) return null;
  return <VoiceBar {...room} canTap={canTap} activity={talk.activity} heard={talk.heard}
    onStart={() => { setVoiceWanted(true); enterRoom(language); }} onStop={stop} onRepeat={talk.repeat} />;
}
