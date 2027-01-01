/** Езиците, за които има глас и разпознаване. */
const SPOKEN = new Set(['bg']);
export const isSpoken = language => SPOKEN.has(language);
