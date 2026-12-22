// kanji.txt -> src/data/kanji.json, and checks it against the stroke data and kuromoji's readings.
import fs from 'node:fs';
import kuromoji from 'kuromoji';
const strokes = JSON.parse(fs.readFileSync('src/data/kanjiStrokes.json', 'utf8'));
const lessons = [];
for (const line of fs.readFileSync('scripts/kanji-source/kanji.txt', 'utf8').split(/\r?\n/).filter(Boolean)) {
  const h = line.match(/^# (n[45]) (\d+) (\S+) (.+)$/);
  if (h) { lessons.push({ id: `kanji-${h[1]}-${h[2]}`, level: h[1], emoji: h[3], title: h[4], chars: [] }); continue; }
  const f = line.split('|');
  if (f.length !== 8) throw new Error('bad line: ' + line);
  const list = (t) => (t === '—' ? [] : t.split('、'));
  const [c, hv, vi, on, kun, tip, ...ex] = f;
  lessons.at(-1).chars.push({ c, hv, vi, on: list(on), kun: list(kun), tip, words: ex.map((e) => {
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
