/* Текст → изречения от части с препинателен знак след всяка. Произношението губи знаците,
 * а гласът има нужда от тях за интонацията и паузите. */
const MARKS = { '…': '.', '—': ',', '–': ',', '\n': '.' };
const SILENT = /["“”„«»()[\]]/g;
const PART = /[^.,;:!?…—–\n]*(?:[.,;:!?…—–\n]|$)/g;
const ENDS = new Set(['.', '!', '?']);

/** „3.5“ и „10:30“ са едно число, а не два израза. */
const glued = text => text.replace(/(\d)[.,:](?=\d)/g, '$1\u2009');

export function sentencesOf(text) {
  const sentences = [];
  let parts = [];
  for (const [piece] of glued(text.replace(SILENT, ' ')).matchAll(PART)) {
    const last = piece.at(-1) ?? '', hasMark = /[.,;:!?…—–\n]/.test(last);
    const words = (hasMark ? piece.slice(0, -1) : piece).trim();
    const mark = hasMark ? MARKS[last] ?? last : '.';
    if (/[\p{L}\d]/u.test(words)) parts.push({ words, mark });
    else if (parts.length && ENDS.has(mark)) parts.at(-1).mark = mark; // „?!“, „...“ и „ ?“
    if (parts.length && ENDS.has(parts.at(-1).mark)) { sentences.push(parts); parts = []; }
  }
  if (parts.length) sentences.push(parts);
  return sentences;
}
