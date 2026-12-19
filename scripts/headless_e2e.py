#!/usr/bin/env python3
"""headless_e2e.py — реф-имплементация на core.js на Python.
Попълва всеки тест с ПЪРВИЯ отговор (scenario A) и с МАКС-ТОЧКОВИЯ (B) и
проверява дали интерпретацията се резолвираща (без дупка в лентите).
Стартиране: python3 headless_e2e.py [--all]"""
import json, sys, glob, os

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, "..", "public", "tests")
SKIP = {"T27", "T33"}

def options_of(t, q):
    s = t["scales"].get(q.get("scale", "main"))
    return s["options"] if s else []

def qpoints(t, q, chosen):
    picked = chosen if isinstance(chosen, list) else [chosen]
    key, sc = q.get("key"), t["scales"].get(q.get("scale", "main"))
    pts = 0
    for p in picked:
        if key:
            if p in key:
                pts += key[p]; continue
            if "selected" in key:
                pts += key["selected"]; continue
        if sc:
            o = next((o for o in sc["options"] if o["id"] == p), None)
            if o:
                pts += o["points"]; continue
    return pts

def score(t, ans):
    st = t["scoring"]["type"]
    axes, total = {}, 0
    axof = {}
    for ax in t["scoring"].get("axes", []):
        for qn in ax.get("questions", []):
            q = next((x for x in t["questions"] if x.get("num") == qn or x["id"] == "Q%s" % qn), None)
            if q:
                axof.setdefault(q["id"], []).append(ax["id"])
    for q in t["questions"]:
        v = ans.get(q["id"])
        if not v:
            continue
        pts = qpoints(t, q, v)
        total += pts
        if st in ("profile_multi", "majority_code"):
            for a in axof.get(q["id"], []):
                axes[a] = axes.get(a, 0) + pts
        if st == "count_yes_per_group" and v == "yes":
            for a in axof.get(q["id"], []):
                axes[a] = axes.get(a, 0) + 1
    code = None
    if st == "majority_code":
        code = ""
        for ax in t["scoring"].get("axes", []):
            qs = [next(x for x in t["questions"] if x.get("num") == n or x["id"] == "Q%s" % n) for n in ax["questions"]]
            if not all(ans.get(q["id"]) for q in qs):
                code = None
                break
            pos = sum(1 for q in qs if qpoints(t, q, ans[q["id"]]) >= 1)
            code += "1" if pos > len(qs) / 2 else "0"
    return total, axes, code

def find_band(bands, total):
    return next((b for b in (bands or []) if b["min"] <= total <= b["max"]), None)

def norm_bands(bands):
    if not bands:
        return []
    if isinstance(bands, list):
        return bands
    return [{"level": k, "min": v[0], "max": v[1]} if isinstance(v, list)
            else dict(v, level=k) for k, v in bands.items()]

def interpret(t, total, axes, code, age=None):
    """Mirror of core.js interpret(). Returns text, 'SKIP', or 'MISS'."""
    it = t.get("interpretation")
    if not it or it["type"] == "none_in_source":
        return "SKIP"
    if it["type"] == "codes":
        return (it["codes"].get(code) if code else None) or "MISS"
    if it["type"] == "bands":
        bands = norm_bands(it.get("bands"))
        used_age = None
        if it.get("age_bands") and age and age in it["age_bands"]:
            bands = norm_bands(it["age_bands"][age])
            used_age = age
        b = find_band(bands, total) or (None if used_age else find_band(norm_bands(it.get("bands")), total))
        if not b:
            return "MISS"
        text = b.get("text") or it.get("levels", {}).get(b.get("level"))
        return text or "MISS"
    if it["type"] == "best_category":
        if not axes:
            return "MISS"
        ent = sorted(axes.items(), key=lambda kv: -kv[1])
        key = ent[0][0]
        if it.get("unit") == "count_yes_per_group" and len(ent) >= 2 and ent[0][1] == ent[1][1]:
            key = "tie"
        cats = it.get("categories")
        t2 = cats.get(key) if isinstance(cats, dict) else None
        if isinstance(t2, dict):
            t2 = t2.get("text")
        return t2 or "MISS"
    if it["type"] == "profile_axes":
        lines = []
        for ax_id, pts in axes.items():
            bands = (it.get("axes") or {}).get(ax_id) or it.get("bands_by_axis") or []
            b = find_band(bands, pts)
            if b:
                lines.append(b["text"])
            elif it.get("text"):
                lines.append(it["text"])
        return "\n\n".join(lines) or it.get("text") or "MISS"
    return "MISS"

def main():
    mode_all = "--all" in sys.argv
    fails = 0
    checked = 0
    for f in sorted(glob.glob(os.path.join(DIR, "T*.json"))):
        tid = os.path.basename(f)[:-5]
        if tid in SKIP:
            continue
        t = json.load(open(f, encoding="utf-8"))
        ans = {q["id"]: options_of(t, q)[0]["id"] for q in t["questions"]}
        total, axes, code = score(t, ans)
        txt = interpret(t, total, axes, code, "17-21")
        checked += 1
        bad = []
        if txt in (None, "MISS"):
            bad.append("interpret MISS (total=" + str(total) + ")")
        if mode_all:
            for q in t["questions"]:
                best = max(options_of(t, q), key=lambda o: qpoints(t, q, o["id"]))
                ans[q["id"]] = best["id"]
            total2, axes2, code2 = score(t, ans)
            txt2 = interpret(t, total2, axes2, code2, "17-21")
            if txt2 in (None, "MISS"):
                bad.append("MISS at max (total=" + str(total2) + ")")
        if bad:
            fails += 1
        status = "BAD" if bad else "OK "
        has = txt not in (None, "MISS", "SKIP")
        line = status + " " + tid + ": total=" + str(total) + " code=" + str(code) + " -> " + ("text" if has else str(txt))
        if bad:
            line += " | " + ", ".join(bad)
        print(line)
    if fails:
        print("\n" + str(fails) + " bad of " + str(checked))
        return 1
    print("\nall " + str(checked) + " green")
    return 0

sys.exit(main())