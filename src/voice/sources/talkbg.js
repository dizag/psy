import { HOTWORDS } from '../phrases/bg.js';
import { Recognizer } from '../recognizer.js';
import { createMicrophoneFactory, DICTATION, part, TALKBG } from './shared.js';

/** Български: гласът и разпознаването на „Тралала“; версиите на моделите се взимат направо от там. */
export const talkbg = {
  downloadMb: 125, // първия път, закръглено
  speech: {
    createWorker: () => new Worker(TALKBG + 'js/worker.js', { type: 'module' }),
    model: { threads: 1, model: 'small', tts: 'bgmtts2q' },
  },
  async loadRecognition(settings) {
    const [{ MODELS, SEGMENTER }, createMicrophone] = await Promise.all([part('config.js'), createMicrophoneFactory()]);
    const { files } = MODELS.find(m => m.id === 'small');
    return {
      engine: new Recognizer({
        baseUrl: DICTATION, segmenter: SEGMENTER, settings,
        recognizer: { kind: 'sherpa', files, hotwords: HOTWORDS.join('\n'), hotwordsScore: 1.5 },
      }),
      createMicrophone,
      bytes: [SEGMENTER, ...files].reduce((sum, f) => sum + f.bytes, 0),
    };
  },
};
