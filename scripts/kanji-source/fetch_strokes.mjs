// Downloads stroke data (KanjiVG, CC BY-SA 3.0, kanjivg.tagaini.net) -> src/data/kanjiStrokes.json
// { 字: [svg path per stroke, in writing order] }, drawn on a 109x109 box.
import fs from 'node:fs';
const N5 = '日一国人年大十二本中長出三時行見月分後前生五間上東四今金九入学高円子外八六下来気小七山話女北午百書先名川千水半男西電校語土木聞食車何南万毎白天母火右読友左休父雨';
const N4 = '会同事自社発者地業方新場員立開手力問代明動京目通言理体田主題意不作用度強公持野以思家世多正安院心界教文元重近考画海売知道集別物使品計死特私始朝運終台広住無真有口少町料工建空急止送切転研足究楽起着店病質待試族銀早映親験英医仕去味写字答夜音注帰古歌買悪図週室歩風紙黒花春赤青館屋色走秋夏習駅洋旅服夕借曜飲肉貸堂鳥飯勉冬昼茶弟牛魚兄犬妹姉漢';
const all = [...N5 + N4];
if (new Set(all).size !== all.length) throw new Error('duplicate kanji');
console.log('N5', [...N5].length, 'N4', [...N4].length);
const out = {}, parts = {};
const one = async (c, tries = 5) => {
  try { return await load(c); } catch (e) { if (tries < 2) throw e; return one(c, tries - 1); }
};
const load = async (c) => {
  const hex = c.codePointAt(0).toString(16).padStart(5, '0');
  const r = await fetch(`https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex}.svg`);
  if (!r.ok) throw new Error(`${c} ${r.status}`);
  const t = await r.text();
  const strokes = t.slice(t.indexOf('StrokePaths'), t.indexOf('StrokeNumbers'));
  out[c] = [...strokes.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
  parts[c] = [...new Set([...strokes.matchAll(/kvg:element="([^"]+)"/g)].map((m) => m[1]))].filter((x) => x !== c);
};
for (let i = 0; i < all.length; i += 4) await Promise.all(all.slice(i, i + 4).map(one));
const sorted = Object.fromEntries(all.map((c) => [c, out[c]]));
fs.writeFileSync('src/data/kanjiStrokes.json', JSON.stringify(sorted));
const words = JSON.parse(fs.readFileSync('src/data/exam.json', 'utf8')).flatMap((l) => l.words);
for (const c of all) console.log(c, out[c].length, parts[c].join(''), '|', words.filter((w) => w.jp.includes(c)).length);
