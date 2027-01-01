/* Когато моделът не чуе нищо в кратка реплика, тя му се пуска още веднъж, повторена два пъти:
 * така самотна дума („deux“) става достатъчно дълга за него. */
import { wordsOf } from '../matchReply.js';

const SHORT_SECONDS = 2.5;

const twice = samples => {
  const whole = new Float32Array(samples.length * 2);
  whole.set(samples);
  whole.set(samples, samples.length);
  return whole;
};

/** „Deux. Deux.“ → „deux“; всичко друго остава както е чуто. */
export function once(text) {
  const words = wordsOf(text), half = words.length / 2;
  const repeated = half > 0 && Number.isInteger(half) && words.slice(0, half).join(' ') === words.slice(half).join(' ');
  return repeated ? words.slice(0, half).join(' ') : text;
}

/** Същият порт: recognize(звук) → текст. */
export const withSecondTry = (recognizer, rate) => ({
  recognize(samples) {
    const text = recognizer.recognize(samples);
    return text || samples.length > SHORT_SECONDS * rate ? text : once(recognizer.recognize(twice(samples)));
  },
});
