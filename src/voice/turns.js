/* Страница от теста → въпросите, които водещият задава един по един. */
import { choicesOf, isShared, picksOf } from '../lib/choices.js';

/** yesNo: етикетите за твърденията от списък, {yes, no}. */
export function turnsOf(test, page, yesNo) {
  return page.qs.map(q => {
    if (page.kind === 'checkgroup') {
      return { id: q.id, text: q.text, picks: 1, shared: true, choices: [{ id: 'yes', label: yesNo.yes }, { id: 'no', label: yesNo.no }] };
    }
    const choices = choicesOf(test, q);
    return { id: q.id, text: q.text, choices, shared: isShared(q), picks: page.kind === 'ranking' ? choices.length : picksOf(q) };
  });
}
