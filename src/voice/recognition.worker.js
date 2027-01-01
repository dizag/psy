/* Нишката на разпознаването: сглобява частите на „Тралала“ с разделянето за кратки отговори.
 * Обикновен worker, защото програмата за разпознаване се зарежда с importScripts. */
import { ShortPhraseSegmenter } from './shortPhraseSegmenter.js';

let pipeline = null;

const handlers = {
  async load({ baseUrl, files, segmenter, settings }) {
    const part = name => import(/* @vite-ignore */ `${baseUrl}speech/${name}.js`);
    const [{ FileLoader }, { startSherpa, withFiles }, { SherpaRecognizer }, { SpeechPipeline }] = await Promise.all(
      ['file-loader', 'sherpa-runtime', 'sherpa-recognizer', 'speech-pipeline'].map(part));
    const loader = new FileLoader(baseUrl);
    let loadedBytes = 0;
    const read = file => loader.read(file, count => postMessage({ type: 'progress', loadedBytes: loadedBytes += count }));
    const [module, modelBytes, ...loaded] = await Promise.all([
      startSherpa(baseUrl), read(segmenter),
      ...files.map(async file => ({ path: file.path, bytes: await read(file) })),
    ]);
    pipeline = new SpeechPipeline({
      recognizer: new SherpaRecognizer(module, loaded, settings),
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
