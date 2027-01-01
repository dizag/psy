/* Нишката на разпознаването: сглобява частите на „Тралала“ с разделянето за кратки отговори
 * и с разпознаването за езика. Обикновен worker, защото sherpa-onnx се зарежда с importScripts. */
import { RECOGNIZERS } from './recognizers/index.js';
import { startSherpa } from './sherpaProgram.js';
import { ShortPhraseSegmenter } from './shortPhraseSegmenter.js';

let pipeline = null;

const handlers = {
  async load({ baseUrl, program, segmenter, recognizer, settings }) {
    const part = name => import(/* @vite-ignore */ `${baseUrl}speech/${name}.js`);
    const [{ FileLoader }, { withFiles }, { SpeechPipeline }] = await Promise.all(
      ['file-loader', 'sherpa-runtime', 'speech-pipeline'].map(part));
    let loadedBytes = 0;
    const onBytes = count => postMessage({ type: 'progress', loadedBytes: loadedBytes += count });
    const loader = new FileLoader(baseUrl), starting = startSherpa(program);
    const [module, modelBytes, ready] = await Promise.all([
      starting, loader.read(segmenter, onBytes),
      RECOGNIZERS[recognizer.kind](recognizer, { baseUrl, module: starting, loader, onBytes }),
    ]);
    pipeline = new SpeechPipeline({
      recognizer: ready,
      segmenter: new ShortPhraseSegmenter({ module, withFiles, modelBytes, ...settings }),
      partials: settings.partials,
      emit: event => postMessage(event),
    });
    postMessage({ type: 'ready' });
  },
  audio({ samples, sampleRate }) { pipeline?.accept(samples, sampleRate); },
  finish() { pipeline?.finish(); postMessage({ type: 'finished' }); },
};

onmessage = async ({ data }) => {
  try { await handlers[data.type](data); }
  catch (error) { postMessage({ type: 'error', name: error?.name, message: error?.message ?? String(error) }); }
};
