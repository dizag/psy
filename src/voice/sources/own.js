import { besideApp } from './address.js';
import FILES from './own.files.json' with { type: 'json' };
import { openRecognition } from './recognition.js';
import { TALKBG } from './shared.js';

const BASE = besideApp('speech/');
const ORT = TALKBG + 'vendor/ort-1.20.1/';

/** Гласът на всеки водещ: кой модел, кой говорещ в него и колко висок. */
const VOICES = {
  en: { young_woman: { model: 'all', speaker: 85 }, woman: { model: 'all', speaker: 75 }, man: { model: 'all', speaker: 145 } },
  fr: { young_woman: { model: 'woman', pitch: 1.08 }, woman: { model: 'woman', pitch: 0.92 }, man: { model: 'man', speaker: 1 } },
};

/** Малките модели до приложението (public/speech, прави ги scripts/build_speech.mjs):
 *  глас Piper и разпознаване TinyASR. */
export function ownSource(language) {
  const { shared, [language]: own } = FILES;
  const file = ({ name, ...rest }) => ({ url: BASE + name, ...rest });
  return {
    downloadMb: own.downloadMb,
    speech: {
      createWorker: () => new Worker(new URL('../piper/piper.worker.js', import.meta.url), { type: 'module' }),
      model: {
        runtimeUrl: ORT, espeakUrl: BASE + shared.espeak.name,
        espeakVoice: own.espeakVoice, espeakData: file(own.espeakData), models: own.models.map(({ name, phonemes, weights }) => (
          { name, phonemes: file(phonemes), weights: file(weights) })),
      },
      voices: VOICES[language],
    },
    loadRecognition: settings => openRecognition(settings, {
      kind: 'tiny', language,
      files: { program: file(shared.ears), detector: file(shared.detector), model: file(own.ears), leadIn: file(own.leadIn) },
    }),
  };
}
