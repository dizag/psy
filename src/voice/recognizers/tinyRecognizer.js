/* Порт „разпознаване“: recognize(звук 16 kHz) → текст, с TinyASR на Telegram. */
const BEAM = 4, ERROR_SIZE = 512;

const textOf = words => words.reduce((text, { text: word, join }) => text + (join || !text ? '' : ' ') + word, '').trim();

export class TinyRecognizer {
  #api; #model; #language; #error; #leadIn;

  constructor({ program, model, detector, language, leadIn }) {
    this.#api = new WebAssembly.Instance(new WebAssembly.Module(program), { env: { now: () => performance.now() / 1000 } }).exports;
    this.#error = this.#api.tinyasr_alloc(ERROR_SIZE);
    this.#leadIn = leadIn;
    const weights = this.#put(model), vad = this.#put(detector);
    this.#model = this.#checked(this.#api.tinyasr_load(...weights, ...vad, this.#error, ERROR_SIZE));
    this.#api.tinyasr_dealloc(...weights);
    [this.#language] = this.#put(new TextEncoder().encode(language + '\0'));
  }

  recognize(samples) {
    const api = this.#api, sound = this.#leadIn.before(samples), words = [];
    const file = this.#checked(api.tinyasr_file_new(this.#model, this.#language, BEAM, this.#error, ERROR_SIZE));
    try {
      const [at, size] = this.#put(new Uint8Array(sound.buffer));
      api.tinyasr_file_push(file, at, sound.length);
      api.tinyasr_dealloc(at, size);
      api.tinyasr_file_finish(file);
      for (let result; (result = api.tinyasr_file_next(file));) words.push(...JSON.parse(this.#read(result)));
    } finally {
      api.tinyasr_file_free(file);
    }
    return textOf(this.#leadIn.strip(words));
  }

  /** Паметта се взима наново всеки път: заделянето може да я премести. */
  get #memory() { return new Uint8Array(this.#api.memory.buffer); }

  #put(bytes) {
    const at = this.#api.tinyasr_alloc(bytes.length);
    this.#memory.set(bytes, at);
    return [at, bytes.length];
  }

  #read(at) {
    const memory = this.#memory;
    return new TextDecoder().decode(memory.slice(at, memory.indexOf(0, at)));
  }

  #checked(pointer) {
    if (!pointer) throw new Error(this.#read(this.#error));
    return pointer;
  }
}
