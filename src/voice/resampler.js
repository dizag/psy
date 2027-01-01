const TAPS = 16; // съседи от всяка страна на отчета
const PHASES = 160; // толкова различни отмествания има при 44100 → 16000; при 48000 е едно

/** Сменя честотата на звук, който идва на части. Закъснява с няколко отчета, но не къса на границите. */
export class Resampler {
  #to; #from = 0; #step = 1; #reach = 0; #kernels = [];
  #rest = new Float32Array(0); #at = 0; // неизползваният вход и мястото на следващия отчет в него

  constructor(to) { this.#to = to; }

  push(samples, rate) {
    if (rate === this.#to) return samples;
    if (rate !== this.#from) this.#prepare(rate);
    const input = new Float32Array(this.#rest.length + samples.length);
    input.set(this.#rest);
    input.set(samples, this.#rest.length);
    const count = Math.max(0, Math.ceil((input.length - this.#reach - 1 - this.#at) / this.#step));
    const output = Float32Array.from({ length: count }, (_, i) => this.#soundAt(input, this.#at + i * this.#step));
    const next = this.#at + count * this.#step, used = Math.max(0, Math.floor(next) - this.#reach);
    this.#rest = input.slice(used);
    this.#at = next - used;
    return output;
  }

  #prepare(rate) {
    this.#from = rate;
    this.#step = rate / this.#to;
    const width = Math.max(1, this.#step);
    this.#reach = Math.ceil(TAPS * width);
    this.#kernels = Array.from({ length: PHASES + 1 }, (_, p) =>
      Float32Array.from({ length: 2 * this.#reach + 1 }, (_, k) => weight((k - this.#reach - p / PHASES) / width) / width));
    this.#rest = new Float32Array(this.#reach);
    this.#at = this.#reach;
  }

  #soundAt(input, at) {
    const whole = Math.floor(at), kernel = this.#kernels[Math.round((at - whole) * PHASES)];
    let sum = 0;
    for (let k = 0; k < kernel.length; k++) sum += kernel[k] * input[whole - this.#reach + k];
    return sum;
  }
}

/** Прозоречен синк: при сваляне на честотата маха тоновете, които тя не побира. */
function weight(x) {
  if (Math.abs(x) >= TAPS) return 0;
  const sinc = x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
  return sinc * (0.5 + 0.5 * Math.cos(Math.PI * x / TAPS));
}
