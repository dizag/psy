/* Нишката на гласа. Говори със същите съобщения като гласа на „Тралала“:
 * init → status, ready; synth → chunk за всяко изречение, done; cancel. */
import { readPacked } from '../packedFile.js';
import { createPhonemizer } from './phonemizer.js';
import { PiperVoice } from './piperVoice.js';
import { sentencesOf } from './sentences.js';

const voices = {}; // име на модел → обещание за гласа му
let queue = Promise.resolve();
const waiting = new Set();

/** Общото за всички гласове: програмата за модели и произношението. */
async function loadBase({ runtimeUrl, espeakUrl, espeakVoice, espeakData }, onBytes) {
  const [ort, espeak, data] = await Promise.all([
    import(/* @vite-ignore */ `${runtimeUrl}ort.wasm.min.mjs`), import(/* @vite-ignore */ espeakUrl), readPacked(espeakData, onBytes),
  ]);
  ort.env.wasm.wasmPaths = runtimeUrl;
  ort.env.wasm.numThreads = 1;
  return { ort, phonemize: await createPhonemizer({ createEspeak: espeak.default, data, parts: espeakData.parts, voice: espeakVoice }) };
}

async function loadVoice({ phonemes, weights }, base, onBytes) {
  const files = await Promise.all([phonemes, weights].map(file => readPacked(file, onBytes)));
  const { ort, phonemize } = await base;
  return new PiperVoice({
    ort, phonemize, session: await ort.InferenceSession.create(files[1]), phonemes: JSON.parse(new TextDecoder().decode(files[0])),
  });
}

/** Готов е още с модела на първия глас; другите идват след него, без да го бавят. */
async function load({ models, first: wanted, ...shared }) {
  const first = models.find(m => m.name === wanted.model), others = models.filter(m => m !== first);
  const total = [shared.espeakData, first.phonemes, first.weights].reduce((sum, f) => sum + f.bytes, 0);
  let loaded = 0;
  const onBytes = count => postMessage({ type: 'status', frac: (loaded += count) / total });
  const base = loadBase(shared, onBytes);
  const ready = voices[first.name] = loadVoice(first, base, onBytes);
  for (const model of others) {
    voices[model.name] = ready.then(() => loadVoice(model, base));
    voices[model.name].catch(() => {}); // грешката стига до репликата, която има нужда от този глас
  }
  await ready;
}

async function speak({ id, text, model, speaker, pitch, slowness }) {
  const voice = await voices[model];
  for (const sentence of sentencesOf(text)) {
    if (!waiting.has(id)) break;
    const { samples, rate } = await voice.say(sentence, { speaker, pitch, slowness });
    postMessage({ type: 'chunk', id, wav: samples, sr: rate }, [samples.buffer]);
    await new Promise(resolve => { setTimeout(resolve); }); // да стигне и „откажи“
  }
  waiting.delete(id);
  postMessage({ type: 'done', id });
}

const handlers = {
  async init(files) {
    await load(files);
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
