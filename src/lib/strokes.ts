// Stroke geometry for the kanji writing pad: turns KanjiVG paths into points and grades what the learner drew.
// Everything is on KanjiVG's 109x109 box. No DOM here, so scripts/kanji-source/check_grader.ts can run it in Node.
export type Pt = [number, number];
export const BOX = 109;
const N = 24;

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// n points evenly spaced along a line.
export function resample(pts: Pt[], n = N): Pt[] {
  if (pts.length < 2) return Array.from({ length: n }, () => pts[0]);
  const total = lengthOf(pts);
  const out: Pt[] = [pts[0]];
  let seg = 0, before = 0;
  for (let i = 1; i < n - 1; i++) {
    const want = (total * i) / (n - 1);
    while (seg < pts.length - 2 && before + dist(pts[seg], pts[seg + 1]) < want) { before += dist(pts[seg], pts[seg + 1]); seg++; }
    const len = dist(pts[seg], pts[seg + 1]) || 1;
    const t = Math.min(1, (want - before) / len);
    out.push([pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * t, pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * t]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export const lengthOf = (pts: Pt[]) => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1], p) : 0), 0);

// KanjiVG strokes use only M, C and S commands (absolute or relative).
const cache = new Map<string, Pt[]>();
export function pathPoints(d: string): Pt[] {
  const hit = cache.get(d);
  if (hit) return hit;
  const pts: Pt[] = [];
  let cur: Pt = [0, 0], ctrl: Pt = [0, 0];
  for (const [, cmd, args] of d.matchAll(/([MmCcSs])([^MmCcSs]*)/g)) {
    const v = (args.match(/-?(?:\d*\.\d+|\d+)/g) ?? []).map(Number);
    const rel = cmd === cmd.toLowerCase();
    const at = (i: number): Pt => (rel ? [cur[0] + v[i], cur[1] + v[i + 1]] : [v[i], v[i + 1]]);
    if (cmd === 'M' || cmd === 'm') { cur = ctrl = at(0); pts.push(cur); continue; }
    const smooth = cmd === 'S' || cmd === 's';
    for (let i = 0; i < v.length; i += smooth ? 4 : 6) {
      const c1: Pt = smooth ? [2 * cur[0] - ctrl[0], 2 * cur[1] - ctrl[1]] : at(i);
      const c2 = at(smooth ? i : i + 2), end = at(smooth ? i + 2 : i + 4), from = cur;
      for (let k = 1; k <= 12; k++) {
        const t = k / 12, u = 1 - t;
        const f = (j: 0 | 1) => u * u * u * from[j] + 3 * u * u * t * c1[j] + 3 * u * t * t * c2[j] + t * t * t * end[j];
        pts.push([f(0), f(1)]);
      }
      cur = end; ctrl = c2;
    }
  }
  const out = resample(pts);
  cache.set(d, out);
  return out;
}

// How far a drawn line is from a stroke: 0 = identical, above 1 = not this stroke.
// Looks at place, both ends, length, direction and shape; `loose` widens the place limits (writing with no guide).
function distance(drawn: Pt[], ref: Pt[], loose: boolean): number {
  const k = loose ? 1.35 : 1;
  const a = resample(drawn);
  const la = lengthOf(a), lr = lengthOf(ref);
  const mean = a.reduce((s, p, i) => s + dist(p, ref[i]), 0) / N;
  const mid = (p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / N, p.reduce((s, q) => s + q[1], 0) / N];
  const ma = mid(a), mr = mid(ref);
  const shape = a.reduce((s, p, i) => s + dist([p[0] - ma[0], p[1] - ma[1]], [ref[i][0] - mr[0], ref[i][1] - mr[1]]), 0) / N;
  // chord direction; short strokes and dots get more freedom
  const va: Pt = [a[N - 1][0] - a[0][0], a[N - 1][1] - a[0][1]], vr: Pt = [ref[N - 1][0] - ref[0][0], ref[N - 1][1] - ref[0][1]];
  const cos = (va[0] * vr[0] + va[1] * vr[1]) / ((Math.hypot(...va) * Math.hypot(...vr)) || 1);
  const chord = Math.hypot(...vr);
  const turn = chord < 0.35 * lr ? 0 : (1 - cos) / (lr < 22 ? 0.75 : 0.42);
  const ratio = la < lr ? (lr + 8) / (la + 8) : (la + 8) / (lr + 8);
  return Math.max(
    mean / (17 * k),
    dist(a[0], ref[0]) / (25 * k),
    dist(a[N - 1], ref[N - 1]) / (28 * k),
    shape / (7 + lr * 0.09),
    (ratio - 1) / 1.1,
    turn,
  );
}

// Writing from memory passes with more than 80% of the strokes right: how many of n may be wrong.
export const slipsAllowed = (n: number) => Math.floor((n - 1) / 5);

// Which of the strokes the drawn line looks most like.
export function closest(drawn: Pt[], strokes: string[], loose: boolean): number {
  const far = strokes.map((d) => distance(drawn, pathPoints(d), loose));
  return far.indexOf(Math.min(...far));
}

export type Verdict = 'ok' | 'order' | 'reverse' | 'shape';

// Grades one drawn line against stroke number `next` (0-based) of the kanji.
export function grade(drawn: Pt[], strokes: string[], next: number, loose: boolean): Verdict {
  const refs = strokes.map(pathPoints);
  const own = distance(drawn, refs[next], loose);
  let later = Infinity;
  for (let i = next + 1; i < refs.length; i++) later = Math.min(later, distance(drawn, refs[i], loose));
  // Parallel strokes sit close together, so a line that clearly fits a later stroke better is out of order.
  if (later < 0.8 && later < own * 0.55) return 'order';
  if (own <= 1) return 'ok';
  if (later <= 1) return 'order';
  if (distance([...drawn].reverse(), refs[next], loose) <= 1) return 'reverse';
  return 'shape';
}
