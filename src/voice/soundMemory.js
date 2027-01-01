/** Последният звук: дава част от него по номер на отчета. */
export class SoundMemory {
  #chunks = []; #from = 0; #length = 0; #keep;

  constructor(keep) { this.#keep = keep; }

  add(samples) {
    this.#chunks.push(samples);
    this.#length += samples.length;
    while (this.#length - this.#chunks[0].length > this.#keep) {
      const old = this.#chunks.shift().length;
      this.#length -= old;
      this.#from += old;
    }
  }

  clear() { this.#chunks = []; this.#from = this.#length = 0; }

  /** Копие на отчетите от start до end; извън запомнените е тишина. */
  slice(start, end) {
    const part = new Float32Array(end - start);
    let at = this.#from - start;
    for (const chunk of this.#chunks) {
      const visible = chunk.subarray(Math.max(0, -at), Math.max(0, part.length - at));
      if (visible.length) part.set(visible, Math.max(0, at));
      at += chunk.length;
    }
    return part;
  }
}
