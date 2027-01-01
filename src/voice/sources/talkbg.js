import { HOTWORDS } from '../phrases/bg.js';
import { BULGARIAN, hearingFile } from './hearing.js';
import { openRecognition } from './recognition.js';
import { TALKBG } from './shared.js';

/** Български: гласът идва от „Тралала“, моделът за разпознаване е до приложението. */
export const talkbg = {
  downloadMb: 92, // първия път, закръглено
  speech: {
    createWorker: () => new Worker(TALKBG + 'js/worker.js', { type: 'module' }),
    model: { threads: 1, model: 'small', tts: 'bgmtts2q' },
    voices: { young_woman: 'woman3', woman: 'woman2', man: 'man2' },
  },
  loadRecognition: settings => openRecognition(settings, {
    kind: 'sherpa', files: BULGARIAN.map(hearingFile), hotwords: HOTWORDS.join('\n'), hotwordsScore: 1.5,
  }),
};
