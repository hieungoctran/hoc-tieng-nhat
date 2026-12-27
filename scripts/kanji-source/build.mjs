// kanji.txt + parts.txt and extra-parts.txt for the kanji of extra.mjs (字|its parts, * = also hints at the sound; empty = learnt whole) -> src/data/kanji.json,
// part-names.txt (part|ÂM|nghĩa) -> src/data/kanjiParts.json, and checks it against the stroke data and kuromoji's readings.
import fs from 'node:fs';
import kuromoji from 'kuromoji';
const strokes = JSON.parse(fs.readFileSync('src/data/kanjiStrokes.json', 'utf8'));
const rows = (f) => fs.readFileSync(`scripts/kanji-source/${f}`, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => l.split('|'));
const partsOf = new Map(rows('parts.txt').map(([c, p]) => [c, p ? p.split(' ') : []]));
const named = new Map(rows('part-names.txt').map(([c, hv, vi]) => [c, [hv, vi]]));
const lessons = [];
for (const line of fs.readFileSync('scripts/kanji-source/kanji.txt', 'utf8').split(/\r?\n/).filter(Boolean)) {
  const h = line.match(/^# (n[45]) (\d+) (\S+) (.+)$/);
  if (h) { lessons.push({ id: `kanji-${h[1]}-${h[2]}`, level: h[1], emoji: h[3], title: h[4], chars: [] }); continue; }
  const f = line.split('|');
  if (f.length !== 8) throw new Error('bad line: ' + line);
  const list = (t) => (t === '—' ? [] : t.split('、'));
  const [c, hv, vi, on, kun, tip, ...ex] = f;
  lessons.at(-1).chars.push({ c, hv, vi, on: list(on), kun: list(kun), tip, parts: partsOf.get(c), words: ex.map((e) => {
    const [jp, kana, ...m] = e.split(',');
    if (!m.length || !jp.includes(c)) throw new Error('bad word: ' + e);
    return { jp, kana, vi: m.join(',').trim() };
  }) });
}
const all = lessons.flatMap((l) => l.chars);
const seen = new Set(all.map((k) => k.c));
if (seen.size !== all.length) throw new Error('duplicates');
for (const c of Object.keys(strokes)) if (!seen.has(c)) throw new Error('missing ' + c);
for (const c of seen) if (!strokes[c]) throw new Error('no strokes ' + c);
// every part has a name (its own, or the one it has as a kanji) and appears in the memory trick
const extra = JSON.parse(fs.readFileSync('src/data/kanjiExtra.json', 'utf8')), names = {}, bad = [];
const outside = new Map(rows('extra-parts.txt').map(([c, p, tip]) => [c, { c, tip, parts: p ? p.split(' ') : [] }]));   // see extra.mjs
for (const c of Object.keys(extra)) if (!outside.has(c)) bad.push(`${c}: no line in extra-parts.txt`);
for (const c of outside.keys()) if (!extra[c]) bad.push(`${c}: not an extra kanji`);
for (const k of [...all, ...outside.values()]) {
  if (!k.parts) { bad.push(`${k.c}: no line in parts.txt`); continue; }
  for (const p of k.parts.map((x) => x.replace('*', ''))) {
    const kj = all.find((x) => x.c === p), n = named.get(p) ?? (kj ? [kj.hv, kj.vi] : extra[p]);
    if (n) names[p] = n; else bad.push(`${k.c}: ${p} has no name`);
    if (!k.tip.includes(p)) bad.push(`${k.c}: the trick does not use ${p}`);
  }
}
for (const p of named.keys()) if (!names[p]) bad.push(`${p}: name not used`);
if (bad.length) throw new Error('\n' + bad.join('\n'));
fs.writeFileSync('src/data/kanjiParts.json', JSON.stringify(names) + '\n');
console.log(Object.keys(names).length, 'parts');
fs.writeFileSync('src/data/kanji.json', JSON.stringify(lessons, null, 1) + '\n');
console.log(lessons.length, 'lessons', all.length, 'kanji');

const hira = (t) => t.replace(/[ァ-ヶ]/g, (x) => String.fromCharCode(x.charCodeAt(0) - 0x60));
const dak = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ばぱ', ひ: 'びぴ', ふ: 'ぶぷ', へ: 'べぺ', ほ: 'ぼぽ' };
const variants = (r) => [r, ...[...(dak[r[0]] ?? '')].map((d) => d + r.slice(1)), ...(/[つちく]$/.test(r) ? [r.slice(0, -1) + 'っ'] : [])];
kuromoji.builder({ dicPath: 'node_modules/kuromoji/dict' }).build((e, tk) => {
  if (e) throw e;
  for (const k of all) for (const w of k.words) {
    const got = hira(tk.tokenize(w.jp).map((t) => t.reading ?? t.surface_form).join(''));
    if (got !== w.kana) console.log('dictionary differs:', w.jp, w.kana, got);
    const rs = [...k.on, ...k.kun].map((r) => hira(r.replace(/\(.*/, ''))).flatMap(variants);
    if (!rs.some((r) => w.kana.includes(r))) console.log('reading not listed:', k.c, w.jp, w.kana);
  }
});
