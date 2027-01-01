import { useText } from '../i18n/useText.js';
import { chosenLabel } from '../lib/choices.js';
import './Review.css';

function answerLabel(t, test, q, value) {
  if (test.answer_mode === 'checkbox') return t(value?.length ? 'result.yes' : 'result.no');
  if (!value) return t('result.no_answer');
  return chosenLabel(test, q, value);
}

/** Всички въпроси с дадените отговори и точките им. */
export function Review({ test, answers, points }) {
  const t = useText();
  const shown = q => {
    const answer = answerLabel(t, test, q, answers[q.id]);
    return points[q.id] == null ? answer : t('result.answer_points', { answer, points: points[q.id] });
  };
  return (
    <details className="review">
      <summary>{t('result.answers')}</summary>
      <ol>
        {test.questions.map(q => (
          <li key={q.id}>
            <span>{q.num ? `${q.num}. ` : ''}{q.text}</span>
            <b>{shown(q)}</b>
          </li>
        ))}
      </ol>
    </details>
  );
}
