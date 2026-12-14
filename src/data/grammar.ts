// Grammar lessons for the Luyện thi tab. Content lives in grammar.json (also read by scripts/gen_audio.py,
// which makes audio/g-<id>-<n>.mp3 for each example sentence).
import RAW from './grammar.json';
import type { ExamLevel } from './decks';

export type PartKind = 'n' | 'v' | 'a' | 'g' | 'x'; // noun, verb, adjective, grammar word, other
export interface Formula { label?: string; parts: [string, PartKind][] }
export interface Example { jp: string; romaji: string; vi: string }
export type Practice =
  // jp/romaji/meaning: the full correct sentence and what it means, shown after answering
  | { type: 'choice'; q: string; options: string[]; answer: number; jp: string; romaji: string; meaning: string; explain?: string }
  | { type: 'translate'; vi: string; options: string[]; answer: number; romaji: string; explain?: string }
  | { type: 'order'; pieces: string[]; vi: string; romaji: string; explain?: string };
export interface GrammarPoint {
  id: string; level: ExamLevel; title: string; vi: string; situations: string[];
  formulas: Formula[]; purpose: string; notes: string[]; breakdown?: [string, string, string?][]; // [part, meaning, romaji ('-' prefix = joined to the part before)]
  examples: Example[]; practice: Practice[];
}

export const GRAMMAR = RAW as GrammarPoint[];

export const SITUATIONS: { id: string; title: string; emoji: string }[] = [
  { id: 'intro', title: 'Giới thiệu bản thân', emoji: '👋' },
  { id: 'daily', title: 'Sinh hoạt hằng ngày', emoji: '🏠' },
  { id: 'shopping', title: 'Mua sắm & gọi món', emoji: '🛍️' },
  { id: 'directions', title: 'Đi lại & địa điểm', emoji: '🗺️' },
  { id: 'request', title: 'Nhờ vả & xin phép', emoji: '🙏' },
  { id: 'plans', title: 'Rủ rê & kế hoạch', emoji: '📅' },
  { id: 'past', title: 'Kể chuyện & trải nghiệm', emoji: '📖' },
  { id: 'describe', title: 'Miêu tả & nhận xét', emoji: '🎨' },
  { id: 'reason', title: 'Lý do, phỏng đoán & lời khuyên', emoji: '💭' },
];

export const grammarFor = (level: ExamLevel) => GRAMMAR.filter((g) => g.level === level);
export const grammarById = (id: string) => GRAMMAR.find((g) => g.id === id);
// Progress is stored like a deck's, under this key: studied = practice finished, bestQuiz = best score.
export const grammarKey = (id: string) => `g:${id}`;
export const exampleAudioId = (id: string, n: number) => `g-${id}-${n + 1}`;
// Spoken answer sentence of practice question i (0-based): g-<id>-p<i+1>.mp3
export const practiceAudioId = (id: string, i: number) => `g-${id}-p${i + 1}`;

// Romaji shown under the Japanese blocks of a formula (written by hand: particles are read wa/e/o,
// and words are spaced). Blocks with Vietnamese text get none.
const FORMULA_ROMAJI: Record<string, string> = {
  'は': 'wa', 'です': 'desu', 'じゃありません': 'ja arimasen', 'か': 'ka',
  'はい、そうです': 'hai, sou desu', 'いいえ、ちがいます': 'iie, chigaimasu', 'の': 'no',
  'これ / それ / あれ': 'kore / sore / are', 'この / その / あの': 'kono / sono / ano', 'が': 'ga',
  '好きです / きらいです': 'suki desu / kirai desu', '上手です / 下手です': 'jouzu desu / heta desu',
  'に': 'ni', 'あります': 'arimasu', 'います': 'imasu', 'ます': 'masu', 'ません': 'masen',
  'ました': 'mashita', 'ませんでした': 'masen deshita', 'を': 'o', 'へ / に': 'e / ni',
  '行きます / 来ます / 帰ります': 'ikimasu / kimasu / kaerimasu', 'で': 'de', 'へ': 'e',
  '行きます': 'ikimasu', 'かったです': 'katta desu', 'でした': 'deshita', 'たいです': 'tai desu',
  'ほしいです': 'hoshii desu', 'ませんか': 'masen ka', 'ましょう': 'mashou', 'ください': 'kudasai',
  'もいいですか': 'mo ii desu ka', 'もいいです': 'mo ii desu', 'はいけません': 'wa ikemasen',
  'から': 'kara', 'からです': 'kara desu', 'ことがあります': 'koto ga arimasu',
  'ことがありません': 'koto ga arimasen', 'つもりです': 'tsumori desu',
  'ようになりました': 'you ni narimashita', 'くなりました': 'ku narimashita',
  'かもしれません': 'kamoshiremasen', 'ければなりません': 'kereba narimasen',
  'くてもいいです': 'kute mo ii desu', 'ら': 'ra', 'そうです': 'sou desu', 'ほうがいいです': 'hou ga ii desu',
};
export const formulaRomaji = (t: string) => FORMULA_ROMAJI[t];
