import { Recognizer } from '../recognizer.js';
import { hearingFile, hearingProgram, SEGMENTER } from './hearing.js';
import { createMicrophoneFactory, DICTATION } from './shared.js';

/** Сглобява разпознаването: общи са микрофонът, програмата и откриването на реч.
 *  recognizer е моделът на езика: {kind, files, …}. bytes е колко ще се свали. */
export async function openRecognition(settings, recognizer) {
  const createMicrophone = await createMicrophoneFactory();
  const segmenter = hearingFile(SEGMENTER);
  return {
    engine: new Recognizer({ baseUrl: DICTATION, program: hearingProgram(), segmenter, settings, recognizer }),
    createMicrophone,
    bytes: [segmenter, ...Object.values(recognizer.files)].reduce((sum, file) => sum + file.bytes, 0),
  };
}
