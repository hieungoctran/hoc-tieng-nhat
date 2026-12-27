// Questions of the "Nâng cao" part (use a word in a real situation): scripts/advanced/*.txt, one line per word.
//   id|f|situation|sentence with the {word} in braces|meaning|other answers in romaji (a; b)        fill the blank
//   id|a|situation|question|meaning|model answer with the {word} in braces|other answers            answer in romaji
// Topic files leave out the topic in ids ("# family" says which); N5 files use the word's number.
// 明日《あした》 gives a reading when the dictionary would pick another; (x) in an answer may be left out.
// Romaji is made here from the Japanese. Run `node scripts/build_advanced.mjs` after editing (--list prints every line to proofread).
import fs from 'node:fs';
import path from 'node:path';
import kuromoji from 'kuromoji';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, appType: 'custom', logLevel: 'error' });
const { DECKS, examDecks } = await vite.ssrLoadModule('/src/data/decks.ts');
const { joinsPrevious, tokenRomaji } = await vite.ssrLoadModule('/src/lib/jpText.ts');
const { fixSokuon, kanaToRomaji } = await vite.ssrLoadModule('/src/lib/kanaRomaji.ts');
const { checkRomaji } = await vite.ssrLoadModule('/src/lib/romaji.ts');
const { expand } = await vite.ssrLoadModule('/src/data/reflex.ts');
const tk = await new Promise((ok, no) => kuromoji.builder({ dicPath: 'node_modules/kuromoji/dict' }).build((e, t) => (e ? no(e) : ok(t))));

const words = new Map([...DECKS, ...examDecks('n5')].flatMap((d) => d.words).map((w) => [w.id, w]));
const out = {}, spoken = {}, bad = [];
// Readings the dictionary gets wrong in these sentences.
const READINGS = Object.entries({
  日本語: 'にほんご', 日本人: 'にほんじん', 日本: 'にほん', 外国: 'がいこく', 国へ: 'くにへ', 後で: 'あとで', 雨がよく降ります: 'あめがよくふります', 雨が降ります: 'あめがふります', たくさん降ります: 'たくさんふります',
  緑色: 'みどりいろ', 何色: 'なにいろ', 何曜日: 'なんようび', 何ですか: 'なんですか', 何の: 'なんの', 七時: 'しちじ', 九時: 'くじ', 十分: 'じゅっぷん',
  三百: 'さんびゃく', 一杯: 'いっぱい', 十個: 'じゅっこ', 三階: 'さんがい',
});

// '{昨日}《きのう》見ました。' -> plain text, where the word stands, and the readings given by hand
function parse(src, word) {
  let text = '', blank = null, open = -1;
  const fixed = [];
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '{') open = text.length;
    else if (c === '}') blank = [open, text.length];
    else if (c === '《') {
      const end = src.indexOf('》', i);
      const from = blank && src[i - 1] === '}' ? blank[0] : Math.max(blank?.[1] ?? 0, text.length - /[一-鿿々]+$/.exec(text)[0].length);
      fixed.push([from, text.length, src.slice(i + 1, end)]);
      i = end;
    } else text += c;
  }
  const surface = blank && text.slice(...blank);
  // the word itself is read the way the lesson teaches it
  if (blank && [word.jp, word.kanji].includes(surface) && !fixed.some((f) => f[0] === blank[0])) fixed.push([...blank, word.kana, word.romaji]);
  const cover = (from, to) => fixed.some((x) => from < x[1] && to > x[0]) || (blank && from < blank[1] && to > blank[0]);
  for (const [jp, kana] of READINGS) {
    for (let at = text.indexOf(jp); at >= 0; at = text.indexOf(jp, at + 1)) {
      // particles inside a reading keep their own sound: only the kanji part is replaced
      const [a, b] = [jp.search(/[一-鿿]/), jp.length - /[^一-鿿]*$/.exec(jp)[0].length];
      if (/^[一-鿿]+$/.test(jp.slice(a, b))) { if (!cover(at + a, at + b)) fixed.push([at + a, at + b, kana.slice(a, kana.length - (jp.length - b))]); }
      else {   // 雨がよく降|ります: the verb at the end
        const v = jp.search(/[一-鿿][^一-鿿]*$/);
        if (!cover(at + v, at + jp.length)) fixed.push([at + v, at + jp.length, kana.slice(-(jp.length - v))]);
      }
    }
  }
  // for the voice: the readings above in kana, everything else as written
  let voice = text;
  for (const x of fixed.filter((y) => !y[3]).sort((a, b) => b[0] - a[0])) voice = voice.slice(0, x[0]) + x[2] + voice.slice(x[1]);
  return { text, blank, surface, fixed, voice };
}

function toRomaji({ text, blank, fixed }) {
  const tokens = [];
  let at = 0;
  // cut at the braces and hand-given readings when the dictionary would run a word across them (八時|半)
  const cuts = [...new Set([0, ...(blank ?? []), ...fixed.flatMap((x) => [x[0], x[1]]), text.length])].sort((a, b) => a - b);
  let whole = tk.tokenize(text), end = 0;
  const ends = whole.map((t) => (end += t.surface_form.length));
  if (!cuts.slice(1).every((c) => ends.includes(c))) whole = cuts.slice(1).flatMap((c, k) => tk.tokenize(text.slice(cuts[k], c)));
  for (const t of whole) {
    const [from, to] = [at, at + t.surface_form.length];
    at = to;
    const f = fixed.find((x) => from < x[1] && to > x[0]);
    if (f && (from < f[0] || to > f[1])) throw new Error(`"${t.surface_form}" crosses the reading ${f[2]}`);
    if (f && from > f[0]) continue;
    if (f) tokens.push({ from, r: f[3] ?? kanaToRomaji(f[2]), joins: false });
    else {
      if (blank && [blank[0], blank[1]].some((b) => from < b && to > b)) throw new Error(`"${t.surface_form}" crosses the braces`);
      if (/[一-鿿々]/.test(tokenRomaji(t))) throw new Error(`no reading for ${t.surface_form}`);
      tokens.push({ from, r: tokenRomaji(t), joins: joinsPrevious(t) });
    }
  }
  const join = (list) => fixSokuon(list.reduce((s, t, k) => s + (k && !t.joins ? ' ' : '') + t.r, '')).replace(/\s+([.,?!])/g, '$1').replace(/\s+/g, ' ').trim();
  return { all: join(tokens), blank: blank && join(tokens.filter((t) => t.from >= blank[0] && t.from < blank[1])),
    before: blank && join(tokens.filter((t) => t.from < blank[0])), after: blank && join(tokens.filter((t) => t.from >= blank[1])) };
}
const plain = (s) => s.replace(/[.,?!]/g, ' ').replace(/\s+/g, ' ').trim();
// 食べました for 食べる: tell which form the sentence needs
const FORMS = ['ませんか', 'ましょう', 'ました', 'ません', 'ます', 'ないで', 'て', 'で'];

for (const f of fs.readdirSync('scripts/advanced').filter((x) => x.endsWith('.txt')).sort()) {
  let topic = '';
  for (const line of fs.readFileSync(path.join('scripts/advanced', f), 'utf8').split(/\r?\n/).filter(Boolean)) {
    if (line.startsWith('#')) { topic = line.slice(1).trim(); continue; }
    const [n, kind, sit, jp, vi, ...rest] = line.split('|').map((x) => x.trim());
    const id = f.startsWith('n5') ? `n5-${n}` : `${topic}-${n}`;
    const word = words.get(id);
    const fail = (why) => bad.push(`${id}: ${why}\n    ${line}`);
    if (!word) { fail('no such word'); continue; }
    if (out[id]) { fail('twice'); continue; }
    if (!'af'.includes(kind) || !vi || rest.length > (kind === 'a' ? 2 : 1) || (kind === 'a' && !rest[0])) { fail('columns'); continue; }
    try {
      const said = parse(kind === 'a' ? rest[0] : jp, word);
      if (!said.blank || (kind === 'a' ? rest[0] : jp).split('{').length !== 2) throw new Error('needs one {word}');
      const r = toRomaji(said);
      const own = [word.jp, word.kanji, word.kana].includes(said.surface);
      const form = own ? undefined : FORMS.find((x) => said.surface.endsWith(x));
      if (!own) {
        const base = tk.tokenize(said.surface)[0].basic_form;
        const wordBase = tk.tokenize(word.kanji ?? word.jp)[0].basic_form;
        if (base !== wordBase && !said.surface.startsWith((word.kanji ?? word.jp)[0]) && !said.surface.startsWith(word.kana.slice(0, 2))) throw new Error(`${said.surface} is not a form of ${word.jp}`);
      }
      const more = (rest[kind === 'a' ? 1 : 0] ?? '').split(';').map((x) => x.trim()).filter(Boolean).flatMap(expand);
      const answer = kind === 'a' ? plain(r.all) : plain(r.blank);
      // an answer may be cut short: the word alone, with desu, or without what comes before it
      const [b, before, after] = [plain(r.blank), plain(r.before), plain(r.after)];
      const auto = kind === 'a' ? [answer, b, `${b} desu`, `${before} ${b}`, `${before} ${b} desu`, `${b} ${after}`] : [answer];
      const accept = [...new Set([...auto, ...more].map((x) => plain(x)).flatMap((x) => [x, x.replace(/ e (?=i|k)/, ' ni ')]))];
      if (accept.some((x) => !/^[a-z' ]+$/i.test(x))) throw new Error(`odd romaji: ${accept.join(' / ')}`);
      if (checkRomaji(answer, accept[0]) !== 'correct') throw new Error('model answer is not accepted');
      const asked = kind === 'a' ? parse(jp, word) : null;
      const shown = asked ? asked.text : said.text.slice(0, said.blank[0]) + '＿' + said.text.slice(said.blank[1]);
      if (said.surface.length > 1 && shown.includes(said.surface)) throw new Error('the question shows the answer');
      out[id] = kind === 'a'
        ? { sit, vi, jp: asked.text, jpRomaji: toRomaji(asked).all, ansJp: said.text, ans: answer, accept }
        : { sit, vi, jp: said.text, jpRomaji: r.all, blank: said.blank, ...(form ? { form } : {}), ansJp: said.surface, ans: answer, accept };
      spoken[`a-${id}`] = (asked ?? said).voice;
      if (asked) spoken[`a-${id}-a`] = said.voice;
      if (process.argv.includes('--list')) console.log(`${id} ${said.surface}=${b}${form ? ` [${form}]` : ''} | ${out[id].jp} = ${out[id].jpRomaji}${asked ? ` → ${said.text} = ${answer}` : ''}`);
    } catch (e) { fail(e.message); }
  }
}
await vite.close();
const missing = [...words.keys()].filter((id) => !out[id]);
if (bad.length || missing.length) { console.error(bad.join('\n')); console.error('missing', missing.join(' ')); process.exit(1); }
fs.writeFileSync('src/data/advanced.json', JSON.stringify(out));
fs.writeFileSync('scripts/advanced-audio.json', JSON.stringify(spoken, null, 1));   // for gen_audio.py
const asks = Object.values(out).filter((x) => !x.blank).length;
console.log(`${words.size} words: ${asks} answers, ${words.size - asks} blanks, ${fs.statSync('src/data/advanced.json').size} bytes`);
