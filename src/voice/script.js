/* Репликите на водещия. Чисти функции: въпрос и отговори → текст за изговаряне. */
const PLACES = ['Първо', 'Второ', 'Трето', 'Четвърто', 'Пето', 'Шесто'];
const COUNTS = ['', 'един', 'два', 'три', 'четири', 'пет', 'шест'];
const ACKS = ['Добре.', 'Разбирам.', 'Ясно.', 'Благодаря.', 'Добре, продължаваме.'];

const sentence = s => (/[.!?…]$/.test(s.trim()) ? s.trim() : s.trim().replace(/[,;:]$/, '') + '.');
const lower = s => s.toLowerCase();

const isScale = choices => choices.every(c => /^\d/.test(c.label));
/** Кратки отговори („Да“, „Не съм съгласен“), които не се четат след всеки въпрос. */
const isShort = choices => choices.every(c => c.label.split('/')[0].trim().split(' ').length <= 3);

function listed(names) {
  const quoted = names.map(n => `„${n}“`);
  return quoted.length < 2 ? quoted.join('') : `${quoted.slice(0, -1).join(', ')} или ${quoted.at(-1)}`;
}

/** Как се отговаря. */
export function howTo(choices, picks = 1) {
  if (isScale(choices)) return `Отговаряйте с число от едно до ${COUNTS[choices.length]}. Едно е най-малко, ${COUNTS[choices.length]} е най-много.`;
  if (picks === choices.length) return 'Назовете фигурите една след друга, като започнете с вашата.';
  if (picks > 1) return `Кажете номерата на ${COUNTS[picks]} от тях.`;
  if (isShort(choices)) return `Отговаряйте с ${listed(choices.map(c => lower(c.label.split(/[/,]/)[0].trim())))}.`;
  return 'Кажете кой отговор ви е най-близък: първото, второто и така нататък.';
}

/** Ключ за „същите отговори“: при тях указанието не се повтаря. */
export const kindOf = ({ choices, picks }) => (isShort(choices) ? choices.map(c => c.label).join('|') : 'own') + picks;

const options = choices => choices.map((c, i) => `${PLACES[i]}: ${sentence(c.label)}`).join(' ');

/** Самият въпрос; собствените му отговори се изреждат след него. */
export function question({ text, choices, picks }) {
  const own = !isShort(choices) && picks < choices.length;
  return own ? `${sentence(text.replace(/:$/, '.'))} ${options(choices)}` : sentence(text);
}

export const greeting = () => 'Здравейте! Аз ще ви питам, а вие ми отговаряйте на глас.';
export const acknowledge = beat => ACKS[beat % ACKS.length];
export const goingBack = () => 'Добре, връщаме се.';
export const silence = turn => `Не ви чух. ${howTo(turn.choices, turn.picks)}`;
export const unclear = turn => `Не ви разбрах. ${howTo(turn.choices, turn.picks)}`;
export const waiting = () => 'Ще ви изчакам. Когато сте готови, натиснете „Продължи“.';
export const more = missing => (missing === 1 ? 'Още един.' : `Още ${COUNTS[missing]}.`);
export const closing = text => `Благодаря ви. Ето какво показват отговорите ви. ${text}`;
