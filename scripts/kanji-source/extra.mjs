// Kanji that appear in the app's vocabulary but in no kanji lesson, so they can still be saved and practised.
// extra.txt (字 ÂM nghĩa) and extra-parts.txt (字|parts|trick, checked by build.mjs) -> src/data/kanjiExtra.json, strokes from KanjiVG (CC BY-SA 3.0) -> src/data/kanjiStrokesExtra.json
import { registerHooks } from 'node:module';
import fs from 'node:fs';
registerHooks({ resolve: (s, c, n) => (s.endsWith('.json') ? { ...n(s, c), importAttributes: { type: 'json' } } : n(s, c)) });
const { DECKS, EXAM_DECKS } = await import('../../src/data/decks.ts');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const taught = new Set(read('src/data/kanji.json').flatMap((l) => l.chars).map((k) => k.c));
const info = {};
for (const line of fs.readFileSync('scripts/kanji-source/extra.txt', 'utf8').split(/\r?\n/).filter(Boolean)) {
  const [c, hv, ...vi] = line.split(' ');
  info[c] = [hv, vi.join(' ')];
}
const parts = {};
for (const line of fs.readFileSync('scripts/kanji-source/extra-parts.txt', 'utf8').split(/\r?\n/).filter(Boolean)) {
  const [c, p, tip, ...rest] = line.split('|');
  if (!tip || rest.length || parts[c]) throw new Error('bad line: ' + line);
  parts[c] = [tip, p ? p.split(' ') : []];
}
const isKanji = (c) => /[\u4e00-\u9fff]/.test(c);
const need = new Set([...DECKS, ...EXAM_DECKS].flatMap((d) => d.words).flatMap((w) => [...(w.kanji ?? w.jp)]).filter((c) => isKanji(c) && !taught.has(c)));
const missing = [...need].filter((c) => !info[c]);
console.log('needed', need.size, '| no entry:', missing.join('') || 'none', '| not needed:', Object.keys(info).filter((c) => !need.has(c)).join('') || 'none');
if (missing.length) process.exit(1);
const F = 'src/data/kanjiStrokesExtra.json', old = fs.existsSync(F) ? read(F) : {}, out = {};
const load = async (c, tries = 4) => {
  if (old[c]) { out[c] = old[c]; return; }
  try {
    const r = await fetch(`https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${c.codePointAt(0).toString(16).padStart(5, '0')}.svg`);
    if (!r.ok) throw new Error(`${c} ${r.status}`);
    const t = await r.text();
    out[c] = [...t.slice(t.indexOf('StrokePaths'), t.indexOf('StrokeNumbers')).matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
    if (!out[c].length) throw new Error(`${c} no strokes`);
  } catch (e) { if (!tries) throw e; await load(c, tries - 1); }
};
const list = [...need].sort();
for (let i = 0; i < list.length; i += 12) await Promise.all(list.slice(i, i + 12).map((c) => load(c)));
fs.writeFileSync(F, JSON.stringify(Object.fromEntries(list.map((c) => [c, out[c]]))));
fs.writeFileSync('src/data/kanjiExtra.json', JSON.stringify(Object.fromEntries(list.map((c) => [c, [...info[c], ...parts[c]]]))) + '\n');
console.log('written', list.length);
