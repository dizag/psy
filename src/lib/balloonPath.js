/* Геометрия на балоните: (размер, вид, цел) -> SVG path. Чиста функция. */

/** Точка и външна нормала на разстояние s по заоблен правоъгълник. */
function pointAt(w, h, r, s) {
  const arc = Math.PI * r / 2;
  const sides = [
    [w - 2 * r, d => [r + d, 0, 0, -1]], [arc, d => corner(w - r, r, -Math.PI / 2 + d / r)],
    [h - 2 * r, d => [w, r + d, 1, 0]], [arc, d => corner(w - r, h - r, d / r)],
    [w - 2 * r, d => [w - r - d, h, 0, 1]], [arc, d => corner(r, h - r, Math.PI / 2 + d / r)],
    [h - 2 * r, d => [0, h - r - d, -1, 0]], [arc, d => corner(r, r, Math.PI + d / r)],
  ];
  const corner = (cx, cy, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)];
  let d = s;
  for (const [len, at] of sides) {
    if (d <= len) return at(d);
    d -= len;
  }
  return sides[0][1](0);
}

const perimeter = (w, h, r) => 2 * (w + h - 4 * r) + 2 * Math.PI * r;
const f = n => n.toFixed(1);
const out = ([x, y, nx, ny], by) => [x + nx * by, y + ny * by];

const TAIL_HALF = 17;

/** Основата на опашката: близо до целта, но не в ъгъла. */
function tailBase(w, h, r, P, target) {
  let best = 0, bestCost = Infinity;
  for (let s = 0; s < P; s += 6) {
    const [x, y, nx, ny] = pointAt(w, h, r, s);
    const along = ny ? Math.min(x, w - x) : Math.min(y, h - y);
    if ((nx && ny) || along < r + TAIL_HALF - 8) continue;
    const facing = (target.x - x) * nx + (target.y - y) * ny;
    if (facing <= 0) continue;
    const reach = Math.hypot(target.x - x, target.y - y);
    const slant = 1 - facing / reach; // плоска опашка изглежда смачкана
    const cost = reach + 160 * slant + 0.7 * Math.hypot(w / 2 - x, h / 2 - y);
    if (cost < bestCost) { bestCost = cost; best = s; }
  }
  return best;
}

/** Опашката спира малко преди устата и никога не е прекалено дълга. */
function tailTip([x, y], target, { gap = 4, max = 120 } = {}) {
  const d = Math.hypot(target.x - x, target.y - y);
  const k = Math.min(max, Math.max(24, d - gap)) / (d || 1);
  return [x + (target.x - x) * k, y + (target.y - y) * k];
}

function speech(at, P, base, tip) {
  const half = TAIL_HALF;
  const pts = [];
  for (let s = half; s <= P - half; s += 5) pts.push(at(base + s));
  pts.push(at(base - half));
  const [bx, by] = at(base);
  const bend = [(bx + tip[0]) / 2 + (tip[1] - by) * 0.12, (by + tip[1]) / 2 - (tip[0] - bx) * 0.12];
  const first = pts[0];
  return `M${f(tip[0])} ${f(tip[1])}Q${f(bend[0])} ${f(bend[1])} ${f(first[0])} ${f(first[1])}`
    + pts.slice(1).map(p => `L${f(p[0])} ${f(p[1])}`).join('')
    + `Q${f(bend[0])} ${f(bend[1])} ${f(tip[0])} ${f(tip[1])}Z`;
}

function shout(at, P, base, tip) {
  const half = 15;
  const run = P - 2 * half;
  const n = Math.max(10, Math.round(run / 52));
  const step = run / n;
  const start = at(base + half);
  const spike = Math.min(1, P / 1100); // малък балон, малки върхове
  let d = `M${f(tip[0])} ${f(tip[1])}L${f(start[0])} ${f(start[1])}`;
  for (let i = 1; i <= n; i++) {
    const valley = out(at(base + half + (i - 0.5) * step), -5);
    const peak = out(at(base + half + i * step), i === n ? 0 : (13 + (i * 5 % 4) * 4) * spike);
    d += `Q${f(valley[0])} ${f(valley[1])} ${f(peak[0])} ${f(peak[1])}`;
  }
  return d + 'Z';
}

const SHAPES = { speech, shout };

export function balloonPath({ width: w, height: h, shape, target }) {
  const r = Math.min(34, w / 8, h / 4);
  const P = perimeter(w, h, r);
  const at = s => pointAt(w, h, r, ((s % P) + P) % P);
  const base = tailBase(w, h, r, P, target);
  return SHAPES[shape](at, P, base, tailTip(at(base), target));
}
