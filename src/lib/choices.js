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

/** [{id, label}] за въпроса. */
export const choicesOf = (test, question) =>
  optionsOf(test, question).map((o, i) => ({ id: o.id, label: tidy(ownText(question, o.id, i) ?? o.label) }));

/** Колко отговора иска въпросът; обикновено един. */
export const picksOf = question => question.picks ?? 1;

/** Избраното като текст, независимо дали е един отговор или няколко. */
export const chosenLabel = (test, question, value) =>
  choicesOf(test, question).filter(c => [value].flat().includes(c.id)).map(c => c.label).join(', ');
