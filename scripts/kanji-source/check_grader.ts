// Grades simulated handwriting for every kanji: node scripts/kanji-source/check_grader.ts
import fs from 'node:fs';
import { grade, pathPoints, type Pt } from '../../src/lib/strokes.ts';
const all: Record<string, string[]> = JSON.parse(fs.readFileSync('src/data/kanjiStrokes.json', 'utf8'));
let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
for (const [name, loose, off, scale, wob] of [['traced', false, 3, .04, 2.5], ['memory', true, 6, .1, 3]] as const) {
  let n = 0, clean = 0, chars = 0; const bad: string[] = [];
  const tally: Record<string, Record<string, number>> = { good: {}, reversed: {}, swapped: {}, scribble: {} };
  const add = (k: string, v: string) => { tally[k][v] = (tally[k][v] ?? 0) + 1; };
  for (const [c, strokes] of Object.entries(all)) for (let r = 0; r < 10; r++) {
    const cx = rnd() * off, cy = rnd() * off, sx = 1 + rnd() * scale, sy = 1 + rnd() * scale;
    const draw = (i: number): Pt[] => {
      const e: Pt[] = [0, 1, 2].map(() => [rnd() * wob, rnd() * wob]);
      const p = pathPoints(strokes[i]);
      return p.map(([x, y], j) => { const t = j / (p.length - 1), w = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
        return [54.5 + (x - 54.5) * sx + cx + w[0] * e[0][0] + w[1] * e[1][0] + w[2] * e[2][0], 54.5 + (y - 54.5) * sy + cy + w[0] * e[0][1] + w[1] * e[1][1] + w[2] * e[2][1]]; });
    };
    let ok = true;
    strokes.forEach((_, i) => {
      const v = grade(draw(i), strokes, i, loose); n++; add('good', v);
      if (v !== 'ok') { ok = false; bad.push(`${c}${i + 1}:${v}`); }
      add('reversed', grade(draw(i).reverse(), strokes, i, loose));
      if (i + 1 < strokes.length) add('swapped', grade(draw(i + 1), strokes, i, loose));
      add('scribble', grade([[20 + rnd() * 20, 20 + rnd() * 20], [80 + rnd() * 20, 50 + rnd() * 40], [20 + rnd() * 20, 80], [90, 90]], strokes, i, loose));
    });
    chars++; if (ok) clean++;
  }
  console.log(name, 'strokes', n, 'whole kanji accepted', `${clean}/${chars}`, JSON.stringify(tally));
  const c = new Map<string, number>(); bad.forEach((b) => c.set(b, (c.get(b) ?? 0) + 1));
  console.log('  most refused:', [...c].sort((a, b) => b[1] - a[1]).slice(0, 14).map((x) => x.join('×')).join(' '));
}
