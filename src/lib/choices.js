/* Отговорите така, както се показват: истинският текст, а не буквата от книгата.
 * Данните ги пазят в четири форми: масив с text, масив с label, обект {a: текст}
 * или редове „а) …“ в самия въпрос (Тест 20). */
import { optionsOf } from '../core.js';

const tidy = s => {
  const t = s.trim().replace(/[;.]$/, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const EMBEDDED = /\n\s*[а-е]\)\s*/;

/** Въпросът без вградените в него отговори. */
export const lineOf = question => question.text.split(EMBEDDED)[0];

function ownText(question, id, index) {
  const own = question.options;
  if (!own) return question.text.split(EMBEDDED)[index + 1];
  if (!Array.isArray(own)) return own[id];
  const o = own.find(x => x.id === id);
  return o?.text ?? o?.label;
}

/** Числова скала без етикети (Тест 32): краищата се назовават. */
function nameEnds(choices) {
  if (!choices.every(c => /^\d$/.test(c.label))) return choices;
  const ends = { 0: ', най-малко', [choices.length - 1]: ', най-много' };
  return choices.map((c, i) => ({ ...c, label: c.label + (ends[i] ?? '') }));
}

/** [{id, label}] за въпроса. */
export const choicesOf = (test, question) => nameEnds(
  optionsOf(test, question).map((o, i) => ({ id: o.id, label: tidy(ownText(question, o.id, i) ?? o.label) })));

const COUNTS = { два: 2, три: 3 };

/** Колко отговора иска въпросът („Дайте два отговора“ в самия текст). */
export const picksOf = question => COUNTS[/Дайте (два|три) отговора/.exec(question.text)?.[1]] ?? 1;

/** Избраното като текст, независимо дали е един отговор или няколко. */
export const chosenLabel = (test, question, value) =>
  choicesOf(test, question).filter(c => [value].flat().includes(c.id)).map(c => c.label).join(', ');
