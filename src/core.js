/* PsyTest core — pure scoring/validation, no DOM, pure ESM (Vite + node).
   v2: + majority_code (T29), + codes interpretation, + age_bands (T19),
       + profile_axes norms; page chunking kept from v1. */

// ---------- answer helpers ----------
// answer map: { "<questionId>": string | string[] }  (array for checkbox mode)
export function isAnswered(test, q, ans) {
  const v = ans[q.id];
  if (v === undefined || v === null || v === "") return false;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}
export function answeredCount(test, ans) {
  return test.questions.filter(q => isAnswered(test, q, ans)).length;
}
export function firstUnanswered(test, ans) {
  for (const q of test.questions) if (!isAnswered(test, q, ans)) return q;
  return null;
}

// ---------- scale lookup ----------
export function scaleOf(test, q) { return test.scales ? test.scales[q.scale || "main"] : null; }
export function optionsOf(test, q) {
  const s = scaleOf(test, q);
  return s ? s.options : [];
}

// points for one question given chosen option id(s); per-question key wins
export function questionPoints(test, q, chosen) {
  const picked = Array.isArray(chosen) ? chosen : [chosen];
  const key = q.key; // {optId: pts} or {selected:N,unselected:0}
  const sc = scaleOf(test, q);
  let pts = 0;
  for (const p of picked) {
    if (key) {
      if (p in key) { pts += key[p]; continue; }
      if ("selected" in key) { pts += key.selected; continue; }
    }
    if (sc) {
      const o = sc.options.find(x => x.id === p);
      if (o) { pts += o.points; continue; }
    }
    // unknown option id → 0 (never invent points)
  }
  return pts;
}

// a "positive" answer = worth >= 1 point (drives majority_code groups)
export function isPositive(test, q, chosen) {
  return questionPoints(test, q, chosen) >= 1;
}

// ---------- scoring ----------
// returns { total, perQuestion:{qid:pts}, axes:{axisId:pts}, code, order, unknown:[...] }
export function score(test, ans) {
  const perQ = {}, axes = {}, unknown = [];
  const st = test.scoring ? test.scoring.type : "none_in_source";
  const byNum = {};
  for (const q of test.questions) byNum[q.num] = q;
  // axis map: qid -> [axisId...]
  const axOf = {};
  for (const ax of (test.scoring && test.scoring.axes) || []) {
    for (const qn of ax.questions || []) {
      const q = byNum[qn] || test.questions.find(x => x.id === "Q" + qn);
      if (q) (axOf[q.id] = axOf[q.id] || []).push(ax.id);
    }
  }
  let total = 0, order = null;
  for (const q of test.questions) {
    if (!isAnswered(test, q, ans)) { perQ[q.id] = null; continue; }
    // Тест 37: няма точки, значение има само редът на избраното.
    if (st === "ranking") { order = ans[q.id]; perQ[q.id] = null; continue; }
    const pts = questionPoints(test, q, ans[q.id]);
    perQ[q.id] = pts;
    total += pts;
    if ((st === "profile_multi" || st === "majority_code") && axOf[q.id]) {
      for (const axId of axOf[q.id]) axes[axId] = (axes[axId] || 0) + pts;
    }
    // Тест 24: no points anywhere — the raw count of „ДА“ per group decides.
    if (st === "count_yes_per_group" && axOf[q.id] && ans[q.id] === "yes") {
      for (const axId of axOf[q.id]) axes[axId] = (axes[axId] || 0) + 1;
    }
  }
  // majority_code (Тест 29): one digit per group; 1 = majority of answers in
  // that group score >= 1 point (source: „1 = повечето отговори са „да“").
  let code = null;
  if (st === "majority_code") {
    code = "";
    for (const ax of (test.scoring && test.scoring.axes) || []) {
      let pos = 0, cnt = 0, missing = 0;
      for (const qn of ax.questions || []) {
        const q = byNum[qn] || test.questions.find(x => x.id === "Q" + qn);
        if (!q) continue;
        if (!isAnswered(test, q, ans)) { missing = 1; break; }
        cnt++;
        if (isPositive(test, q, ans[q.id])) pos++;
      }
      if (missing) { code = null; unknown.push("majority_code: unfinished group " + ax.id); break; }
      code += (pos > cnt / 2) ? "1" : "0";
    }
  }
  if (st === "none_in_source") unknown.push("scoring.type=none_in_source");
  return { total: total, perQuestion: perQ, axes: axes, code: code, order: order, unknown: unknown };
}

// max achievable (for bars and band check)
export function maxScore(test) {
  if (test.scoring && typeof test.scoring.total_max === "number") return test.scoring.total_max;
  let m = 0;
  for (const q of test.questions) {
    const cand = [];
    if (q.key) cand.push(...Object.values(q.key));
    const sc = scaleOf(test, q);
    if (sc) cand.push(...sc.options.map(o => o.points));
    m += Math.max(0, ...cand);
  }
  return m;
}

// ---------- interpretation lookup ----------
// res: { total, axes, code, age } — age = chosen id from interpretation.age_selector
// bands may be an array [{min,max,text}] OR a map level→[min,max] (no text)
function normBands(bands) {
  if (!bands) return [];
  if (Array.isArray(bands)) return bands;
  return Object.entries(bands).map(([k, v]) =>
    Array.isArray(v) ? { level: k, min: v[0], max: v[1] } : Object.assign({ level: k }, v));
}
function findBand(bands, total) {
  return (bands || []).find(x => total >= x.min && total <= x.max) || null;
}
/** Водещите категории: при равен брой точки са няколко, при нула точки — нито една. */
function leadingKeys(it, axisIds, axes) {
  const points = k => axes[k] ?? 0;
  const top = Math.max(0, ...axisIds.map(points));
  const lead = axisIds.filter(k => points(k) === top);
  // Тест 24: равният брой „да“ в двете групи е отделна категория (амбаверт).
  if (it.unit === "count_yes_per_group" && lead.length > 1) return ["tie"];
  return top > 0 ? lead : [];
}
function categoryText(categories, key) {
  const c = Array.isArray(categories) ? categories.find(x => x.id === key) : (categories || {})[key];
  return (c && (c.text || c)) || null;
}
const plainAxis = ({ label, points, text }) => `${label} (${points}): ${text}`;
/** note е ключ за съобщение, когато няма текст; axisLine оформя реда за един показател. */
export function interpret(test, res, axisLine = plainAxis) {
  const it = test.interpretation;
  if (!it || it.type === "none_in_source") return { type: "none", text: null };

  if (it.type === "codes") {
    if (!res.code) return { type: "codes", text: null, note: "code_incomplete" };
    const t = (it.codes && it.codes[res.code]) || null;
    return { type: "codes", text: t, code: res.code, best: res.code };
  }
  if (it.type === "bands") {
    // age-specific bands win when an age was chosen and the test has them (Тест 19)
    let bands = normBands(it.bands);
    let usedAge = null;
    if (it.age_bands && res.age && it.age_bands[res.age]) {
      bands = normBands(it.age_bands[res.age]);
      usedAge = res.age;
    }
    const b = findBand(bands, res.total) || (usedAge ? null : findBand(normBands(it.bands), res.total));
    if (!b) return { type: "bands", text: null, note: "no_text" };
    let text = b.text || (b.level && it.levels ? it.levels[b.level] : null);
    if (!text) return { type: "bands", text: null, note: "no_text" };
    if (b.axes && it.axes_text) {
      const top = Object.entries(res.axes).sort((a, c) => c[1] - a[1]).map(([k]) => k);
      for (const ax of top) if (it.axes_text[ax]) { text += "\n\n" + it.axes_text[ax]; break; }
    }
    return { type: "bands", text: text, band: b, age: usedAge };
  }
  if (it.type === "best_category") {
    const keys = leadingKeys(it, test.scoring.axes.map(a => a.id), res.axes);
    const band = findBand(it.total_bands, res.total);
    const texts = keys.map(k => categoryText(it.categories, k)).filter(Boolean);
    const text = (band ? [band.text, ...texts] : texts).join("\n\n");
    return { type: "best_category", text: text || null, best: keys[0] ?? null };
  }
  if (it.type === "profile_axes") {
    const lines = [], points = [];
    for (const ax of test.scoring.axes) {
      const pts = res.axes[ax.id] ?? 0; // без нито една отметка оста пак е с 0 точки
      points.push(pts);
      const bands = (it.axes && it.axes[ax.id]) || it.bands_by_axis || [];
      const b = findBand(bands, pts);
      const text = b ? b.text : it.text;
      if (text) lines.push(axisLine({ label: ax.label, points: pts, text }));
    }
    if (it.unreliable && Math.max(...points) <= it.unreliable.max) lines.unshift(it.unreliable.text);
    if (it.note) lines.push(it.note);
    return { type: "profile_axes", text: lines.join("\n\n") || it.text || null };
  }
  if (it.type === "ranking") {
    if (!res.order) return { type: "ranking", text: null, note: "no_text" };
    const first = res.order[0], last = res.order.at(-1);
    const { label } = optionsOf(test, test.questions[0]).find(o => o.id === last);
    const parts = [it.figures[first], it.last.replace("{figure}", label), it.note];
    return { type: "ranking", text: parts.join("\n\n"), best: first };
  }
  return { type: "none", text: null };
}

// ---------- wizard page builder ----------
// Groups questions into wizard pages (one card per question; checkbox tests
// chunked by page or section so a long checklist isn't one endless scroll).
export function pages(test) {
  const out = [];
  if (test.answer_mode === "checkbox") {
    let cur = null, lastAt = null;
    for (const q of test.questions) {
      const sec = q.section || "", at = q.page ?? sec;
      if (!cur || at !== lastAt) { cur = { kind: "checkgroup", title: sec, qs: [] }; out.push(cur); lastAt = at; }
      cur.qs.push(q);
    }
  } else {
    for (const q of test.questions) out.push({ kind: test.answer_mode === "ranking" ? "ranking" : "single", qs: [q] });
  }
  return out;
}

export function pageAnswered(test, pg, ans) {
  return pg.qs.every(q => isAnswered(test, q, ans));
}

export default {
  isAnswered, answeredCount, firstUnanswered, scaleOf, optionsOf, questionPoints,
  isPositive, score, maxScore, interpret, pages, pageAnswered
};