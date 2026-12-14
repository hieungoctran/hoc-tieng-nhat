// Grammar lessons for the Luyện thi tab. Content lives in grammar.json (also read by scripts/gen_audio.py,
// which makes audio/g-<id>-<n>.mp3 for each example sentence).
import RAW from './grammar.json';
import type { ExamLevel } from './decks';

export type PartKind = 'n' | 'v' | 'a' | 'g' | 'x'; // noun, verb, adjective, grammar word, other
export interface Formula { label?: string; parts: [string, PartKind][] }
export interface Example { jp: string; romaji: string; vi: string }
export type Practice =
  | { type: 'choice'; q: string; options: string[]; answer: number; explain?: string }
  | { type: 'translate'; vi: string; options: string[]; answer: number; explain?: string }
  | { type: 'order'; pieces: string[]; vi: string; explain?: string };
export interface GrammarPoint {
  id: string; level: ExamLevel; title: string; vi: string; situations: string[];
  formulas: Formula[]; purpose: string; notes: string[]; breakdown?: [string, string][];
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
