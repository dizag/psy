const TIMING = { silenceMs: 9000, longestMs: 20000 };

/** Порт „слушане“: hear() чака една реплика. Микрофонът се отваря при първото слушане
 *  и остава отворен до rest(), но звукът се подава само докато се чака отговор.
 *  Може да се слуша и преди load() да е готово: тогава първо се изчаква. */
export class Listener {
  #engine; #createMicrophone; #timing;
  #microphone = null; #turn = null; #flushing = 0; #loading = null; #ready = false; #waiting = new Set();

  constructor({ engine, createMicrophone, timing = TIMING }) {
    this.#engine = engine; this.#createMicrophone = createMicrophone; this.#timing = timing;
    engine.onEvent = event => this.#on[event.type]?.(event);
  }

  /** Пита за микрофона. */
  async open() {
    if (this.#microphone) return;
    const microphone = this.#microphone = this.#createMicrophone();
    try {
      await microphone.start((samples, rate) => { if (this.#turn) this.#engine.accept(samples, rate); });
      if (this.#microphone !== microphone) await microphone.stop(); // отказано, докато се е чакало разрешението
    } catch (error) {
      if (this.#microphone === microphone) this.#microphone = null;
      throw error;
    }
  }

  load(onProgress) {
    return new Promise((resolve, reject) => {
      this.#loading = { onProgress, resolve, reject };
      this.#engine.load();
    });
  }

  /** Казаното като текст; празно, ако човекът мълчи или слушането е отказано.
   *  onPreparing: още не може да чува; onListening: вече слуша. */
  async hear({ signal, onPreparing = () => {}, onListening = () => {}, onPartial = () => {} }) {
    if (!this.#ready) {
      onPreparing();
      await this.#untilReady(signal);
    }
    if (signal.aborted) return '';
    await this.open();
    if (signal.aborted) return '';
    onListening();
    return new Promise((resolve, reject) => {
      const close = settle => value => {
        if (this.#turn !== turn) return;
        this.#turn = null;
        clearTimeout(turn.silence); clearTimeout(turn.longest);
        signal.removeEventListener('abort', turn.cancel);
        this.#flushing++;
        this.#engine.finish(); // останалото от тази реплика да не влезе в следващата
        settle(value);
      };
      const turn = { onPartial, done: close(resolve), fail: close(reject), draft: '' };
      turn.cancel = () => turn.done('');
      this.#turn = turn;
      this.#waitForSpeech();
      turn.longest = setTimeout(() => turn.done(turn.draft), this.#timing.longestMs);
      signal.addEventListener('abort', turn.cancel);
    });
  }

  /** Пуска микрофона; разпознаването остава готово. */
  rest() {
    this.#turn?.cancel();
    this.#microphone?.stop();
    this.#microphone = null;
  }

  dispose() {
    this.rest();
    this.#engine.dispose();
  }

  #untilReady(signal) {
    return new Promise(resolve => {
      this.#waiting.add(resolve);
      signal.addEventListener('abort', () => { this.#waiting.delete(resolve); resolve(); }, { once: true });
    });
  }

  #on = {
    progress: ({ loadedBytes }) => this.#loading?.onProgress(loadedBytes),
    ready: () => {
      this.#ready = true;
      this.#loading?.resolve(); this.#loading = null;
      for (const resolve of this.#waiting) resolve();
      this.#waiting.clear();
    },
    finished: () => { this.#flushing--; },
    speaking: ({ speaking }) => {
      if (!this.#current) return;
      if (speaking) clearTimeout(this.#turn.silence);
      else this.#waitForSpeech();
    },
    partial: ({ text }) => {
      if (!this.#current || !text) return;
      this.#turn.draft = text;
      this.#turn.onPartial(text);
    },
    phrase: ({ text }) => { if (this.#current && text) this.#turn.done(text); }, // без текст: кашлица или шум
    error: ({ name, message }) => {
      const error = Object.assign(new Error(message), { name: name || 'Error' });
      if (this.#loading) { this.#loading.reject(error); this.#loading = null; }
      else this.#turn?.fail(error);
    },
  };

  /** Има кой да чака и събитието е от неговата реплика, а не от предишната. */
  get #current() { return this.#turn && !this.#flushing; }

  #waitForSpeech() {
    const turn = this.#turn;
    clearTimeout(turn.silence);
    turn.silence = setTimeout(() => turn.done(turn.draft), this.#timing.silenceMs);
  }
}
