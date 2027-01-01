/* Нишката на гласа. Говори със същите съобщения като гласа на „Тралала“:
 * init → status, ready; synth → chunk за всяко изречение, done; cancel. */
import { readPacked } from '../packedFile.js';
import { createPhonemizer } from './phonemizer.js';
import { PiperVoice } from './piperVoice.js';
import { sentencesOf } from './sentences.js';

let voice = null, pitches = {}, queue = Promise.resolve();
const waiting = new Set();

async function load({ runtimeUrl, espeakUrl, espeakVoice, espeakData, phonemes, voice: model }) {
  const files = [espeakData, phonemes, model], total = files.reduce((sum, f) => sum + f.bytes, 0);
  let loaded = 0;
  const onBytes = count => postMessage({ type: 'status', frac: (loaded += count) / total });
  const [ort, espeak, data, table, weights] = await Promise.all([
    import(/* @vite-ignore */ `${runtimeUrl}ort.wasm.min.mjs`), import(/* @vite-ignore */ espeakUrl),
    ...files.map(file => readPacked(file, onBytes)),
  ]);
  ort.env.wasm.wasmPaths = runtimeUrl;
  ort.env.wasm.numThreads = 1;
  const [session, phonemize] = await Promise.all([
    ort.InferenceSession.create(weights),
    createPhonemizer({ createEspeak: espeak.default, data, parts: espeakData.parts, voice: espeakVoice }),
  ]);
  return new PiperVoice({ ort, session, phonemize, phonemes: JSON.parse(new TextDecoder().decode(table)) });
}

async function speak({ id, text, voice: who }) {
  for (const sentence of sentencesOf(text)) {
    if (!waiting.has(id)) break;
    const { samples, rate } = await voice.say(sentence, pitches[who]);
    postMessage({ type: 'chunk', id, wav: samples, sr: rate }, [samples.buffer]);
    await new Promise(resolve => { setTimeout(resolve); }); // да стигне и „откажи“
  }
  waiting.delete(id);
  postMessage({ type: 'done', id });
}

const handlers = {
  async init({ pitches: given, ...files }) {
    pitches = given;
    voice = await load(files);
    postMessage({ type: 'ready' });
  },
  synth(request) {
    waiting.add(request.id);
    const run = () => speak(request).catch(e => postMessage({ type: 'error', id: request.id, msg: e.message }));
    queue = queue.then(run);
  },
  cancel({ id }) { waiting.delete(id); },
};

onmessage = async ({ data }) => {
  try { await handlers[data.type]?.(data); }
  catch (error) { postMessage({ type: 'error', where: data.type, msg: error?.message ?? String(error) }); }
};
