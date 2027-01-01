import { answeredCount } from '../core.js';

/** Напредъкът според начина на питане:
 *  page – списък на една страница, брои се по страници;
 *  spoken – списък на глас, твърденията са едно по едно и beat е поредното;
 *  question – въпрос по въпрос, броят се отговорените.
 *  Дава done от total за лентата и step от steps за надписа. */
const KINDS = {
  page: ({ run }) => ({ done: run.index, total: run.pages.length, step: run.index + 1, steps: run.pages.length }),
  spoken: ({ test, beat }) => ({ done: beat, total: test.questions.length, step: beat + 1, steps: test.questions.length }),
  question: ({ test, run }) => ({
    done: answeredCount(test, run.answers), total: test.questions.length, step: run.index + 1, steps: run.pages.length,
  }),
};

export const progressOf = (kind, state) => KINDS[kind](state);
