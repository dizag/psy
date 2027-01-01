import { useState } from 'react';
import { score, interpret, maxScore } from '../core.js';
import { hostFor, talkingHostFor } from '../cast/casting.js';
import { useLanguage } from '../hooks/useLanguage.js';
import { useText } from '../i18n/useText.js';
import { chosenLabel } from '../lib/choices.js';
import { hyphenateLong } from '../lib/hyphenate.js';
import { BalloonCloseup } from '../components/BalloonCloseup.jsx';
import { Figure } from '../components/Figure.jsx';
import { IconButton } from '../components/IconButton.jsx';
import { LIST, RESTART } from '../components/icons.jsx';
import { Stage } from '../components/Stage.jsx';
import { ThoughtTitle } from '../components/ThoughtTitle.jsx';
import { Tray } from '../components/Tray.jsx';
import { voiceLevel } from '../voice/level.js';
import { phrasebookFor } from '../voice/phrasebook.js';
import { useReading } from '../voice/useReading.js';
import { useRoom } from '../voice/useRoom.js';
import { VoiceControls } from './VoiceControls.jsx';
import './Result.css';

/** Голямото число според вида оценяване: код, брой „да“, основна фигура или точки. */
function Headline({ test, res }) {
  const t = useText();
  const type = test.scoring.type;
  if (type === 'majority_code') return <p className="bigscore">{res.code ?? '—'}<small>{t('result.code')}</small></p>;
  if (type === 'count_yes_per_group') {
    return (
      <ul className="axes">
        {test.scoring.axes.map(a => <li key={a.id}>{t('result.group', { group: a.label })} <b>{t('result.group_count', { count: res.axes[a.id] ?? 0 })}</b></li>)}
      </ul>
    );
  }
  if (type === 'ranking') {
    const [first] = test.questions;
    return <p className="bigfigure"><Figure id={res.order[0]} />{chosenLabel(test, first, res.order[0])}</p>;
  }
  const max = maxScore(test);
  return <p className="bigscore">{res.total}<small>{max ? t('result.max', { max }) : t('result.points')}</small></p>;
}

function answerLabel(t, test, q, value) {
  if (test.answer_mode === 'checkbox') return t(value?.length ? 'result.yes' : 'result.no');
  if (!value) return t('result.no_answer');
  return chosenLabel(test, q, value);
}

function Review({ test, answers, points }) {
  const t = useText();
  const shown = q => {
    const answer = answerLabel(t, test, q, answers[q.id]);
    return points[q.id] == null ? answer : t('result.answer_points', { answer, points: points[q.id] });
  };
  return (
    <details className="card review">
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

export function Result({ test, beat, answers, onExit, onRestart }) {
  const t = useText();
  const ages = test.interpretation?.age_selector;
  const [age, setAge] = useState(ages?.[0].id ?? null);
  const res = score(test, answers);
  const meaning = interpret(test, { ...res, age }, axis => t('result.axis', axis));
  const text = meaning.text || t(`result.${meaning.note ?? 'no_text'}`);
  const [language] = useLanguage();
  const { status } = useRoom();
  const spoken = status === 'on';
  const host = spoken ? talkingHostFor(test.number) : hostFor(test.number, beat);
  const talk = useReading({ active: spoken, text: phrasebookFor(language).script.closing(text), voice: host.character.voice });
  return (
    <main className="result">
      <header className="result-head">
        <IconButton label={t('nav.all')} icon={LIST} onClick={onExit} />
        <IconButton label={t('nav.restart')} icon={RESTART} onClick={onRestart} />
      </header>
      <Stage host={host} level={talk.activity === 'speaking' ? voiceLevel : undefined} shape="shout">
        <h1>{hyphenateLong(test.title)}</h1>
        <Headline test={test} res={res} />
      </Stage>
      <Tray tone={host.backdrop}>
        <ThoughtTitle side={host.side}>{t('result.meaning')}</ThoughtTitle>
        {ages && (
          <div className="agepick" role="group" aria-label={t('result.age')}>
            <span>{t('result.age')}</span>
            {ages.map(a => (
              <button key={a.id} type="button" aria-pressed={age === a.id} onClick={() => setAge(a.id)}>{a.label}</button>
            ))}
          </div>
        )}
        <BalloonCloseup>
          <p className="meaning">{text}</p>
        </BalloonCloseup>
        <Review test={test} answers={answers} points={res.perQuestion} />
      </Tray>
      {status !== 'off' && <VoiceControls talk={talk} />}
    </main>
  );
}
