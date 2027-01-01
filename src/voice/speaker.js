const KEPT = 12; // готови реплики в паметта

/** Порт „говорене“: say(text, voice, signal) и prepare(text, voice) за следващата реплика. */
export class Speaker {
  #synthesizer; #player; #ready = new Map();

  constructor({ synthesizer, player }) { this.#synthesizer = synthesizer; this.#player = player; }

  prepare(text, voice) { this.#take(text, voice); }

  async say(text, voice, signal) {
    if (signal.aborted) return;
    const { clip, cancel } = this.#take(text, voice);
    const drop = () => {
      if (clip.ended) return;
      cancel();
      this.#ready.delete(keyOf(text, voice)); // недовършена реплика не се пази
    };
    signal.addEventListener('abort', drop);
    try { await this.#player.play(clip, signal); }
    finally { signal.removeEventListener('abort', drop); }
  }

  level() { return this.#player.level(); }

  dispose() {
    this.#ready.clear();
    this.#synthesizer.dispose();
    this.#player.close();
  }

  #take(text, voice) {
    const key = keyOf(text, voice);
    const made = this.#ready.get(key) ?? this.#synthesizer.make(text, voice);
    this.#ready.delete(key); // най-отзад: последно използваните се пазят най-дълго
    this.#ready.set(key, made);
    for (const [old, { clip }] of this.#ready) {
      if (this.#ready.size <= KEPT) break;
      if (clip.ended) this.#ready.delete(old);
    }
    return made;
  }
}

const keyOf = (text, voice) => `${voice}|${text}`;
