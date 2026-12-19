import { useState } from 'react';
import { score, interpret, maxScore } from '../core.js';
import { hostFor } from '../cast/casting.js';
import { chosenLabel, lineOf } from '../lib/choices.js';
import { hyphenateLong } from '../lib/hyphenate.js';
import { BalloonCloseup } from '../components/BalloonCloseup.jsx';
import { Button } from '../components/Button.jsx';
import { Stage } from '../components/Stage.jsx';
import { ThoughtTitle } from '../components/ThoughtTitle.jsx';
import { Tray } from '../components/Tray.jsx';
import './Result.css';

const NO_KEY = 'В книгата няма тълкуване за този резултат.';

/** „ВИЕ СЕ ОТНАСЯТЕ КЪМ ЕКСТРАВЕРТИТЕ, АКО:“ -> „екстравертите“ */
const axisName = label => label.replace(/^вие се отнасяте към\s+|,?\s*ако:?$/gi, '').toLowerCase();

/** Голямото число според вида оценяване: код, брой „да“ или точки. */
function Headline({ test, res }) {
  const type = test.scoring.type;
  if (type === 'majority_code') return <p className="bigscore">{res.code ?? '—'}<small>вашият код</small></p>;
  if (type === 'count_yes_per_group') {
    return (
      <ul className="axes">
        {test.scoring.axes.map(a => <li key={a.id}>Към {axisName(a.label)}: <b>{res.axes[a.id] ?? 0}&nbsp;„да“</b></li>)}
      </ul>
    );
  }
  const max = maxScore(test);
  return <p className="bigscore">{res.total}<small>{max ? `от ${max} точки` : 'точки'}</small></p>;
}

function answerLabel(test, q, value) {
  if (test.answer_mode === 'checkbox') return value?.length ? 'да' : 'не';
  if (!value) return 'няма отговор';
  return chosenLabel(test, q, value);
}

function Review({ test, answers, points }) {
  return (
    <details className="card review">
      <summary>Моите отговори</summary>
      <ol>
        {test.questions.map(q => (
          <li key={q.id}>
            <span>{q.num ? `${q.num}. ` : ''}{lineOf(q)}</span>
            <b>{answerLabel(test, q, answers[q.id])}{points[q.id] != null && ` (${points[q.id]} т.)`}</b>
          </li>
        ))}
      </ol>
    </details>
  );
}

export function Result({ test, beat, answers, onExit, onRestart }) {
  const ages = test.interpretation?.age_selector;
  const [age, setAge] = useState(ages?.[0].id ?? null);
  const res = score(test, answers);
  const meaning = interpret(test, { ...res, age });
  const host = hostFor(test.number, beat);
  return (
    <main className="result">
      <header className="result-head">
        <Button onClick={onExit}>Всички тестове</Button>
        <Button onClick={onRestart}>Отначало</Button>
      </header>
      <Stage host={host} shape="shout">
        <h1>{hyphenateLong(test.title)}</h1>
        <Headline test={test} res={res} />
      </Stage>
      <Tray tone={host.backdrop}>
        <ThoughtTitle side={host.side}>Какво означава</ThoughtTitle>
        {ages && (
          <div className="agepick" role="group" aria-label="Възраст">
            <span>Възраст</span>
            {ages.map(a => (
              <button key={a.id} type="button" aria-pressed={age === a.id} onClick={() => setAge(a.id)}>{a.label}</button>
            ))}
          </div>
        )}
        <BalloonCloseup>
          <p className="meaning">{meaning.text || meaning.note || NO_KEY}</p>
        </BalloonCloseup>
        <Review test={test} answers={answers} points={res.perQuestion} />
        {test.data_gaps?.length > 0 && (
          <details className="card">
            <summary>Бележки за точността на текста</summary>
            <ul className="gaps">{test.data_gaps.map(g => <li key={g}>{g}</li>)}</ul>
          </details>
        )}
      </Tray>
    </main>
  );
}
