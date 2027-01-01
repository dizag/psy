/* Сама кратка дума („Two.“) е твърде малко за модела и той често мълчи. Затова пред казаното се слага
 * готово начало на изречение (с паузата след него), а думите му се махат от резултата по времето им. */
import { wordsOf } from '../matchReply.js';

const AFTER_SECONDS = 0.5;

export class LeadIn {
  #samples; #rate; #lastWord;

  constructor(samples, rate, lastWord) { this.#samples = samples; this.#rate = rate; this.#lastWord = lastWord; }

  before(samples) {
    const whole = new Float32Array(this.#samples.length + samples.length + AFTER_SECONDS * this.#rate);
    whole.set(this.#samples);
    whole.set(samples, this.#samples.length);
    return whole;
  }

  /** words: [{text, start, end, join}]; остават тези, чиято среда е след началото.
   *  Времето понякога закъснява, затова последната му дума се маха и по име. */
  strip(words) {
    const from = this.#samples.length / this.#rate;
    const said = words.filter(({ start, end }) => (start + end) / 2 > from);
    return said.length && wordsOf(said[0].text).join(' ') === this.#lastWord ? said.slice(1) : said;
  }
}
