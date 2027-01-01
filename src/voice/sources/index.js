import { ownSource } from './own.js';
import { talkbg } from './talkbg.js';

/** Откъде идват гласът и разпознаването за всеки език:
 *  {downloadMb, speech: {createWorker, model, voices}, loadRecognition(settings) → {engine, createMicrophone, bytes}}. */
const SOURCES = { bg: talkbg, en: ownSource('en'), fr: ownSource('fr') };

export const sourceFor = language => SOURCES[language] ?? null;
export const isSpoken = language => sourceFor(language) !== null;
