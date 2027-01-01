/* Казаното → отговор, молба или „не разбрах“. Чиста функция: не знае за микрофона и екрана. */
import { COMMANDS, LAST, LETTERS, MEANINGS, MISHEARD, NEAREST, ORDINALS } from './vocabulary.js';

const SHORT = 4;        // до толкова думи репликата е само отговор, а не разказ
const STEM = 5;         // толкова букви стигат, за да се познае думата в друга форма
const ENOUGH = 0.5;     // дял от казаните думи, които трябва да са от отговора
const CLEARLY = 1.5;    // толкова пъти най-близкият отговор е пред следващия

export const wordsOf = text => text.toLowerCase().match(/[\p{L}\d]+/gu) ?? [];

/** Къде в думите се срещат изразите: [{key, at, length}], без вложените в по-дълги. */
function find(words, phrases) {
  const hits = [];
  for (const [key, list] of phrases) {
    for (const phrase of list) {
      const parts = phrase.split(' ');
      for (let at = 0; at + parts.length <= words.length; at++) {
        if (parts.every((p, i) => words[at + i] === p)) hits.push({ key, at, length: parts.length });
      }
    }
  }
  const inside = (a, b) => a !== b && a.length < b.length && a.at >= b.at && a.at + a.length <= b.at + b.length;
  return hits.filter(a => !hits.some(b => inside(a, b))).sort((a, b) => a.at - b.at);
}

const MEANING_LIST = Object.entries(MEANINGS), COMMAND_LIST = Object.entries(COMMANDS);
const unique = list => [...new Set(list)];

/** „Да“ и „не“ са и частици („не мога да спя“): важат само в началото или накрая. */
function meaningsIn(words) {
  const edge = ({ at, length, key }) => length > 1 || !['yes', 'no'].includes(key)
    || at === 0 || at + length === words.length;
  return unique(find(words, MEANING_LIST).filter(edge).map(h => h.key));
}

/** Смисълът на самия отговор: само когато започва с него („Да, но…“) или е изцяло той („Не знам“). */
function meaningsOfChoice({ label }) {
  return unique(label.split('/').flatMap(variant => {
    const head = wordsOf(variant.split(/[,;:.]/)[0]);
    return find(head, MEANING_LIST).filter(h => h.length === head.length || (h.at === 0 && head.length <= 3)).map(h => h.key);
  }));
}

function byMeaning(words, choices) {
  const said = meaningsIn(words);
  if (!said.length) return [];
  const known = choices.map(c => ({ id: c.id, meanings: meaningsOfChoice(c) }));
  const having = wanted => known.filter(c => c.meanings.some(m => wanted.includes(m))).map(c => c.id);
  const exact = having(said);
  return exact.length ? exact : having(said.flatMap(m => NEAREST[m]));
}

/** Прочетен дума по дума отговор. */
const byReading = (words, choices) => choices.filter(c => wordsOf(c.label).join(' ') === words.join(' ')).map(c => c.id);

/** Поредни номера и букви, в реда на изричане. */
function byPlace(words, choices) {
  const count = choices.length;
  const places = [...ORDINALS.slice(0, count).map((list, i) => [i, list]), [count - 1, LAST]];
  const hits = find(words, places);
  // „едно“ и „три“ се срещат и в обикновена реч; „първото“ не.
  const certain = words.length <= SHORT ? hits : hits.filter(h => /(то|ят|ия|та)$/.test(words[h.at]));
  if (certain.length) return unique(certain.map(h => choices[h.key].id));
  const letter = words.length <= 2 ? LETTERS.indexOf(words.at(-1)) : -1;
  return letter >= 0 && letter < count ? [choices[letter].id] : [];
}

const stemsOf = text => unique(wordsOf(text).filter(w => w.length > 3).map(w => w.slice(0, STEM)));

/** Една дума в различни форми: „кръг“ и „кръга“. */
const alike = (a, b) => a.startsWith(b) || b.startsWith(a);

/** Думи от самия отговор. По-рядката между отговорите дума тежи повече. */
function byWords(words, choices) {
  const said = stemsOf(words.join(' '));
  if (!said.length) return [];
  const stems = choices.map(c => stemsOf(c.label));
  const weight = stem => 1 / stems.filter(list => list.some(s => alike(s, stem))).length;
  const scored = choices.map((c, i) => {
    const common = said.filter(s => stems[i].some(own => alike(own, s)));
    return { id: c.id, share: common.length / said.length, score: common.reduce((sum, s) => sum + weight(s), 0) };
  }).sort((a, b) => b.score - a.score);
  const [best, next] = scored;
  return best.share >= ENOUGH && best.score >= CLEARLY * (next?.score ?? 0) && best.score > 0 ? [best.id] : [];
}

/** Няколко отговора наведнъж: имената им в реда на изричане. */
function byNames(words, choices) {
  const names = choices.map(c => stemsOf(c.label)[0]);
  return unique(words.map(w => (w.length > 3 ? names.findIndex(n => n && alike(n, w.slice(0, STEM))) : -1)).filter(i => i >= 0)).map(i => choices[i].id);
}

/** extra: колко странични думи се допускат около молбата. */
function commandIn(words, extra) {
  if (words.length > SHORT) return null;
  return find(words, COMMAND_LIST).find(h => h.length >= words.length - extra)?.key ?? null;
}

/** В дълга реплика думите на отговора казват повече от едно „да“ в нея. */
function waysFor(words, picks) {
  if (picks > 1) return [byReading, byPlace, byNames, byWords];
  return words.length > SHORT ? [byReading, byWords, byMeaning, byPlace] : [byReading, byMeaning, byPlace, byWords];
}

const UNCLEAR = { kind: 'unclear' };

/** Думите на репликата, с поправена едносрична дума. */
function heardWords(text) {
  const words = wordsOf(text);
  return words.length === 1 && Object.hasOwn(MISHEARD, words[0]) ? [MISHEARD[words[0]]] : words;
}

/** choices: [{id, label}]; picks: колко отговора се чакат.
 *  → {kind: 'answer', ids} · {kind: 'command', name} · {kind: 'unclear'} */
export function matchReply(text, choices, picks = 1) {
  const words = heardWords(text);
  if (!words.length) return UNCLEAR;
  const asked = commandIn(words, 0);
  if (asked) return { kind: 'command', name: asked };
  for (const way of waysFor(words, picks)) {
    const ids = way(words, choices);
    if (ids.length && ids.length <= picks) return { kind: 'answer', ids };
    if (ids.length > picks) return UNCLEAR; // казал е няколко неща: питаме пак, вместо да гадаем
  }
  const name = commandIn(words, 1);
  return name ? { kind: 'command', name } : UNCLEAR;
}
