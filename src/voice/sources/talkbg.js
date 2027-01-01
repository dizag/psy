import { HOTWORDS } from '../phrases/bg.js';
import { BULGARIAN, hearingFile } from './hearing.js';
import { openRecognition } from './recognition.js';
import { TALKBG } from './shared.js';

/** Гласът на всеки водещ; variants[0].pitch го повишава. */
const VOICES = {
  young_woman: { voice: 'woman3', variants: [{ pitch: 1.16 }] },
  woman: { voice: 'woman2' },
  man: { voice: 'man2' },
};

/** Български: гласът идва от „Тралала“, моделът за разпознаване е до приложението. */
export const talkbg = {
  downloadMb: 92, // първия път, закръглено
  speech: {
    createWorker: () => new Worker(TALKBG + 'js/worker.js', { type: 'module' }),
    model: { threads: 1, model: 'small', tts: 'bgmtts2q' },
    voices: VOICES,
  },
  loadRecognition: settings => openRecognition(settings, {
    kind: 'sherpa', files: BULGARIAN.map(hearingFile), hotwords: HOTWORDS.join('\n'), hotwordsScore: 1.5,
  }),
};
