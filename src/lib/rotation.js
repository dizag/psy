/* Случаен, но повторяем ред: едно и също зърно дава винаги един и същ ред. */

function randomFrom(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function shuffled(items, random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Елементът на място index. Върви на кръгове: във всеки кръг всички се явяват
 *  по веднъж, а на границата между два кръга никой не се повтаря. */
export function rotationAt(items, seed, index) {
  const random = randomFrom(seed);
  let round = [];
  for (let start = 0; start <= index; start += items.length) {
    const last = round.at(-1);
    round = shuffled(items, random);
    if (items.length > 1 && round[0] === last) round.push(round.shift());
  }
  return round[index % items.length];
}

/** Номерът на отрязъка, в който попада index, когато редицата е нарязана на
 *  отрязъци със случайна дължина от min до max. */
export function stretchAt(seed, index, { min, max }) {
  const random = randomFrom(seed);
  let stretch = -1;
  for (let end = 0; end <= index; stretch++) end += min + Math.floor(random() * (max - min + 1));
  return stretch;
}

/** Остатък, който е от 0 до size - 1 и за отрицателни числа. */
export const wrap = (n, size) => ((n % size) + size) % size;
