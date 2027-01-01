import { besideApp } from './address.js';
import FILES from './own.files.json';
import { openRecognition } from './recognition.js';
import { TALKBG } from './shared.js';

const BASE = besideApp('speech/');
const ORT = TALKBG + 'vendor/ort-1.20.1/';

/** Един глас на език; водещите се различават по височината му. */
const PITCHES = { woman: 1, woman2: 0.93 };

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
        runtimeUrl: ORT, espeakUrl: BASE + shared.espeak.name, pitches: PITCHES,
        espeakVoice: own.espeakVoice, espeakData: file(own.espeakData), phonemes: file(own.phonemes), voice: file(own.voice),
      },
    },
    loadRecognition: settings => openRecognition(settings, {
      kind: 'tiny', language,
      files: { program: file(shared.ears), detector: file(shared.detector), model: file(own.ears), leadIn: file(own.leadIn) },
    }),
  };
}
