import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';
import { isSpoken } from './sources/index.js';
import { isVoiceWanted } from './preference.js';
import { currentRoom, enterRoom, leaveRoom, subscribeRoom } from './room.js';

/** {status, progress, hearing, error} на разговора. */
export const useRoom = () => useSyncExternalStore(subscribeRoom, currentRoom);

/** Разговорът започва с екрана, ако човекът не е избрал друго, и свършва с него или при смяна на езика. */
export function useRoomWhileOpen(language, voice) {
  const enter = useEffectEvent(() => enterRoom(language, voice));
  useEffect(() => {
    if (isSpoken(language) && isVoiceWanted()) enter();
    return leaveRoom;
  }, [language]);
}
