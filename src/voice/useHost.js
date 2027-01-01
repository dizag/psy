import { leadFor } from '../cast/casting.js';
import { useRoom } from './useRoom.js';

/** Водещият на стъпка index: при разговор един до края, иначе се сменят. */
export function useHost(testNumber, index) {
  const spoken = useRoom().status === 'on';
  return { spoken, host: leadFor(testNumber, index, spoken) };
}
