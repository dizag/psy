import { roomParts } from './room.js';

/** Силата на гласа на водещия в момента, 0–1. */
const voiceLevel = () => roomParts()?.speaker.level() ?? 0;

/** Функцията за силата на гласа, докато водещият говори; иначе няма такава. */
export const levelDuring = activity => (activity === 'speaking' ? voiceLevel : undefined);
