import { Recognizer } from './recognizer.js';

/** Единственото място, което знае откъде идват гласът и разпознаването: „Тралала“ на същия домейн.
 *  Моделите не се копират тук; настройките и версиите им се взимат направо от там. */
const BASE = new URL('/ChromeAddonTalkBG/', globalThis.location?.href ?? 'http://localhost/').href;
const DICTATION = BASE + 'dictation/';

export const SPEECH_WORKER = BASE + 'js/worker.js';
export const SPEECH_MODEL = { threads: 1, model: 'small', tts: 'bgmtts2q' };

/** Колко се сваля първия път, закръглено. */
export const DOWNLOAD_MB = 125;

const part = name => import(/* @vite-ignore */ DICTATION + name);

/** Разпознаването и микрофонът: {engine, createMicrophone, bytes}. */
export async function loadRecognition(settings) {
  const [{ MODELS, SEGMENTER }, { MicrophoneSource }] = await Promise.all([
    part('config.js'), part('audio/microphone-source.js'),
  ]);
  const { files } = MODELS.find(m => m.id === 'small');
  return {
    engine: new Recognizer({ baseUrl: DICTATION, files, segmenter: SEGMENTER, settings }),
    createMicrophone: () => new MicrophoneSource(),
    bytes: [SEGMENTER, ...files].reduce((sum, f) => sum + f.bytes, 0),
  };
}
