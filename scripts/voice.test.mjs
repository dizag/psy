// Разбиране на казаното и разговорът за един въпрос (node scripts/voice.test.mjs)
import assert from 'node:assert';
import fs from 'node:fs';
import { matchReply } from '../src/voice/matchReply.js';
import { ask } from '../src/voice/conversation.js';
import * as script from '../src/voice/script.js';
import { choicesOf, picksOf } from '../src/lib/choices.js';

let fails = 0;
const t = async (name, fn) => {
  try { await fn(); console.log('  ok  ' + name); }
  catch (e) { fails++; console.log('FAIL  ' + name + '\n      ' + e.message); }
};
const load = id => JSON.parse(fs.readFileSync(new URL(`../public/tests/${id}.json`, import.meta.url)));
const at = (id, qid) => {
  const test = load(id), q = qid ? test.questions.find(x => x.id === qid) : test.questions[0];
  return { text: q.text, choices: choicesOf(test, q), picks: test.answer_mode === 'ranking' ? 5 : picksOf(q) };
};
/** Очаква номера на отговора (от 0), молба или null за „не разбрах“. */
const hears = (turn, pairs) => {
  for (const [said, want] of pairs) {
    const r = matchReply(said, turn.choices, turn.picks);
    const got = r.kind === 'answer' ? r.ids.map(id => turn.choices.findIndex(c => c.id === id)) : r.kind === 'command' ? r.name : null;
    const expected = typeof want === 'number' ? [want] : want;
    assert.deepEqual(got, expected, `„${said}“ → ${JSON.stringify(got)}, очаквано ${JSON.stringify(expected)}`);
  }
};

await t('да / не', () => hears(at('T18'), [
  ['да', 0], ['Да.', 0], ['ами да', 0], ['разбира се', 0], ['не', 1], ['не, никога', 1], ['мисля че да', 0], ['по-скоро не', 1],
  ['не мога да кажа', null], ['да спрем', 'stop'], ['повторете въпроса', 'repeat'], ['назад', 'back'],
  ['мога да се справя', null], ['да не', null], ['', null],
  ['на', 1], ['него', 1], ['на него', null],
]));
await t('да / не / не знам', () => hears(at('T14'), [
  ['да', 0], ['не', 2], ['не знам', 1], ['не съм сигурна', 1], ['понякога', 1], ['зависи', 1], ['не мога да преценя', 1],
]));
await t('съгласен / отчасти / не съм', () => hears(at('T19'), [
  ['съгласен', 0], ['съгласна съм', 0], ['отчасти съгласна', 1], ['отчасти', 1], ['не съм съгласен', 2], ['да', 0], ['не', 2], ['донякъде', 1],
  ['понякога', 1], ['често', 0], ['никога', 2],
]));
await t('често / понякога / никога', () => hears(at('T34'), [['често', 0], ['понякога', 1], ['никога', 2], ['не никога', 2], ['нито веднъж', 2]]));
await t('скала 1–4', () => hears(at('T32'), [
  ['едно', 0], ['две', 1], ['три', 2], ['четири', 3], ['четворка', 3], ['най-много', 3], ['най-малко', 0], ['4', 3],
]));
await t('собствени отговори: номер, буква, думи', () => hears(at('T20'), [
  ['първото', 0], ['второто', 1], ['третото', 2], ['последното', 2], ['вариант б', 1], ['в', 2],
  ['второто ми е най близко', 1], ['разглеждам какво виси по стените', 2], ['масите и столовете', 0], ['обичам пица', null],
]));
await t('собствени отговори, които започват с да/не', () => {
  hears(at('T25', 'Q2'), [['не', 0], ['да', 1], ['винаги критикувам когато има грешки', 2]]);
  hears(at('T36', 'Q2'), [['да', 0], ['не', 1], ['не знам', 2]]);
});
await t('подреждане на фигури', () => hears(at('T37'), [
  ['кръг триъгълник квадрат', [3, 1, 0]], ['правоъгълника', [2]], ['зигзаг', [4]], ['квадрата и кръга', [0, 3]],
]));
await t('всеки отговор от всеки тест се познава по номера си', () => {
  for (const f of fs.readdirSync(new URL('../public/tests/', import.meta.url)).filter(n => /^T\d+\.json$/.test(n))) {
    const test = load(f.slice(0, -5));
    if (test.answer_mode !== 'radio') continue;
    for (const q of test.questions) {
      const choices = choicesOf(test, q), picks = picksOf(q);
      choices.forEach((c, i) => {
        assert.deepEqual(matchReply(['първото', 'второто', 'третото', 'четвъртото', 'петото', 'шестото'][i], choices, picks).ids, [c.id], `${f} ${q.id}`);
        if (picks === 1) assert.deepEqual(matchReply(c.label, choices, 1).ids, [c.id], `${f} ${q.id}: „${c.label}“`);
      });
    }
  }
});

/** Водещ, който помни какво е казал, и човек с готови реплики. */
function scene(replies) {
  const said = [], seen = [];
  return {
    said, seen,
    speaker: { say: async text => { said.push(text); } },
    listener: { hear: async () => replies.shift() ?? '' },
    voice: 'woman', show: s => seen.push(s), signal: new AbortController().signal,
  };
}
await t('разговор: неясно, после отговор', async () => {
  const s = scene(['трала лала', 'да']), turn = at('T18');
  assert.deepEqual(await ask({ ...s, turn, opening: 'Здравейте!' }), { kind: 'answer', ids: [turn.choices[0].id] });
  assert.equal(s.said.length, 2);
  assert.ok(s.said[0].startsWith('Здравейте!') && s.said[1].startsWith('Не ви разбрах.'), s.said.join('\n'));
});
await t('разговор: след три мълчания изчаква', async () => {
  const s = scene([]);
  assert.deepEqual(await ask({ ...s, turn: at('T18') }), { kind: 'waiting' });
  assert.equal(s.said.length, 4);
});
await t('разговор: „повтори“ и „назад“', async () => {
  const s = scene(['повтори', 'назад']);
  assert.deepEqual(await ask({ ...s, turn: at('T18') }), { kind: 'command', name: 'back' });
  assert.equal(s.said[0], s.said[1]);
});
await t('разговор: фигурите на два пъти, последната се подразбира', async () => {
  const s = scene(['кръг и квадрат', 'триъгълник и зигзаг']);
  const r = await ask({ ...s, turn: at('T37') });
  assert.equal(r.ids.length, 5);
  assert.equal(s.said[1], 'Още три.');
});
await t('репликите: указание и изреждане', () => {
  const say = turn => script.howTo(turn.choices, turn.picks);
  assert.equal(say(at('T14')), 'Отговаряйте с „да“, „не знам“ или „не“.');
  assert.match(say(at('T32')), /от едно до четири/);
  assert.match(script.question(at('T20')), /Първо: .*Второ: .*Трето: /);
  assert.ok(!script.question(at('T18')).includes('Първо'));
});

console.log(fails ? `${fails} FAILED` : 'ALL OK');
process.exit(fails ? 1 : 0);
