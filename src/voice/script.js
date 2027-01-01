/* Репликите на водещия: въпрос и отговори → текст за изговаряне. Думите идват от езика (phrases/). */
import { fill } from '../i18n/translate.js';

const sentence = s => (/[.!?…]$/.test(s.trim()) ? s.trim() : s.trim().replace(/\s*[,;:]$/, '') + '.');
const capital = s => s[0].toUpperCase() + s.slice(1);

const isScale = choices => choices.every(c => /^\d/.test(c.label));
/** „ДА/РАЗЛИЧНО“ → „да“ */
const nameOf = label => label.split(/[/,]/)[0].trim().replace(/\s*[;:.]$/, '').toLowerCase();

export function createScript(lines) {
  const { places, counts, acknowledgements } = lines;
  /** Кратки отговори („Да“, „Не съм съгласен“), които не се четат след всеки въпрос. */
  const isShort = choices => choices.every(c => c.label.split('/')[0].trim().split(' ').length <= lines.shortWords);

  const listed = names => {
    const quoted = names.map(name => fill(lines.quote, { name }));
    return quoted.length < 2 ? quoted.join('') : fill(lines.or, { names: quoted.slice(0, -1).join(', '), last: quoted.at(-1) });
  };
  const options = choices => choices.map((c, i) => `${places[i]}: ${sentence(c.label)}`).join(' ');

  /** Как се отговаря. */
  const howTo = (choices, picks = 1) => {
    if (isScale(choices)) return fill(lines.howScale, { count: counts[choices.length] });
    if (picks === choices.length) return lines.howRanking;
    if (picks > 1) return fill(lines.howSeveral, { count: counts[picks] });
    if (isShort(choices)) return fill(lines.howShort, { options: listed(choices.map(c => nameOf(c.label))) });
    return lines.howOwn;
  };

  return {
    howTo,
    /** Ключ за „същите отговори“: при тях указанието не се повтаря. */
    kindOf: ({ choices, picks }) => (isShort(choices) ? choices.map(c => c.label).join('|') : 'own') + picks,
    /** Самият въпрос; собствените му отговори се изреждат след него. */
    question({ text, choices, picks }) {
      const own = !isShort(choices) && picks < choices.length;
      return own ? `${sentence(text.replace(/\s*:$/, '.'))} ${options(choices)}` : sentence(text);
    },
    greeting: () => lines.greeting,
    acknowledge: beat => acknowledgements[beat % acknowledgements.length],
    goingBack: () => lines.goingBack,
    silence: turn => fill(lines.silence, { how: howTo(turn.choices, turn.picks) }),
    unclear: turn => fill(lines.unclear, { how: howTo(turn.choices, turn.picks) }),
    waiting: () => lines.waiting,
    more: missing => (missing === 1 ? lines.oneMore : capital(fill(lines.more, { count: counts[missing] }))),
    closing: text => fill(lines.closing, { text }),
  };
}
