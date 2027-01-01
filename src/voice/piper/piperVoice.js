const NOISE = 0.667, NOISE_WIDTH = 0.5;
const PAUSE_SECONDS = 0.28; // между изреченията

/** Изречение → {samples, rate}. Не знае за нишката и за файловете. */
export class PiperVoice {
  #ort; #session; #ids; #rate; #phonemize;

  constructor({ ort, session, phonemes, phonemize }) {
    this.#ort = ort; this.#session = session; this.#phonemize = phonemize;
    this.#ids = phonemes.ids; this.#rate = phonemes.rate;
  }

  /** speaker: номерът на говорещия при модел с няколко; pitch под 1 – по-нисък глас със същата бързина;
   *  slowness над 1 – по-бавно. */
  async say(parts, { speaker, pitch = 1, slowness = 1 } = {}) {
    const ids = this.#idsOf(parts.map(({ words, mark }) => this.#phonemize(words) + mark).join(' '));
    const { Tensor } = this.#ort;
    const who = speaker === undefined ? {} : { sid: new Tensor('int64', BigInt64Array.of(BigInt(speaker)), [1]) };
    const made = await this.#session.run({
      ...who,
      input: new Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
      input_lengths: new Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]),
      scales: new Tensor('float32', Float32Array.of(NOISE, pitch * slowness, NOISE_WIDTH), [3]),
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
