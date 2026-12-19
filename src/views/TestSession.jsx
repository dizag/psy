import { useRun } from '../hooks/useRun.js';
import { Quiz } from './Quiz.jsx';
import { Result } from './Result.jsx';

/** Свързва едно попълване с екрана за въпроси или за резултат. */
export function TestSession({ test, onExit }) {
  const run = useRun(test);
  return run.finished
    ? <Result test={test} answers={run.answers} onExit={onExit} onRestart={run.restart} />
    : <Quiz test={test} run={run} onExit={onExit} />;
}
