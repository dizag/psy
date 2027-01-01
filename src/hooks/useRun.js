import { useEffect, useMemo, useState } from 'react';
import { pages, pageAnswered } from '../core.js';
import { remembered } from '../lib/remembered.js';

/** Отговорите живеят, докато е отворен разделът. */
const savedFor = test => remembered('answers:' + test.id, () => sessionStorage);

function load(test) {
  try { return JSON.parse(savedFor(test).read()) || {}; } catch { return {}; }
}

/** Завършен тест започва отначало; прекъснат продължава от първия пропуск. */
function boot(test, list) {
  const saved = load(test);
  const gap = list.findIndex(p => !pageAnswered(test, p, saved));
  return gap === -1 ? { answers: {}, index: 0 } : { answers: saved, index: gap };
}

/** Едно попълване на тест: отговори, текуща страница, край. */
export function useRun(test) {
  const list = useMemo(() => pages(test), [test]);
  const [run, setRun] = useState(() => boot(test, list));

  useEffect(() => {
    savedFor(test).write(JSON.stringify(run.answers));
  }, [run.answers, test]);

  return {
    pages: list,
    answers: run.answers,
    index: run.index,
    page: list[run.index] ?? null,
    finished: run.index >= list.length,
    /** Записва отговор и отива на първия неотговорен въпрос (или към резултата). */
    answer: (qid, value) => setRun(r => {
      const answers = { ...r.answers, [qid]: value };
      const gap = list.findIndex(p => !pageAnswered(test, p, answers));
      return { answers, index: gap === -1 ? list.length : gap };
    }),
    toggle: qid => setRun(r => ({
      ...r, answers: { ...r.answers, [qid]: r.answers[qid]?.length ? [] : ['yes'] },
    })),
    mark: (qid, yes) => setRun(r => ({ ...r, answers: { ...r.answers, [qid]: yes ? ['yes'] : [] } })),
    next: () => setRun(r => ({ ...r, index: Math.min(list.length, r.index + 1) })),
    back: () => setRun(r => ({ ...r, index: Math.max(0, r.index - 1) })),
    restart: () => setRun({ answers: {}, index: 0 }),
  };
}
