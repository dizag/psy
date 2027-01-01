import { Clip } from './clip.js';

/** Текст → Clip. Работи в отделна нишка и не знае нищо за пускането на звука. */
export class Synthesizer {
  #worker = null; #voices = {}; #clips = new Map(); #last = 0;

  /** voices: какво се праща на нишката за всеки от гласовете на водещите; first е този, който ще трябва пръв. */
  load({ createWorker, model, voices, first, onProgress }) {
    this.#voices = voices;
    return new Promise((resolve, reject) => {
      const worker = this.#worker = createWorker();
      const fail = message => {
        const error = new Error(message);
        reject(error);
        for (const clip of this.#clips.values()) clip.end(error);
        this.#clips.clear();
      };
      worker.onerror = e => fail(e.message || 'speech worker');
      worker.onmessage = ({ data }) => {
        if (data.type === 'status') onProgress(data.frac);
        else if (data.type === 'ready') { worker.postMessage({ type: 'stress' }); resolve(); }
        else if (data.type === 'error' && !data.id) { if (data.where !== 'stress') fail(data.msg); }
        else this.#deliver(data);
      };
      worker.postMessage({ type: 'init', ...model, first: voices[first] });
    });
  }

  /** {clip, cancel} за една реплика. */
  make(text, voice) {
    const id = ++this.#last, clip = new Clip();
    this.#clips.set(id, clip);
    this.#worker.postMessage({ type: 'synth', id, text, speed: 1, useStress: true, noLex: false, ...this.#voices[voice] });
    return { clip, cancel: () => this.#worker?.postMessage({ type: 'cancel', id }) };
  }

  dispose() {
    this.#worker?.terminate();
    this.#worker = null;
    for (const clip of this.#clips.values()) clip.end();
    this.#clips.clear();
  }

  #deliver({ type, id, wav, sr, msg }) {
    const clip = this.#clips.get(id);
    if (!clip) return;
    if (type === 'chunk') clip.add({ samples: wav, rate: sr });
    else if (type === 'done' || type === 'error') {
      this.#clips.delete(id);
      clip.end(type === 'error' ? new Error(msg) : null);
    }
  }
}
