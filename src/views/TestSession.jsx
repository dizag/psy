import { useRun } from '../hooks/useRun.js';
import { HOST_FRAMES } from '../cast/cast.js';
import { usePreload } from '../hooks/usePreload.js';
import { Quiz } from './Quiz.jsx';
import { Result } from './Result.jsx';

/** Свързва едно попълване с екрана за въпроси или за резултат. */
export function TestSession({ test, onExit }) {
  const run = useRun(test);
  usePreload(HOST_FRAMES);
  return run.finished
    ? <Result test={test} beat={run.pages.length} answers={run.answers} onExit={onExit} onRestart={run.restart} />
    : <Quiz test={test} run={run} onExit={onExit} />;
}
