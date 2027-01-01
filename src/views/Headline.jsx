import { maxScore } from '../core.js';
import { useText } from '../i18n/useText.js';
import { chosenLabel } from '../lib/choices.js';
import { Figure } from '../components/Figure.jsx';
import './Headline.css';

const BigScore = ({ value, unit }) => <p className="bigscore">{value}<small>{unit}</small></p>;

function Code({ res }) {
  const t = useText();
  return <BigScore value={res.code ?? '—'} unit={t('result.code')} />;
}

function Groups({ test, res }) {
  const t = useText();
  return (
    <ul className="axes">
      {test.scoring.axes.map(a => (
        <li key={a.id}>{t('result.group', { group: a.label })} <b>{t('result.group_count', { count: res.axes[a.id] ?? 0 })}</b></li>
      ))}
    </ul>
  );
}

function FirstFigure({ test, res }) {
  const [first] = res.order;
  return <p className="bigfigure"><Figure id={first} />{chosenLabel(test, test.questions[0], first)}</p>;
}

function Points({ test, res }) {
  const t = useText();
  const max = maxScore(test);
  return <BigScore value={res.total} unit={max ? t('result.max', { max }) : t('result.points')} />;
}

const KINDS = { majority_code: Code, count_yes_per_group: Groups, ranking: FirstFigure };

/** Най-важното от резултата според вида оценяване; обикновено са точките. */
export function Headline({ test, res }) {
  const Kind = KINDS[test.scoring.type] ?? Points;
  return <Kind test={test} res={res} />;
}
