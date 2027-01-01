import { useText } from '../i18n/useText.js';
import { choicesOf, picksOf } from '../lib/choices.js';
import { Button } from '../components/Button.jsx';
import { Checklist } from '../components/Checklist.jsx';
import { Choices } from '../components/Choices.jsx';
import { Ranking } from '../components/Ranking.jsx';
import './AnswerArea.css';

function CheckAnswers({ page, run }) {
  const t = useText();
  return (
    <>
      <Checklist questions={page.qs} answers={run.answers} onToggle={run.toggle} />
      <div className="quiz-next"><Button primary onClick={run.next}>{t('quiz.done')}</Button></div>
    </>
  );
}

/** Какво се подава на въпрос с готови отговори. */
const fieldOf = ({ test, page: { qs: [question] }, run, draft }) => ({
  choices: choicesOf(test, question),
  value: draft.length ? draft : run.answers[question.id],
  onAnswer: value => run.answer(question.id, value),
});

function RankingAnswer(props) {
  return <Ranking key={`${props.draft}`} {...fieldOf(props)} />;
}

function ChoiceAnswer(props) {
  const [question] = props.page.qs;
  return <Choices key={`${question.id} ${props.draft}`} picks={picksOf(question)} {...fieldOf(props)} />;
}

const AREAS = { checkgroup: CheckAnswers, ranking: RankingAnswer };

/** Отговорите според вида на страницата: списък, подреждане или избор.
 *  draft са казаните на глас, но още незаписани отговори. */
export function AnswerArea(props) {
  const Area = AREAS[props.page.kind] ?? ChoiceAnswer;
  return <Area {...props} />;
}
