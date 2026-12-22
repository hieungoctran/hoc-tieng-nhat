// Kana -> romaji (Hepburn).
import { toHira } from './kana';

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
export const fixSokuon = (s: string) =>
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
