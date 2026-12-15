// Japanese sentence lookup: split a sentence into words with kuromoji (dictionary in public/dict,
// downloaded on first use and cached), turn readings into romaji, and fetch a Vietnamese translation.
import { DECKS, EXAM_DECKS } from '../data/decks';
import { translateApiKey } from './firebaseConfig';
import { toHira } from './kana';

// Vietnamese meanings from the app's own vocabulary (topic + JLPT words), keyed by kanji, written form and kana.
let vocab: Map<string, string> | null = null;
function localMeaning(...keys: string[]): string | undefined {
  if (!vocab) {
    vocab = new Map();
    for (const d of [...DECKS, ...EXAM_DECKS]) {
      for (const w of d.words) {
        for (const k of [w.kanji, w.jp, w.kana]) if (k && !vocab.has(k)) vocab.set(k, w.vi);
      }
    }
  }
  for (const k of keys) {
    const v = vocab.get(k) ?? vocab.get(toHira(k));
    if (v) return v;
  }
  return undefined;
}

type Token = {
  surface_form: string;
  pos: string;
  pos_detail_1: string;
  basic_form: string;
  reading?: string;
};
type Tokenizer = { tokenize(text: string): Token[] };

let tokenizer: Promise<Tokenizer> | null = null;

function loadTokenizer(): Promise<Tokenizer> {
  tokenizer ??= import('kuromoji').then(
    (mod) =>
      new Promise<Tokenizer>((resolve, reject) => {
        const kuromoji = (mod as { default?: unknown }).default ?? mod;
        (kuromoji as { builder(o: { dicPath: string }): { build(cb: (e: unknown, t: Tokenizer) => void): void } })
          .builder({ dicPath: `${import.meta.env.BASE_URL}dict/` })
          .build((err, t) => (err ? reject(err) : resolve(t)));
      }),
  );
  tokenizer.catch(() => { tokenizer = null; });
  return tokenizer;
}

// ---- kana -> Hepburn romaji ----
const BASE: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', ゐ: 'i', ゑ: 'e', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ゎ: 'wa',
};
const SMALL_Y: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' };
const SMALL_V: Record<string, string> = { ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' };
const PUNCT: Record<string, string> = { '。': '.', '、': ',', '？': '?', '！': '!', '「': '"', '」': '"', '・': ' ', '　': ' ', '～': '~' };

const SOKUON = '\u0001';
const fixSokuon = (s: string) =>
  s.replace(/\u0001(\s*)(ch|[bcdfghjklmpqrstvwxyz])/gi, (_m, sp: string, c: string) => (c.toLowerCase() === 'ch' ? 't' : c[0].toLowerCase()) + sp + c).replace(/\u0001/g, '');

export function kanaToRomaji(input: string): string {
  const s = toHira(input);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const next = s[i + 1];
    if (c === 'っ') {
      // Doubles the next consonant: きって -> kitte, まっちゃ -> matcha.
      // At the end of a token (がんばっ|て) leave a mark that fixSokuon resolves once tokens are joined.
      if (!next) { out += SOKUON; continue; }
      const r = kanaToRomaji(s.slice(i + 1, i + 3));
      if (r.startsWith('ch')) out += 't';
      else if (r && /[a-z]/.test(r[0]) && !'aiueon'.includes(r[0])) out += r[0];
      continue;
    }
    if (c === 'ー') { out += out.slice(-1); continue; }
    if (c === 'ん') { out += next && /[あいうえおやゆよ]/.test(next) ? "n'" : 'n'; continue; }
    let r = BASE[c];
    if (r === undefined) { out += PUNCT[c] ?? c; continue; }
    if (next && SMALL_Y[next] && r.endsWith('i') && r.length > 1) {
      // きゃ -> kya, しゃ -> sha, ちゃ -> cha, じゃ -> ja
      r = /^(sh|ch|j)/.test(r) ? r.slice(0, -1) + SMALL_Y[next] : r.slice(0, -1) + 'y' + SMALL_Y[next];
      i++;
    } else if (next && SMALL_V[next] && r.length > 1) {
      // ふぁ -> fa, てぃ -> ti, ゔぁ -> va
      r = r.replace(/[aiueo]$/, '').replace(/^ts$/, 'ts') + SMALL_V[next];
      i++;
    }
    out += r;
  }
  return out;
}

const hasKanji = (s: string) => /[一-鿿々]/.test(s);
const isKana = (s: string) => /^[぀-ヿー]+$/.test(s);

export type LookupWord = {
  surface: string;
  reading: string; // hiragana
  romaji: string;
  base: string; // dictionary form
  pos: string; // Vietnamese word class
  content: boolean; // worth looking up on its own
  meaning?: string;
};

const POS_VI: Record<string, string> = {
  名詞: 'Danh từ', 動詞: 'Động từ', 形容詞: 'Tính từ đuôi i', 副詞: 'Phó từ', 助詞: 'Trợ từ', 助動詞: 'Trợ động từ',
  連体詞: 'Từ bổ nghĩa', 接続詞: 'Liên từ', 感動詞: 'Thán từ', 接頭詞: 'Tiền tố', 記号: 'Dấu', フィラー: 'Từ đệm',
};

// Particles read differently from their kana.
const PARTICLE_ROMAJI: Record<string, string> = { は: 'wa', へ: 'e', を: 'o' };

function tokenRomaji(t: Token): string {
  if (t.pos === '助詞' && PARTICLE_ROMAJI[t.surface_form]) return PARTICLE_ROMAJI[t.surface_form];
  // Greetings that end in the old particle は: konnichiwa, konbanwa.
  if (/^(こんにちは|こんばんは)$/.test(t.surface_form)) return kanaToRomaji(t.surface_form.slice(0, -1)) + 'wa';
  const kana = t.reading && t.reading !== '*' ? t.reading : isKana(t.surface_form) ? t.surface_form : '';
  return kana ? kanaToRomaji(kana) : t.surface_form;
}

// Should this token be written joined to the one before it (tabe+masu, ki+te, nomi+tai)?
function joinsPrevious(t: Token): boolean {
  if (t.pos === '記号') return true;
  // です/だ stay separate ("suki desu"); ます, た, ない, たい join the verb ("tabemashita").
  if (t.pos === '助動詞') return !['です', 'だ'].includes(t.basic_form);
  if (t.pos_detail_1 === '接尾' && (t.pos === '動詞' || t.pos === '形容詞')) return true;
  if (t.pos === '助詞' && t.pos_detail_1 === '接続助詞' && ['て', 'で', 'ば'].includes(t.surface_form)) return true;
  return false;
}

export type Lookup = { text: string; romaji: string; reading: string; words: LookupWord[] };

export async function analyze(text: string): Promise<Lookup> {
  const tk = await loadTokenizer();
  const tokens = tk.tokenize(text.trim());
  const parts: string[] = [];
  let reading = '';
  const words: LookupWord[] = [];
  for (const t of tokens) {
    const r = tokenRomaji(t);
    const kana = t.reading && t.reading !== '*' ? toHira(t.reading) : t.surface_form;
    reading += kana;
    const joins = parts.length > 0 && joinsPrevious(t);
    if (joins) parts[parts.length - 1] += r;
    else parts.push(r);
    if (t.pos === '記号' || !t.surface_form.trim()) continue;
    const prev = words[words.length - 1];
    if (joins && prev) {
      // Show 行き+まし+た as one word, 行きました, with the dictionary form of its head (行く).
      if (prev.reading || hasKanji(t.surface_form)) prev.reading = (prev.reading || toHira(prev.surface)) + kana;
      prev.surface += t.surface_form;
      prev.romaji += r;
      continue;
    }
    const content = ['名詞', '動詞', '形容詞', '副詞', '連体詞', '接続詞', '感動詞'].includes(t.pos) && t.pos_detail_1 !== '非自立' && t.pos_detail_1 !== '接尾';
    words.push({
      surface: t.surface_form,
      reading: hasKanji(t.surface_form) || t.surface_form !== kana ? kana : '',
      romaji: r,
      base: t.basic_form && t.basic_form !== '*' ? t.basic_form : t.surface_form,
      pos: t.pos === '名詞' && t.pos_detail_1 === '固有名詞' ? 'Tên riêng' : t.pos === '名詞' && t.pos_detail_1 === '形容動詞語幹' ? 'Tính từ đuôi na' : POS_VI[t.pos] ?? t.pos,
      content,
      meaning: content ? localMeaning(t.basic_form, t.surface_form) : undefined,
    });
  }
  for (const w of words) w.romaji = fixSokuon(w.romaji);
  let romaji = fixSokuon(parts.join(' ')).replace(/\s+([.,?!])/g, '$1').replace(/\s+/g, ' ').trim();
  romaji = romaji.charAt(0).toUpperCase() + romaji.slice(1);
  return { text: text.trim(), romaji, reading, words };
}

// ---- Vietnamese meaning: official Cloud Translation API when a key is set, else the free services ----
async function cloudTranslate(lines: string[]): Promise<string[]> {
  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${translateApiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: lines, source: 'ja', target: 'vi', format: 'text' }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    data?: { translations?: { translatedText: string }[] };
    error?: { message?: string };
  };
  if (!res.ok || !data.data?.translations) throw new Error(`Google Cloud: ${data.error?.message ?? 'HTTP ' + res.status}`);
  return data.data.translations.map((t) => t.translatedText.trim());
}

// Recent results, so looking up the same sentence again costs nothing.
const CACHE_KEY = 'nihongo-lookup-cache';
type Cached = { sentence: string; words: Record<string, string> };
function readCache(): Record<string, Cached> {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}'); } catch { return {}; }
}
function writeCache(text: string, value: Cached) {
  const all = readCache();
  delete all[text];
  all[text] = value;
  const keys = Object.keys(all);
  for (const k of keys.slice(0, Math.max(0, keys.length - 200))) delete all[k];
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(all)); } catch { /* storage full: skip caching */ }
}

async function googleTranslate(lines: string[]): Promise<string[]> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ja&tl=vi&dt=t&q=${encodeURIComponent(lines.join('\n'))}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google HTTP ${res.status}`);
  const data = (await res.json()) as [[string, string][]];
  if (!Array.isArray(data?.[0])) throw new Error('Google trả về dữ liệu lạ');
  const joined = data[0].map((seg) => seg[0]).join('');
  return joined.split('\n').map((l) => l.trim());
}

async function myMemory(text: string): Promise<string> {
  const res = await fetch(`https://api.mymemory.translated.net/get?langpair=ja|vi&q=${encodeURIComponent(text)}`);
  if (res.status === 429) throw new Error('dịch vụ dịch miễn phí đã hết lượt hôm nay');
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const data = (await res.json()) as { responseStatus?: number; responseData?: { translatedText?: string } };
  const t = data.responseData?.translatedText;
  if (!t || data.responseStatus !== 200 || /MYMEMORY WARNING/i.test(t)) throw new Error('MyMemory hết lượt dịch miễn phí');
  return t;
}

// Translates the sentence and, in the same request, each content word's dictionary form.
export async function translate(look: Lookup): Promise<Cached> {
  const cached = readCache()[look.text];
  if (cached) return cached;
  const bases = [...new Set(look.words.filter((w) => w.content).map((w) => w.base))].slice(0, 30);
  if (translateApiKey) {
    try {
      const lines = await cloudTranslate([look.text, ...bases]);
      const result: Cached = { sentence: lines[0], words: Object.fromEntries(bases.map((b, i) => [b, lines[i + 1]])) };
      writeCache(look.text, result);
      return result;
    } catch (err) {
      console.warn('Cloud Translation failed, trying the free services', err);
    }
  }
  try {
    const lines = await googleTranslate([look.text.replace(/\n/g, ' '), ...bases]);
    const words: Record<string, string> = {};
    if (lines.length === bases.length + 1) bases.forEach((b, i) => { words[b] = lines[i + 1]; });
    return { sentence: lines[0], words };
  } catch {
    // Google blocks some networks (it asks for a captcha); try MyMemory, which has a daily limit per network.
    return { sentence: await myMemory(look.text), words: {} };
  }
}
