import { useState } from 'react';
import { useQuizKeys } from '../hooks/useQuizKeys.js';
import { useText } from '../i18n/useText.js';
import './Choices.css';

function columns(choices) {
  const long = choices.some(c => c.label.length > 34);
  if (long) return choices.length > 4 ? 2 : 1;
  return choices.length === 4 ? 2 : Math.min(3, choices.length);
}

/** Клавишът за отговор: самото число при числова скала, иначе поредният номер. */
const hotkey = (choice, i) => Number(/^\d/.exec(choice.label)?.[0] ?? i + 1);

/** Бутони за отговор. При picks > 1 изчаква нужния брой и тогава връща масив. */
export function Choices({ choices, picks, value, onAnswer }) {
  const t = useText();
  const [marked, setMarked] = useState(() => [value ?? []].flat());

  const pick = id => {
    if (picks === 1) { onAnswer(id); return; }
    const next = marked.includes(id) ? marked.filter(x => x !== id) : [...marked, id];
    if (next.length > picks) return;
    setMarked(next);
    if (next.length === picks) onAnswer(next);
  };
  useQuizKeys({ 
    onDigit: n => {
      const c = choices.find((x, i) => hotkey(x, i) === n);
      if (c) pick(c.id);
    },
  });

  return (
    <div className="opts" style={{ '--cols': columns(choices) }}>
      {choices.map((c, i) => (
        <button key={c.id} type="button" className="opt" aria-pressed={marked.includes(c.id)} onClick={() => pick(c.id)}>
          {!/^\d/.test(c.label) && <kbd>{i + 1}</kbd>}<span>{c.label}</span>
        </button>
      ))}
      {picks > 1 && <p className="opts-count" aria-live="polite">{t('quiz.picked', { count: marked.length, total: picks })}</p>}
    </div>
  );
}
