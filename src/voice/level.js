import { roomParts } from './room.js';

/** Силата на гласа на водещия в момента, 0–1. */
export const voiceLevel = () => roomParts()?.speaker.level() ?? 0;
