// JLPT N5 + N4 kanji. Content comes from scripts/kanji-source/kanji.txt (run build.mjs there after editing it);
// stroke shapes are KanjiVG data (CC BY-SA 3.0) and are only loaded when a kanji is drawn.
import { DECKS, EXAM_DECKS, type ExamLevel } from './decks';
import DATA from './kanji.json';
import EXTRA from './kanjiExtra.json';
import PARTS from './kanjiParts.json';

export interface KanjiWord { jp: string; kana: string; vi: string; audio?: string }
export interface Kanji { c: string; hv: string; vi: string; on: string[]; kun: string[]; tip: string; words: KanjiWord[]; parts?: string[] }
export interface KanjiLesson { id: string; level: ExamLevel; emoji: string; title: string; chars: Kanji[] }

export const KANJI_LESSONS = DATA as KanjiLesson[];
export const kanjiLessons = (level: ExamLevel) => KANJI_LESSONS.filter((l) => l.level === level);
export const kanjiLessonById = (id: string) => KANJI_LESSONS.find((l) => l.id === id);

// What a kanji is built from. `sound`: the part also hints at how the kanji is read. `n`: how many times it appears.
export interface KanjiPart { c: string; hv: string; vi: string; sound: boolean; n: number }
export function kanjiParts(k: Kanji): KanjiPart[] {
  const names = PARTS as unknown as Record<string, [hv: string, vi: string]>;
  return [...new Set(k.parts)].map((p) => {
    const c = p.replace('*', '');
    return { c, hv: names[c][0], vi: names[c][1], sound: p !== c, n: k.parts!.filter((x) => x === p).length };
  });
}

const byChar = new Map(KANJI_LESSONS.flatMap((l) => l.chars).map((k) => [k.c, k]));

// Kanji of the app's vocabulary that no lesson teaches (scripts/kanji-source/extra.mjs). They can be saved from an
// answer and practised; their example words are the app's own words.
const extra = EXTRA as unknown as Record<string, [hv: string, vi: string, tip: string, parts: string[]]>;
export const isExtraKanji = (c: string) => c in extra;
function extraKanji(c: string): Kanji | undefined {
  if (!isExtraKanji(c)) return undefined;
  const words = new Map<string, KanjiWord>();
  for (const d of [...DECKS, ...EXAM_DECKS]) for (const w of d.words) {
    const jp = w.kanji ?? w.jp;
    if (jp.includes(c) && !words.has(jp)) words.set(jp, { jp, kana: w.kana, vi: w.vi, audio: w.id });
  }
  const k = { c, hv: extra[c][0], vi: extra[c][1], on: [], kun: [], tip: extra[c][2], parts: extra[c][3], words: [...words.values()].slice(0, 3) };
  byChar.set(c, k);
  return k;
}
export const kanjiByChar = (c: string) => byChar.get(c) ?? extraKanji(c);
export const kanjiIn = (text: string) => [...new Set(text)].flatMap((c) => kanjiByChar(c) ?? []);
export const lessonOf = (c: string) => KANJI_LESSONS.find((l) => l.chars.some((k) => k.c === c));

// Kanji appear in web addresses and audio names as their Unicode number: 日 = 65e5
export const hexOf = (c: string) => c.codePointAt(0)!.toString(16);
export const kanjiByHex = (h: string) => (/^[0-9a-f]{4,5}$/.test(h) ? kanjiByChar(String.fromCodePoint(parseInt(h, 16))) : undefined);
export const kanjiAudioId = (k: Kanji, n: number) => k.words[n].audio ?? `k-${hexOf(k.c)}-${n + 1}`;

type Strokes = Record<string, string[]>;
let strokes: Promise<Strokes> | null = null;
let more: Promise<Strokes> | null = null;
const lessonStrokes = () => (strokes ??= import('./kanjiStrokes.json').then((m) => m.default as Strokes).catch((e) => { strokes = null; throw e; }));
const extraStrokes = () => (more ??= import('./kanjiStrokesExtra.json').then((m) => m.default as Strokes).catch((e) => { more = null; throw e; }));
// `withExtra`: also the kanji outside the lessons, a bigger download that most screens do not need.
export const loadStrokes = async (withExtra: boolean): Promise<Strokes> =>
  (withExtra ? Object.assign({}, ...await Promise.all([lessonStrokes(), extraStrokes()])) : lessonStrokes());
