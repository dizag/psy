const PAUSE = 0.18;      // между изреченията, в секунди
const FULL_VOICE = 0.16; // средна сила на звука, при която устата е отворена докрай

/** Пуска поредица от части една след друга и казва колко силно звучи в момента. */
export class Player {
  #context = null; #meter = null; #frame = new Float32Array(512);

  /** Вика се при натискане: браузърът не пуска звук без него. */
  open() {
    if (!this.#context) {
      this.#context = new AudioContext();
      this.#meter = this.#context.createAnalyser();
      this.#meter.fftSize = this.#frame.length;
      this.#meter.connect(this.#context.destination);
    }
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
        source.connect(this.#meter);
        at = Math.max(at, context.currentTime + 0.03);
        source.start(at);
        at += buffer.duration + PAUSE;
        playing.add(source);
        last = new Promise(resolve => { source.onended = () => { playing.delete(source); resolve(); }; });
      }
      await last;
    } finally { signal.removeEventListener('abort', stop); }
  }

  /** 0 (мълчи) до 1. */
  level() {
    if (!this.#meter) return 0;
    this.#meter.getFloatTimeDomainData(this.#frame);
    const power = this.#frame.reduce((sum, v) => sum + v * v, 0) / this.#frame.length;
    return Math.min(1, Math.sqrt(power) / FULL_VOICE);
  }

  close() {
    this.#context?.close();
    this.#context = this.#meter = null;
  }
}
