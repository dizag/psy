const PAUSE = 0.18;      // между изреченията, в секунди

/** Пуска поредица от части една след друга. */
export class Player {
  #context = null;

  /** Вика се при натискане: браузърът не пуска звук без него. */
  open() {
    this.#context ??= new AudioContext();
    return this.#context.resume();
  }

  /** Свършва, когато прозвучи последната част или при отказ. */
  async play(parts, signal) {
    const context = this.#context, playing = new Set();
    const stop = () => { for (const source of playing) source.stop(); };
    signal.addEventListener('abort', stop);
    try {
      if (context.state !== 'running') await context.resume();
      let at = 0, last = Promise.resolve();
      for await (const { samples, rate } of parts) {
        if (signal.aborted) return;
        const buffer = context.createBuffer(1, samples.length, rate), source = context.createBufferSource();
        buffer.copyToChannel(samples, 0);
        source.buffer = buffer;
        source.connect(context.destination);
        at = Math.max(at, context.currentTime + 0.03);
        source.start(at);
        at += buffer.duration + PAUSE;
        playing.add(source);
        last = new Promise(resolve => { source.onended = () => { playing.delete(source); resolve(); }; });
      }
      await last;
    } finally { signal.removeEventListener('abort', stop); }
  }

  close() {
    this.#context?.close();
    this.#context = null;
  }
}
