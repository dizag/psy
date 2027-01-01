import { useText } from '../i18n/useText.js';
import { IconButton } from '../components/IconButton.jsx';
import { ARROW_LEFT, LIST } from '../components/icons.jsx';
import './QuizHead.css';

/** Навигацията и напредъкът над сцената. progress е от progressOf; без onBack няма накъде назад. */
export function QuizHead({ title, progress, onExit, onBack }) {
  const t = useText();
  const { done, total, step, steps } = progress;
  return (
    <header className="quiz-head">
      <IconButton label={t('nav.all')} icon={LIST} onClick={onExit} />
      <p className="quiz-title">{title}</p>
      <IconButton label={t('nav.back')} icon={ARROW_LEFT} onClick={onBack} disabled={!onBack} />
      <div className="quiz-progress">
        <progress value={done} max={total} aria-label={t('quiz.progress')} />
        <p className="qnum">{t('quiz.step', { step, total: steps })}</p>
      </div>
    </header>
  );
}
