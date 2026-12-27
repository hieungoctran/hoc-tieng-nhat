// Japanese sentence lookup: split a sentence into words with kuromoji (dictionary in public/dict,
// downloaded on first use and cached), turn readings into romaji, and fetch a Vietnamese translation.
import { DECKS, EXAM_DECKS } from '../data/decks';
import { translateApiKey } from './firebaseConfig';
import { toHira } from './kana';
import { fixSokuon, kanaToRomaji } from './kanaRomaji';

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

export type Token = {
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

export function tokenRomaji(t: Token): string {
  if (t.pos === '助詞' && PARTICLE_ROMAJI[t.surface_form]) return PARTICLE_ROMAJI[t.surface_form];
  // Greetings that end in the old particle は: konnichiwa, konbanwa.
  if (/^(こんにちは|こんばんは)$/.test(t.surface_form)) return kanaToRomaji(t.surface_form.slice(0, -1)) + 'wa';
  const kana = t.reading && t.reading !== '*' ? t.reading : isKana(t.surface_form) ? t.surface_form : '';
  return kana ? kanaToRomaji(kana) : t.surface_form;
}

// Should this token be written joined to the one before it (tabe+masu, ki+te, nomi+tai)?
export function joinsPrevious(t: Token): boolean {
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
