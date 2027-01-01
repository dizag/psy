const NOISE = 0.667, NOISE_WIDTH = 0.5;
const PAUSE_SECONDS = 0.28; // между изреченията

/** Изречение → {samples, rate}. Не знае за нишката и за файловете. */
export class PiperVoice {
  #ort; #session; #ids; #rate; #phonemize;

  constructor({ ort, session, phonemes, phonemize }) {
    this.#ort = ort; this.#session = session; this.#phonemize = phonemize;
    this.#ids = phonemes.ids; this.#rate = phonemes.rate;
  }

  /** pitch под 1 дава по-нисък глас със същата бързина. */
  async say(parts, pitch = 1) {
    const ids = this.#idsOf(parts.map(({ words, mark }) => this.#phonemize(words) + mark).join(' '));
    const { Tensor } = this.#ort;
    const made = await this.#session.run({
      input: new Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
      input_lengths: new Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]),
      scales: new Tensor('float32', Float32Array.of(NOISE, pitch, NOISE_WIDTH), [3]),
    });
    const sound = Object.values(made)[0].data, rate = Math.round(this.#rate * pitch);
    const samples = new Float32Array(sound.length + Math.round(PAUSE_SECONDS * rate));
    samples.set(sound);
    return { samples, rate };
  }

  /** Знаците се редуват с празен знак (0), между начало (^) и край ($). */
  #idsOf(ipa) {
    const ids = [...this.#ids['^'], 0];
    for (const sign of ipa.normalize('NFD')) if (this.#ids[sign]) ids.push(...this.#ids[sign], 0);
    return [...ids, ...this.#ids.$];
  }
}
