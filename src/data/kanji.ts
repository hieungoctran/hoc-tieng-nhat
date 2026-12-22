// JLPT N5 + N4 kanji. Content comes from scripts/kanji-source/kanji.txt (run build.mjs there after editing it);
// stroke shapes are KanjiVG data (CC BY-SA 3.0) and are only loaded when a kanji is drawn.
import type { ExamLevel } from './decks';
import DATA from './kanji.json';

export interface KanjiWord { jp: string; kana: string; vi: string }
export interface Kanji { c: string; hv: string; vi: string; on: string[]; kun: string[]; tip: string; words: KanjiWord[] }
export interface KanjiLesson { id: string; level: ExamLevel; emoji: string; title: string; chars: Kanji[] }

export const KANJI_LESSONS = DATA as KanjiLesson[];
export const kanjiLessons = (level: ExamLevel) => KANJI_LESSONS.filter((l) => l.level === level);
export const kanjiLessonById = (id: string) => KANJI_LESSONS.find((l) => l.id === id);

const byChar = new Map(KANJI_LESSONS.flatMap((l) => l.chars).map((k) => [k.c, k]));
export const kanjiByChar = (c: string) => byChar.get(c);

// Kanji appear in web addresses and audio names as their Unicode number: 日 = 65e5
export const hexOf = (c: string) => c.codePointAt(0)!.toString(16);
export const kanjiByHex = (h: string) => (/^[0-9a-f]{4,5}$/.test(h) ? byChar.get(String.fromCodePoint(parseInt(h, 16))) : undefined);
export const kanjiAudioId = (c: string, n: number) => `k-${hexOf(c)}-${n + 1}`;

let strokes: Promise<Record<string, string[]>> | null = null;
export const loadStrokes = () => (strokes ??= import('./kanjiStrokes.json').then((m) => m.default as Record<string, string[]>)
  .catch((e) => { strokes = null; throw e; }));
