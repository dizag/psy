import { HOTWORDS } from '../phrases/bg.js';
import { Recognizer } from '../recognizer.js';
import { BULGARIAN, hearingFile, hearingProgram, SEGMENTER } from './hearing.js';
import { createMicrophoneFactory, DICTATION, TALKBG } from './shared.js';

/** Български: гласът идва от „Тралала“, моделът за разпознаване е до приложението. */
export const talkbg = {
  downloadMb: 92, // първия път, закръглено
  speech: {
    createWorker: () => new Worker(TALKBG + 'js/worker.js', { type: 'module' }),
    model: { threads: 1, model: 'small', tts: 'bgmtts2q' },
  },
  async loadRecognition(settings) {
    const createMicrophone = await createMicrophoneFactory();
    const segmenter = hearingFile(SEGMENTER), files = BULGARIAN.map(hearingFile);
    return {
      engine: new Recognizer({
        baseUrl: DICTATION, program: hearingProgram(), segmenter, settings,
        recognizer: { kind: 'sherpa', files, hotwords: HOTWORDS.join('\n'), hotwordsScore: 1.5 },
      }),
      createMicrophone,
      bytes: [segmenter, ...files].reduce((sum, f) => sum + f.bytes, 0),
    };
  },
};
