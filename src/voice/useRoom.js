import { useEffect, useSyncExternalStore } from 'react';
import { isSpoken } from './sources/index.js';
import { isVoiceWanted } from './preference.js';
import { currentRoom, enterRoom, leaveRoom, subscribeRoom } from './room.js';

/** {status, progress, error} на разговора. */
export const useRoom = () => useSyncExternalStore(subscribeRoom, currentRoom);

/** Разговорът започва с екрана, ако човекът не е избрал друго, и свършва с него или при смяна на езика. */
export function useRoomWhileOpen(language) {
  useEffect(() => {
    if (isSpoken(language) && isVoiceWanted()) enterRoom(language);
    return leaveRoom;
  }, [language]);
}
