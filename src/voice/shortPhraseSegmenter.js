/* Порт „разделяне на фрази“ (accept, current, takeFinished, finish) за кратки отговори: същият детектор
 * на реч като при диктовката, но чува и едно „да“, което там минава за шум. */
import { Resampler } from './resampler.js';
import { SoundMemory } from './soundMemory.js';

const MODEL_PATH = '/short-phrases.onnx';
const RATE = 16000;
const LEAD_IN = 0.5 * RATE; // без тишина отпред първата дума се отрязва
const BEFORE = 0.35 * RATE, AFTER = 0.1 * RATE; // детекторът закъснява: без това „три“ се чува като „и“
const LONGEST = 20;
/* При пълна тишина около думата моделът си измисля срички („не“ става „него“), а телефоните
 * правят точно такава, когато потискат шума. Затова към фразата се добавя едва доловим шум. */
const NOISE = 0.003;

export class ShortPhraseSegmenter {
  #vad; #stream; #resampler = new Resampler(RATE); #memory = new SoundMemory((LONGEST + 2) * RATE);

  /** withFiles дава файла на модела на програмата за разпознаване. */
  constructor({ module, withFiles, modelBytes, silenceSeconds, threshold, shortestSeconds }) {
    this.#vad = withFiles(module, [{ path: MODEL_PATH, bytes: modelBytes }], () =>
      globalThis.SherpaOnnx.createVad(module, {
        sileroVad: {
          model: MODEL_PATH, threshold, windowSize: 512,
          minSilenceDuration: silenceSeconds, minSpeechDuration: shortestSeconds, maxSpeechDuration: LONGEST,
        },
        sampleRate: RATE, numThreads: 1, provider: 'cpu', bufferSizeInSeconds: 60,
      }));
    this.#open();
  }

  accept(samples, rate) {
    const sound = this.#resampler.push(samples, rate);
    if (!sound.length) return;
    this.#memory.add(sound);
    this.#stream.acceptWaveform(RATE, sound);
    while (this.#vad.isReady(this.#stream)) this.#vad.process(this.#stream);
  }

  current() {
    return this.#vad.isDetected(this.#stream) ? this.#whole(this.#vad.currentSegment(this.#stream)) : null;
  }

  takeFinished() {
    const phrases = [];
    while (!this.#vad.isEmpty(this.#stream)) {
      phrases.push(this.#whole(this.#vad.front(this.#stream)));
      this.#vad.pop(this.#stream);
    }
    return phrases;
  }

  finish() {
    this.#vad.flush(this.#stream);
    const phrases = this.takeFinished();
    this.#stream.free(); // изпразненият поток не приема нов звук
    this.#open();
    return phrases;
  }

  #open() {
    this.#stream = this.#vad.createStream();
    this.#memory.clear();
    this.accept(new Float32Array(LEAD_IN), RATE);
  }

  /** Фразата заедно с малко звук преди и след нея. */
  #whole({ start, samples }) {
    return this.#memory.slice(start - BEFORE, start + samples.length + AFTER)
      .map(v => v + (Math.random() * 2 - 1) * NOISE);
  }
}
