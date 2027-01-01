/** Звукът на една реплика, който пристига на части. Може да се слуша, докато още се прави. */
export class Clip {
  #parts = []; #ended = false; #error = null; #wake = null; #changed;

  constructor() { this.#renew(); }
  get ended() { return this.#ended; }

  add(part) { this.#parts.push(part); this.#renew(); }
  end(error = null) { this.#ended = true; this.#error = error; this.#renew(); }

  async *[Symbol.asyncIterator]() {
    for (let i = 0; ; i++) {
      while (i >= this.#parts.length) {
        if (this.#error) throw this.#error;
        if (this.#ended) return;
        await this.#changed;
      }
      yield this.#parts[i];
    }
  }

  #renew() {
    this.#wake?.();
    this.#changed = new Promise(resolve => { this.#wake = resolve; });
  }
}
