// Разбиране на казаното и разговорът за един въпрос (node scripts/voice.test.mjs)
import assert from 'node:assert';
import fs from 'node:fs';
import { withTexts } from '../src/i18n/withTexts.js';
import { ask } from '../src/voice/conversation.js';
import { phrasebookFor } from '../src/voice/phrasebook.js';
import { sentencesOf } from '../src/voice/piper/sentences.js';
import { LeadIn } from '../src/voice/recognizers/leadIn.js';
import { once, withSecondTry } from '../src/voice/recognizers/secondTry.js';
import { Listener } from '../src/voice/listener.js';
import { HOSTS } from '../src/cast/cast.js';
import { sourceFor } from '../src/voice/sources/index.js';
import { choicesOf, isShared, picksOf } from '../src/lib/choices.js';

let fails = 0;
const t = async (name, fn) => {
  try { await fn(); console.log('  ok  ' + name); }
  catch (e) { fails++; console.log('FAIL  ' + name + '\n      ' + e.message); }
};
const read = path => JSON.parse(fs.readFileSync(new URL(`../public/tests/${path}.json`, import.meta.url)));
const load = (id, language = 'bg') => (language === 'bg' ? read(id) : withTexts(read(id), read(`${language}/${id}`)));
const IDS = fs.readdirSync(new URL('../public/tests/', import.meta.url)).filter(n => /^T\d+\.json$/.test(n)).map(n => n.slice(0, -5));
const at = (id, qid, language) => {
  const test = load(id, language), q = qid ? test.questions.find(x => x.id === qid) : test.questions[0];
  return { text: q.text, choices: choicesOf(test, q), shared: isShared(q), picks: test.answer_mode === 'ranking' ? 5 : picksOf(q) };
};
/** Очаква номера на отговора (от 0), молба или null за „не разбрах“. */
const { script, matchReply } = phrasebookFor('bg');
const hears = (turn, pairs, { matchReply } = phrasebookFor('bg')) => {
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
  for (const f of IDS) {
    const test = load(f);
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
    said, seen, phrases: phrasebookFor('bg'),
    speaker: { say: async text => { said.push(text); } },
    listener: { hear: async ({ onListening }) => { onListening(); return replies.shift() ?? ''; } },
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
await t('всеки водещ има свой глас на всеки език', () => {
  const ids = HOSTS.map(({ character }) => character.voice);
  for (const language of ['bg', 'en', 'fr']) {
    const { voices } = sourceFor(language).speech;
    assert.equal(new Set(ids.map(id => JSON.stringify(voices[id] ?? assert.fail(`${language} ${id}`)))).size, HOSTS.length);
  }
});
await t('слушане: чака модела, после слуша', async () => {
  const engine = { load() {}, accept() {}, finish() { this.onEvent({ type: 'finished' }); }, dispose() {} }, seen = [];
  const listener = new Listener({ engine, createMicrophone: () => ({ start: async () => {}, stop: async () => {} }) });
  const loaded = listener.load(() => {}), signal = new AbortController().signal;
  const heard = listener.hear({ signal, onPreparing: () => seen.push('preparing'), onListening: () => seen.push('listening') });
  await new Promise(resolve => { setTimeout(resolve, 20); });
  assert.deepEqual(seen, ['preparing']);
  engine.onEvent({ type: 'ready' });
  await loaded; await new Promise(resolve => { setTimeout(resolve, 20); });
  engine.onEvent({ type: 'phrase', text: 'да' });
  assert.equal(await heard, 'да');
  assert.deepEqual(seen, ['preparing', 'listening']);
});
await t('слушане: отказ, докато моделът се сваля', async () => {
  const listener = new Listener({ engine: { load() {}, dispose() {} }, createMicrophone: () => assert.fail('микрофон') });
  const control = new AbortController(), heard = listener.hear({ signal: control.signal });
  control.abort();
  assert.equal(await heard, '');
});
await t('репликите: указание и изреждане', () => {
  const say = turn => script.howTo(turn);
  assert.equal(say(at('T14')), 'Отговаряйте с „да“, „не знам“ или „не“.');
  assert.match(say(at('T32')), /от едно до четири/);
  const turn = at('T20'), line = script.question(turn);
  for (const { label } of turn.choices) assert.ok(line.includes(label.replace(/[.;,:]$/, '')), label);
});

await t('репликите: общите отговори не се четат след всеки въпрос', () => {
  assert.equal(script.howTo(at('T16')), 'Отговаряйте с „да“, „не знам“ или „не“.');
  for (const language of ['bg', 'en', 'fr']) {
    for (const id of IDS) {
      const turn = at(id, null, language);
      if (turn.shared) assert.ok(phrasebookFor(language).script.question(turn).length <= turn.text.trim().length + 1, `${language} ${id}`);
    }
  }
});
await t('репликите: номерата на отговорите не се четат', () => {
  for (const language of ['bg', 'en', 'fr']) {
    const book = phrasebookFor(language);
    for (const id of IDS) {
      for (const { id: qid } of load(id, language).questions) {
        const turn = at(id, qid, language), line = book.script.question(turn);
        let rest = line; // без въпроса и отговорите не остава нищо освен препинателни знаци
        for (const text of [turn.text, ...turn.choices.map(c => c.label)]) rest = rest.replace(text.trim().replace(/[\s.,;:]+$/, ''), '');
        assert.doesNotMatch(rest, /[\p{L}\d]/u, `${language} ${id} ${qid}: ${rest}`);
      }
    }
  }
});

/** Един и същ набор за другите езици: [тест, въпрос, [казано, очаквано]…]. */
const ABROAD = {
  en: {
    places: ['the first', 'the second', 'the third', 'the fourth', 'the fifth', 'the sixth'],
    how: [['T14', /^Answer with “yes”, “i don’t know” or “no”\.$/i], ['T32', /from one to four/], ['T20', /its own words or its number/]],
    hears: [
      ['T18', [['Yes.', 0], ['no...', 1], ['Yeah, sure.', 0], ['Of course not.', 1], ['I think so', 0], ["I don't think so.", 1], ['not really', 1], ['no, never', 1],
        ['Stop.', 'stop'], ['Repeat.', 'repeat'], ["I didn't hear you.", 'repeat'], ['Go back.', 'back'], ['yes no', null], ['pizza', null], ['', null], ['know', 1]]],
      ['T14', [["I don't know.", 1], ['I don’t know', 1], ['not sure', 1], ['sometimes', 1], ['it depends', 1], ['no', 2], ["No, I don't.", 2]]],
      ['T16', [["I don't know", 1], ['it varies', 1], ['yes', 0]]],
      ['T19', [['agree', 0], ['I agree.', 0], ['Partly agree.', 1], ['partly', 1], ['disagree', 2], ["I don't agree.", 2], ['yes', 0], ['no', 2], ['often', 0], ['never', 2]]],
      ['T34', [['often', 0], ['sometimes', 1], ['never', 2], ['from time to time', 1], ['not often', 1], ['no never', 2]]],
      ['T32', [['one', 0], ['Two.', 1], ['3.', 2], ['number four', 3], ['too', 1], ['most', 3], ['least', 0]]],
      ['T20', [['The first one.', 0], ['second', 1], ['the last one', 2], ['b', 1], ['the second one is closest to me', 1], ['at first I love pizza and wine', null]]],
      ['T37', [['circle triangle square', [3, 1, 0]], ['rectangle', [2]], ['the zigzag', [4]], ['the square and the circle', [0, 3]]]],
    ],
  },
  fr: {
    places: ['le premier', 'la deuxième', 'la troisième', 'le quatrième', 'la cinquième', 'le sixième'],
    how: [['T14', /^Répondez par « oui », « je ne sais pas » ou « non »\.$/], ['T32', /de un à quatre/], ['T20', /ses mots ou par son numéro/]],
    hears: [
      ['T18', [['Oui.', 0], ['Non...', 1], ['Bien sûr.', 0], ['Bien sûr que non.', 1], ['Pas du tout.', 1], ['Je pense que oui', 0], ['non, jamais', 1], ['nom', 1],
        ['Stop.', 'stop'], ['Répétez.', 'repeat'], ["Je n'ai pas entendu.", 'repeat'], ['Retour.', 'back'], ['Revenir en arrière', 'back'], ['oui non', null], ['pizza', null]]],
      ['T14', [['Je ne sais pas.', 1], ['Je sais pas', 1], ['Ça dépend.', 1], ['parfois', 1], ['oui et non', 1], ['non', 2], ['je ne suis pas sûre', 1]]],
      ['T16', [['Je ne sais pas', 1], ['cela dépend', 1], ['oui', 0]]],
      ['T19', [["D'accord.", 0], ['D’accord', 0], ["Je suis d'accord.", 0], ["En partie d'accord.", 1], ['en partie', 1], ["Pas d'accord.", 2], ["Je ne suis pas d'accord.", 2], ['oui', 0], ['non', 2], ['souvent', 0]]],
      ['T34', [['souvent', 0], ['parfois', 1], ['Jamais.', 2], ['de temps en temps', 1], ['pas souvent', 1], ['non jamais', 2]]],
      ['T32', [['un', 0], ['Deux.', 1], ['3.', 2], ['numéro quatre', 3], ['hein', 0], ['le plus', 3], ['le moins', 0]]],
      ['T20', [['La première.', 0], ['deuxième', 1], ['la dernière', 2], ['b', 1], ['la deuxième me correspond le mieux', 1]]],
      ['T37', [['cercle triangle carré', [3, 1, 0]], ['rectangle', [2]], ['le zigzag', [4]], ['le carré et le cercle', [0, 3]]]],
    ],
  },
};
for (const [language, { places, how, hears: cases }] of Object.entries(ABROAD)) {
  const book = phrasebookFor(language);
  for (const [id, pairs] of cases) await t(`${language} ${id}`, () => hears(at(id, null, language), pairs, book));
  await t(`${language}: всеки отговор се познава по номера и по текста си`, () => {
    for (const id of IDS) {
      const test = load(id, language);
      if (test.answer_mode !== 'radio') continue;
      for (const q of test.questions) {
        const choices = choicesOf(test, q), picks = picksOf(q);
        choices.forEach((c, i) => {
          assert.deepEqual(book.matchReply(places[i], choices, picks).ids, [c.id], `${id} ${q.id} ${places[i]}`);
          if (picks === 1) assert.deepEqual(book.matchReply(c.label, choices, 1).ids, [c.id], `${id} ${q.id}: „${c.label}“`);
        });
      }
    }
  });
  await t(`${language}: общите скали се казват като на български`, () => {
    for (const id of IDS) {
      const { answer_mode: mode, questions } = load(id);
      if (mode === 'checkbox') continue;
      for (const { id: qid, options } of questions) {
        if (options) continue; // собствените отговори са с различна дължина в превода
        const own = lang => phrasebookFor(lang).script.kindOf(at(id, qid, lang)).startsWith('own');
        assert.equal(own(language), own('bg'), `${id} ${qid}`);
      }
    }
  });
  await t(`${language}: указанието`, () => {
    for (const [id, want] of how) { const turn = at(id, null, language); assert.match(book.script.howTo(turn), want); }
  });
  await t(`${language}: никъде не остава празно място`, () => {
    for (const turn of ['T14', 'T20', 'T32', 'T37'].map(id => at(id, null, language))) {
      const all = [book.script.question(turn), book.script.silence(turn), book.script.unclear(turn), book.script.more(3), book.script.closing('x')].join(' ');
      assert.doesNotMatch(all, /[{}]|undefined/);
    }
  });
}

await t('изреченията за гласа Piper', () => {
  const plain = text => sentencesOf(text).map(parts => parts.map(({ words, mark }) => words + mark).join(' '));
  assert.deepEqual(plain('Bonjour ! Un, deux : trois. « Oui » ou « non »…'), ['Bonjour!', 'Un, deux: trois.', 'Oui ou non.'].map(s => s.replace('Oui ou non', 'Oui   ou   non')));
  assert.deepEqual(plain('Really?! Yes\nNo'), ['Really?', 'Yes.', 'No.']);
  assert.deepEqual(plain(' ... '), []);
});
await t('готовото начало се маха от чутото', () => {
  const lead = new LeadIn(new Float32Array(16000), 16000, 'is');
  assert.equal(lead.before(new Float32Array(8000)).length, 16000 + 8000 + 8000);
  assert.deepEqual(lead.strip([{ text: 'is:', start: 0.7, end: 1 }, { text: 'No.', start: 1.1, end: 1.4 }]).map(w => w.text), ['No.']);
  assert.deepEqual(lead.strip([{ text: 'is.', start: 1, end: 1.2 }, { text: 'No.', start: 1.3, end: 1.6 }]).map(w => w.text), ['No.']);
});
await t('втори опит само при нечута кратка реплика', () => {
  const heard = [], hears = answers => withSecondTry({ recognize: sound => { heard.push(sound.length); return answers.shift(); } }, 16000);
  assert.equal(hears(['', 'Deux. Deux.']).recognize(new Float32Array(8000)), 'deux');
  assert.equal(hears(['Oui.']).recognize(new Float32Array(8000)), 'Oui.');
  assert.equal(hears(['']).recognize(new Float32Array(48000)), '');
  assert.deepEqual(heard, [8000, 16000, 8000, 48000]);
  assert.equal(once('Je ne sais pas.'), 'Je ne sais pas.');
});

console.log(fails ? `${fails} FAILED` : 'ALL OK');
process.exit(fails ? 1 : 0);
