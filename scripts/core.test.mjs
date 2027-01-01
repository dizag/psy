// core.test.mjs — unit tests over the REAL test JSONs (run: node scripts/core.test.mjs)
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { readdirSync, readFileSync } from "node:fs";
import bg from "../src/i18n/bg.js";
import { fill, translator } from "../src/i18n/translate.js";
import * as core from "../src/core.js";
import { rotationAt } from "../src/lib/rotation.js";
import { COVER_BACKDROPS, COVER_MEN, HOSTS, POSES, frameSrc } from "../src/cast/cast.js";
import { coverFor, hostFor } from "../src/cast/casting.js";
import { placeInOrder } from "../src/lib/ranking.js";
import { withTexts } from "../src/i18n/withTexts.js";
import { LANGUAGES, SOURCE } from "../src/i18n/languages.js";
import { hyphenateLong } from "../src/lib/hyphenate.js";
import { chosenLabel, choicesOf, picksOf } from "../src/lib/choices.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(__dirname, "..", "public", "tests");
const load = id => JSON.parse(fs.readFileSync(path.join(DIR, id + ".json"), "utf8"));

let fails = 0;
const t = (name, fn) => {
  try { fn(); console.log("  ok  " + name); }
  catch (e) { fails++; console.log("FAIL  " + name + "\n      " + e.message); }
};

// ---- smoke: every test scores without crashing ----
const files = fs.readdirSync(DIR).filter(f => /^T\d+\.json$/.test(f));
t(`smoke: ${files.length} tests score cleanly`, () => {
  for (const f of files) {
    const d = load(f.slice(0, -5));
    if (d.scoring && d.scoring.type === "none_in_source") { console.log(`  --  ${f}: no scoring in source (viewer-only)`); continue; }
    const ans = {};
    for (const q of d.questions) {
      const opts = core.optionsOf(d, q);
      assert(opts.length > 0, `${f} ${q.id}: empty scale`);
      ans[q.id] = d.answer_mode === "ranking" ? opts.map(o => o.id) : opts[0].id;
    }
    const r = core.score(d, ans);
    assert(Number.isFinite(r.total), `${f}: total NaN`);
    const i = core.interpret(d, Object.assign({ age: "17-21" }, r));
    if (d.interpretation && d.interpretation.type !== "none_in_source") {
      assert(i.text, `${f}: interpretation returned no text for total=${r.total}`);
    }
  }
});

// ---- T29: majority code ----
t("T29 all-yes → code 1111 → „енергичен…“", () => {
  const d = load("T29");
  const ans = {}; for (const q of d.questions) ans[q.id] = "yes";
  const r = core.score(d, ans);
  assert.strictEqual(r.code, "1111");
  assert((core.interpret(d, r).text || "").includes("енергичен"));
});
t("T29 all-no → 0000 → „муден…“", () => {
  const d = load("T29");
  const ans = {}; for (const q of d.questions) ans[q.id] = "no";
  const r = core.score(d, ans);
  assert.strictEqual(r.code, "0000");
  assert((core.interpret(d, r).text || "").includes("муден"));
});
t("T29 mixed answers → 1001 → „мързелив…“", () => {
  const d = load("T29");
  // groups of 3 (Q1-3, Q4-6, Q7-9, Q10-12); majority ≥2 „yes“ ⇒ digit 1
  const pick = { Q1: "yes", Q2: "yes", Q3: "no", Q4: "yes", Q5: "no", Q6: "no",
                 Q7: "yes", Q8: "no", Q9: "no", Q10: "yes", Q11: "yes", Q12: "yes" };
  const r = core.score(d, pick);
  assert.strictEqual(r.code, "1001");
  assert((core.interpret(d, r).text || "").includes("мързелив"));
});
t("T29 unfinished group → no code, note present", () => {
  const d = load("T29");
  const ans = {}; for (const q of d.questions.slice(0, 11)) ans[q.id] = "yes";
  const r = core.score(d, ans);
  assert.strictEqual(r.code, null);
  assert(core.interpret(d, r).note, "expected a note");
});

// ---- T19: age-banded interpretation ----
t("T19 uses age_bands when age given, global bands otherwise", () => {
  const d = load("T19");
  const base = { total: 31, axes: {}, code: null };
  const withAge = core.interpret(d, Object.assign({ age: "17-21" }, base));
  const noAge = core.interpret(d, base);
  assert(withAge.text.includes("Чрез постиженията си вие искате"), "wrong age band: " + withAge.text);
  assert(noAge.text.includes("Нормално изразено"), "fallback band wrong: " + noAge.text);
  assert.notStrictEqual(withAge.text, noAge.text);
});

// ---- T28: per-question mixed keys (ДА в блок А, НЕ в блок Б) ----
t("T28 all-ДА → 8 т. (само блок А брои), лента 7–9", () => {
  const d = load("T28");
  const ans = {}; for (const q of d.questions) ans[q.id] = "yes";
  const r = core.score(d, ans);
  assert.strictEqual(r.total, 8, "total=" + r.total);
  assert(core.interpret(d, r).text.includes("успешно се борите"));
});
t("T28 да в А + не в Б → 16 т. → най-срамежливата лента", () => {
  const d = load("T28");
  const ans = {};
  for (const q of d.questions) ans[q.id] = q.section === "A" ? "yes" : "no";
  const r = core.score(d, ans);
  assert.strictEqual(r.total, 16);
  assert(core.interpret(d, r).text.includes("ужасно срамежливи"));
});

// ---- T30: 0/2 keys, unreachable odd totals ----
t("T30 best answers → 18 т. (макс.), лента 14–18", () => {
  const d = load("T30");
  const ans = {};
  for (const q of d.questions) {
    const best = Object.entries(q.key).sort((a, b) => b[1] - a[1])[0][0];
    ans[q.id] = best;
  }
  const r = core.score(d, ans);
  assert.strictEqual(r.total, 18);
  assert(core.interpret(d, r).text.includes("гъвкавост"));
});

// ---- T32: profile axes with the 21-point norm ----
if (fs.existsSync(path.join(DIR, "T32.json"))) {
  t("T32 axes 7×4=28 → в нормата; 7×1=7 → предупреждение", () => {
    const d = load("T32");
    const hi = {}, lo = {};
    for (const q of d.questions) { hi[q.id] = "p3"; lo[q.id] = "p0"; }
    const rh = core.score(d, hi), rl = core.score(d, lo);
    assert(Object.keys(rh.axes).length >= 2, "axes: " + JSON.stringify(Object.keys(rh.axes)));
    for (const [k, v] of Object.entries(rh.axes)) assert.strictEqual(v, 28, `axis ${k}=${v}, expected 28`);
    const ih = core.interpret(d, rh), il = core.interpret(d, rl);
    assert(ih.text.includes("в нормата") && !ih.text.includes("под нормата"), "28 must be in the norm: " + ih.text);
    assert(/по-внимателен|по-активно/.test(il.text), "low axes must warn: " + il.text.slice(0, 90));
  });
} else {
  console.log("  --  T32 skipped (json not built yet)");
}

// ---- T34 regression (gold standard: profile_multi + best_category) ----
t("T34 works after core v2", () => {
  const d = load("T34");
  const ans = {}; for (const q of d.questions) ans[q.id] = "often";
  const r = core.score(d, ans);
  assert(r.total > 0);
  assert(core.interpret(d, r).text, "no category text");
});
t("T34 shows the total band, then every leading category; none at zero", () => {
  const d = load("T34");
  const all = pick => core.interpret(d, core.score(d, Object.fromEntries(d.questions.map(q => [q.id, pick(q)])))).text;
  assert.strictEqual(all(() => "never").split("\n\n").length, 1);
  assert.strictEqual(all(() => "often").split("\n\n").length, 6);
  const one = all(q => ["Q4", "Q9"].includes(q.id) ? "often" : "never").split("\n\n");
  assert(one.length === 2 && one[1].startsWith("Икономична сърдечност"), one.join("|"));
});
t("T24 equal counts → амбаверт", () => {
  const d = load("T24");
  const r = core.score(d, Object.fromEntries(d.questions.map(q => [q.id, "no"])));
  assert(core.interpret(d, r).text.includes("амбаверт"));
});
// Всеки възможен сбор трябва да има точно едно описание.
t("bands cover every reachable total once", () => {
  for (const f of files) {
    const d = load(f.slice(0, -5)), it = d.interpretation;
    if (it?.type !== "bands" || !Array.isArray(it.bands) || d.answer_mode !== "radio") continue;
    let reach = new Set([0]);
    for (const q of d.questions) {
      let sums = new Set([0]);
      const pts = core.optionsOf(d, q).map(o => core.questionPoints(d, q, o.id));
      for (let i = 0; i < picksOf(q); i++) sums = new Set([...sums].flatMap(a => pts.map(p => a + p)));
      reach = new Set([...reach].flatMap(a => [...sums].map(p => a + p)));
    }
    for (const n of reach) assert.strictEqual(it.bands.filter(b => n >= b.min && n <= b.max).length, 1, `${f}: ${n} т.`);
  }
});

// ---- wizard paging ----
t("pages(): checkbox tests chunk by section", () => {
  const d = load("T17");
  const pg = core.pages(d);
  assert.strictEqual(pg.reduce((s, p) => s + p.qs.length, 0), d.questions.length);
  assert(pg.length < d.questions.length, "checkbox test should chunk");
});

t("T27 reaches 7–35 and says who is contactable", () => {
  const d = load("T27");
  const by = pick => core.score(d, Object.fromEntries(d.questions.map(q => [q.id, Object.entries(q.key).sort((a, b) => pick * (a[1] - b[1]))[0][0]])));
  assert.deepStrictEqual([by(1).total, by(-1).total], [7, 35]);
  assert(core.interpret(d, by(-1)).text.includes("безспорно сте контактен"));
});
t("T33 eight octants of 16 statements, eight pages; few ticks are unreliable", () => {
  const d = load("T33"), count = {};
  for (const a of d.scoring.axes) { assert.strictEqual(a.questions.length, 16); for (const n of a.questions) count[n] = (count[n] || 0) + 1; }
  assert(d.questions.every(q => count[q.num] === 1));
  assert.deepStrictEqual(core.pages(d).map(p => p.qs.length), Array(8).fill(16));
  const tick = list => Object.fromEntries(list.map(n => ["Q" + n, ["yes"]]));
  assert(core.interpret(d, core.score(d, {})).text.includes("недостоверни"));
  const lead = core.interpret(d, core.score(d, tick(d.scoring.axes[0].questions))).text;
  assert(lead.includes("ВЛАСТНОСТ — ЛИДЕРСТВО (16)") && lead.includes("деспотизъм") && !lead.includes("недостоверни"));
  for (const a of d.scoring.axes) for (let n = 0; n <= 16; n++)
    assert.strictEqual(d.interpretation.axes[a.id].filter(b => n >= b.min && n <= b.max).length, 1, `${a.id} ${n}`);
});
t("T37 reads the first and the last figure, in the chosen order", () => {
  const d = load("T37"), q = d.questions[0], order = ["circle", "zigzag", "square", "triangle", "rectangle"];
  const text = core.interpret(d, core.score(d, { Q1: order })).text;
  assert(text.startsWith("Кръгът е митологичен") && text.includes("При вас това е: Правоъгълник."));
  assert.strictEqual(chosenLabel(d, q, order), "Кръг, Зигзаг, Квадрат, Триъгълник, Правоъгълник");
});
t("ranking: second press removes, the last one falls into place", () => {
  const all = ["a", "b", "c"];
  assert.deepStrictEqual(placeInOrder([], "b", all), ["b"]);
  assert.deepStrictEqual(placeInOrder(["b"], "a", all), ["b", "a", "c"]);
  assert.deepStrictEqual(placeInOrder(["b", "a", "c"], "b", all), ["a", "c"]);
});

// ---- choices: the real answer text is shown, never a bare letter ----
t("choicesOf(): no bare letters in any playable test", () => {
  for (const f of files) {
    const d = load(f.slice(0, -5));
    if (d.answer_mode !== "radio") continue;
    for (const q of d.questions) for (const c of choicesOf(d, q))
      assert(!/^[а-е]\)?$/i.test(c.label), `${f} ${q.id}: "${c.label}"`);
  }
});
t("T20 options are apart from the question; T36 wants 3 and 2 answers", () => {
  const q = load("T20").questions[0];
  assert.strictEqual(q.text, "Вие се отбивате в някакво учреждение:");
  assert.strictEqual(choicesOf(load("T20"), q).length, 3);
  const d = load("T36");
  assert.deepStrictEqual(d.questions.map(picksOf).filter(n => n > 1), [3, 2]);
  assert.strictEqual(core.score(d, { Q4: ["c", "d", "f"] }).total, 3);
});

t("i18n: places are filled, missing keys fall back, every used key exists", () => {
  assert.strictEqual(fill("{a} от {b}", { a: 0, b: 3 }), "0 от 3");
  assert.strictEqual(translator({}, { x: "да" })("x"), "да");
  const src = path.join(__dirname, "..", "src");
  const jsx = readdirSync(src, { recursive: true }).filter(f => /\.jsx?$/.test(f) && !f.startsWith("i18n"));
  for (const f of jsx) {
    const code = readFileSync(path.join(src, f), "utf8");
    for (const [, key] of code.matchAll(/'((?:app|nav|theme|catalog|banner|slides|quiz|result|cast)\.[a-z_]+)'/g))
      assert(bg[key], `${f}: ${key}`);
    if (f.endsWith(".jsx")) assert(!/[А-Яа-я]/.test(code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "")), `${f}: текст извън езиковия файл`);
  }
});
t("i18n: every language has every key with the same places", () => {
  const places = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const { id, texts } of LANGUAGES) {
    assert.deepStrictEqual(Object.keys(texts).sort(), Object.keys(bg).sort(), id);
    for (const k of Object.keys(bg)) assert.strictEqual(places(texts[k]), places(bg[k]), `${id} ${k}`);
  }
});
t("translated tests: nothing shown stays in Bulgarian, scores are the same", () => {
  for (const { id: lang } of LANGUAGES.filter(l => l.id !== SOURCE)) {
    const tr = f => JSON.parse(readFileSync(path.join(DIR, lang, f), "utf8"));
    const titles = withTexts(load("tests"), tr("tests.json"));
    for (const f of files) {
      const source = load(f.slice(0, -5)), d = withTexts(source, tr(f));
      const note = `${lang} ${f}`, clean = s => assert(s && !/[А-Яа-я]/.test(s), `${note}: ${s}`);
      clean(d.title); if (d.instructions) clean(d.instructions); if (d.checklist_prompt) clean(d.checklist_prompt);
      assert.strictEqual(titles.find(m => m.id === d.id).title, d.title, note);
      d.questions.forEach((q, i) => {
        clean(q.text); if (d.answer_mode === "checkbox" && q.section) clean(q.section);
        assert.deepStrictEqual({ ...q, text: 0, options: 0, section: 0 }, { ...source.questions[i], text: 0, options: 0, section: 0 }, note);
        if (d.answer_mode !== "checkbox") choicesOf(d, q).forEach(c => clean(c.label));
      });
      const ages = d.interpretation.age_selector?.map(a => a.id) ?? [undefined];
      for (let k = 0; k < 8; k++) for (const age of ages) { // различни отговори → различни тълкувания
        const ans = Object.fromEntries(d.questions.map((q, i) => {
          const ids = core.optionsOf(d, q).map(o => o.id);
          return [q.id, d.answer_mode === "ranking" ? [...ids.slice(k % 5), ...ids.slice(0, k % 5)] : ids[k < ids.length ? k : (i * k) % ids.length]];
        }));
        const r = core.score(d, ans);
        assert.deepStrictEqual(r, core.score(source, ans), note);
        const { text } = core.interpret(d, { ...r, age });
        if (text) clean(text);
      }
      JSON.stringify(d.interpretation, (key, v) => {
        if (key === "text" || (key === "" ? false : typeof v === "string" && v.length > 60)) clean(v);
        return v;
      });
    }
  }
});
t("rotation: stable per test, no repeats in a row, even shares", () => {
  const hosts = ["a", "b", "c"], orders = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    const run = Array.from({ length: 30 }, (_, i) => rotationAt(hosts, seed, i));
    assert.deepStrictEqual(run, Array.from({ length: 30 }, (_, i) => rotationAt(hosts, seed, i)));
    run.forEach((h, i) => assert.notStrictEqual(h, run[i + 1]));
    hosts.forEach(h => assert.strictEqual(run.filter(x => x === h).length, 10));
    orders.add(run.join(""));
  }
  assert(orders.size > 55);
});

t("casting: each cover step replaces one character, man facing woman", () => {
  const seen = (seed, step) => {
    const { actors } = coverFor(seed, step);
    const on = actors.filter(a => a.onStage);
    assert.deepEqual(on.map(a => a.side), ["left", "right"]);
    return on.map(a => a.character);
  };
  for (let seed = 0; seed < 100; seed++) {
    const pairs = new Set();
    for (let step = -25; step < 25; step++) {
      const [a, b] = seen(seed, step), [c, d] = seen(seed, step + 1);
      assert.notEqual(COVER_MEN.includes(a), COVER_MEN.includes(b));
      assert.notEqual(a === c, b === d);
      pairs.add(a.id + b.id);
    }
    assert.equal(pairs.size, 4);
  }
});

t("casting: the cover backdrop changes only together with the man", () => {
  for (let seed = 0; seed < 50; seed++) {
    const used = new Set();
    const at = step => {
      const { actors, backdrop } = coverFor(seed, step);
      return { backdrop, man: actors.find(a => a.onStage && COVER_MEN.includes(a.character)).character };
    };
    for (let step = -20; step < 20; step++) {
      const now = at(step), next = at(step + 1);
      used.add(now.backdrop);
      assert.equal(now.backdrop !== next.backdrop, now.man !== next.man);
      assert.ok(COVER_BACKDROPS.get(now.man).includes(now.backdrop));
    }
    assert.equal(used.size, 3);
  }
});

t("casting: a host stays 1-3 questions in place, then another one comes", () => {
  const seen = new Set(), poses = new Set(), lengths = new Set();
  for (let test = 1; test <= 60; test++) {
    const turns = [];
    for (let i = 0; i < 60; i++) {
      const { character, side, pose } = hostFor(test, i), last = turns.at(-1);
      if (last?.who === character.id) { assert.strictEqual(side, last.side); last.n++; }
      else turns.push({ who: character.id, side, n: 1 });
      seen.add(character.id + side);
      poses.add(frameSrc(character, pose));
    }
    turns.slice(0, -1).forEach(t => lengths.add(t.n)); // последният може да е прекъснат
  }
  assert.deepStrictEqual([...lengths].sort(), [1, 2, 3]);
  assert.strictEqual(seen.size, 6);
  assert.strictEqual(poses.size, HOSTS.length * POSES.length); // всеки се явява и с двете пози
});

t("casting: the pose changes between questions, at most two alike in a row", () => {
  for (let test = 1; test <= 60; test++) {
    const poses = Array.from({ length: 60 }, (_, i) => hostFor(test, i).pose);
    assert.ok(poses.every((pose, i) => i < 2 || pose !== poses[i - 1] || pose !== poses[i - 2]));
  }
});

t("hyphenate: only long words get soft breaks", () => {
  const show = s => hyphenateLong(s).replaceAll("\u00AD", "-");
  assert.strictEqual(show("местопроизшествие, за да"), "мес-топроиз-шествие, за да");
  assert.strictEqual(show("Кратки думи остават"), "Кратки думи остават");
});

console.log(fails ? `\n${fails} FAILURES` : "\nall green");
process.exit(fails ? 1 : 0);
