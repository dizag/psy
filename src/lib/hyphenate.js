/* Меки тирета в много дългите български думи: невидими са, освен ако думата
 * трябва да се пренесе. Така тя не излиза от тесен балон. */
const SOFT_HYPHEN = '\u00AD';
const MIN_LETTERS = 15, MIN_PART = 3;
const isVowel = c => 'аъоуеиюя'.includes(c.toLowerCase());
const isGlide = c => 'рлв'.includes(c.toLowerCase()); // „бр“, „пл“, „тв“ не се делят

const canBreakAt = (w, i) =>
  i >= MIN_PART && w.length - i >= MIN_PART
  && !isVowel(w[i]) && isVowel(w[i + 1])
  && (isVowel(w[i - 1]) || !isGlide(w[i]));

const hyphenateWord = w =>
  [...w].map((c, i) => (canBreakAt(w, i) ? SOFT_HYPHEN + c : c)).join('');

export const hyphenateLong = text =>
  text.replace(new RegExp(`[а-яА-Я]{${MIN_LETTERS},}`, 'g'), hyphenateWord);
