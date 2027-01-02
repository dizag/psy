/* Отговорите така, както се показват: истинският текст, а не буквата от книгата.
 * Данните ги пазят в три форми: масив с text, масив с label или обект {a: текст}. */
import { optionsOf } from '../core.js';

const tidy = s => {
  const t = s.trim().replace(/[;.]$/, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

function ownText(question, id) {
  const own = question.options;
  if (!own) return undefined;
  if (!Array.isArray(own)) return own[id];
  const o = own.find(x => x.id === id);
  return o?.text ?? o?.label;
}

/** [{id, label}] за въпроса. */
export const choicesOf = (test, question) =>
  optionsOf(test, question).map(o => ({ id: o.id, label: tidy(ownText(question, o.id) ?? o.label) }));

/** Отговорите са общи за целия тест, а не само за този въпрос. */
export const isShared = question => !question.options;

/** Колко отговора иска въпросът; обикновено един. */
export const picksOf = question => question.picks ?? 1;

/** Избраното като текст в реда, в който е избрано; един отговор или няколко. */
export function chosenLabel(test, question, value) {
  const choices = choicesOf(test, question);
  return [value].flat().map(id => choices.find(c => c.id === id)?.label).filter(Boolean).join(', ');
}
