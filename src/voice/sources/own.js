import { Recognizer } from '../recognizer.js';
import FILES from './own.files.json';
import { hearingFile, hearingProgram, SEGMENTER } from './hearing.js';
import { createMicrophoneFactory, DICTATION, TALKBG } from './shared.js';

const BASE = new URL('speech/', globalThis.document?.baseURI ?? 'http://localhost/').href;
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
    async loadRecognition(settings) {
      const createMicrophone = await createMicrophoneFactory();
      const segmenter = hearingFile(SEGMENTER);
      const files = { program: file(shared.ears), detector: file(shared.detector), model: file(own.ears), leadIn: file(own.leadIn) };
      return {
        engine: new Recognizer({
          baseUrl: DICTATION, program: hearingProgram(), segmenter, settings,
          recognizer: { kind: 'tiny', language, files },
        }),
        createMicrophone,
        bytes: [segmenter, ...Object.values(files)].reduce((sum, f) => sum + f.bytes, 0),
      };
    },
  };
}
