import { useState } from 'react';
import { useQuizKeys } from '../hooks/useQuizKeys.js';
import { useText } from '../i18n/useText.js';
import { placeInOrder } from '../lib/ranking.js';
import { Button } from './Button.jsx';
import { Figure } from './Figure.jsx';
import './Ranking.css';

/** Подреждане по предпочитание: всяко натискане дава следващото място, а второ
 *  натискане го отменя. Отговорът е масив от id в избрания ред. */
export function Ranking({ choices, value, onAnswer }) {
  const t = useText();
  const [order, setOrder] = useState(value ?? []);
  const place = id => setOrder(now => placeInOrder(now, id, choices.map(c => c.id)));
  useQuizKeys({ onDigit: n => { if (choices[n - 1]) place(choices[n - 1].id); } });

  return (
    <div className="ranking">
      <div className="ranking-figures">
        {choices.map(({ id, label }) => {
          const at = order.indexOf(id) + 1;
          return (
            <button key={id} type="button" className="ranking-figure" aria-pressed={at > 0} onClick={() => place(id)}>
              <b className="ranking-place">{at || ''}</b>
              <Figure id={id} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
      <p className="ranking-count" aria-live="polite">{t('quiz.ranked', { count: order.length, total: choices.length })}</p>
      <Button primary disabled={order.length < choices.length} onClick={() => onAnswer(order)}>{t('quiz.done')}</Button>
    </div>
  );
}
