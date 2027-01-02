/* Репликите на водещия: въпрос и отговори → текст за изговаряне. Думите идват от езика (phrases/). */
import { fill } from '../i18n/translate.js';

const sentence = s => (/[.!?…]$/.test(s.trim()) ? s.trim() : s.trim().replace(/\s*[,;:]$/, '') + '.');
const capital = s => s[0].toUpperCase() + s.slice(1);

const isScale = choices => choices.every(c => /^\d/.test(c.label));
/** „ДА/РАЗЛИЧНО“ → „да“ */
const nameOf = label => label.split(/[/,]/)[0].trim().replace(/\s*[;:.]$/, '').toLowerCase();

export function createScript(lines) {
  const { counts } = lines;
  /** Кратки отговори: „Да“, „Не съм съгласен“. */
  const areShort = choices => choices.every(c => c.label.split('/')[0].trim().split(' ').length <= lines.shortWords);
  /** Отговорите се казват веднъж, с указанието, а не след всеки въпрос. */
  const isSaidOnce = ({ shared, choices }) => shared || areShort(choices);

  const listed = names => {
    const quoted = names.map(name => fill(lines.quote, { name }));
    return quoted.length < 2 ? quoted.join('') : fill(lines.or, { names: quoted.slice(0, -1).join(', '), last: quoted.at(-1) });
  };
  /** Само текстовете: номерата се виждат на екрана и не се четат. */
  const options = choices => choices.map(c => sentence(c.label)).join(' ');

  /** Как се отговаря. */
  const howTo = turn => {
    const { choices, picks } = turn;
    if (isScale(choices)) return fill(lines.howScale, { count: counts[choices.length] });
    if (picks === choices.length) return lines.howRanking;
    if (picks > 1) return fill(lines.howSeveral, { count: counts[picks] });
    if (isSaidOnce(turn)) return fill(lines.howShort, { options: listed(choices.map(c => nameOf(c.label))) });
    return lines.howOwn;
  };

  return {
    howTo,
    /** Ключ за „същите отговори“: при тях указанието не се повтаря. */
    kindOf: turn => (isSaidOnce(turn) ? turn.choices.map(c => c.label).join('|') : 'own') + turn.picks,
    /** Самият въпрос; собствените му отговори се изреждат след него. */
    question(turn) {
      const { text, choices, picks } = turn;
      const own = !isSaidOnce(turn) && picks < choices.length;
      return own ? `${sentence(text.replace(/\s*:$/, '.'))} ${options(choices)}` : sentence(text);
    },
    greeting: () => lines.greeting,
    goingBack: () => lines.goingBack,
    silence: turn => fill(lines.silence, { how: howTo(turn) }),
    unclear: turn => fill(lines.unclear, { how: howTo(turn) }),
    waiting: () => lines.waiting,
    more: missing => (missing === 1 ? lines.oneMore : capital(fill(lines.more, { count: counts[missing] }))),
    closing: text => fill(lines.closing, { text }),
  };
}
