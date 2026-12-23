import type { ExamLevel } from './decks';

// A quest is a group of three tasks. Finishing it pays one sticker pack and opens the next quest of the day,
// which is harder and takes longer. The chain starts again from quest 1 every day.
export type TaskKind = 'phrase' | 'picture' | 'card' | 'quiz' | 'grammar' | 'kanji' | 'quick' | 'talk';
export interface Task { kind: TaskKind; n: number; icon: string; title: string; path: (level: ExamLevel) => string }

const KINDS: Record<TaskKind, { icon: string; title: (n: number) => string; path: Task['path'] }> = {
  card: { icon: '🃏', title: (n) => `Học ${n} thẻ từ vựng`, path: () => '/topics' },
  phrase: { icon: '🌸', title: () => 'Nhớ câu nói hôm nay', path: () => '/' },
  picture: { icon: '🏞️', title: (n) => `Đặt đúng ${n} tên trong tranh`, path: () => '/picture' },
  quiz: { icon: '🎯', title: (n) => `Trả lời đúng ${n} câu quiz từ vựng`, path: () => '/topics' },
  grammar: { icon: '📖', title: (n) => `Trả lời đúng ${n} câu ngữ pháp`, path: (l) => `/exam/${l}/grammar` },
  quick: { icon: '⚡', title: (n) => `Làm xong ${n} Quick test`, path: (l) => `/exam/${l}/vocab` },
  kanji: { icon: '✍️', title: (n) => `Viết đúng ${n} chữ kanji`, path: (l) => `/exam/${l}/kanji` },
  talk: { icon: '💬', title: (n) => `Đi hết ${n} cảnh hội thoại`, path: () => '/talk' },
};

// One row per quest, one task from each slot. Within a slot every choice takes about as long, and always
// longer than in the quest before (a card is ~5 s, a picture name or quiz answer 8 s, a grammar answer 15 s,
// a kanji 45 s, a Quick test 100 s, a dialogue 2 min). A Quick test also counts as quiz or grammar answers,
// so those three share a slot.
type Choice = [TaskKind, number];
const LEVELS: Choice[][][] = [
  [[['card', 10], ['phrase', 1], ['picture', 6]], [['quiz', 8], ['grammar', 5]], [['kanji', 2], ['talk', 1]]],
  [[['card', 20], ['picture', 12]], [['quiz', 15], ['grammar', 10], ['quick', 1]], [['kanji', 4], ['talk', 2]]],
  [[['card', 30], ['picture', 20]], [['quiz', 25], ['grammar', 15], ['quick', 2]], [['kanji', 7], ['talk', 3]]],
  [[['card', 45], ['picture', 30]], [['quiz', 40], ['grammar', 25], ['quick', 4]], [['kanji', 10], ['talk', 4]]],
  [[['card', 60], ['picture', 40]], [['quiz', 50], ['grammar', 35], ['quick', 5]], [['kanji', 13], ['talk', 5]]],
];

// day: 'YYYY-MM-DD', level: 1, 2, 3, ... Past the last row the amounts keep growing by half of that row.
export function questFor(day: string, level: number): Task[] {
  const d = Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000) + level;
  const slots = LEVELS[Math.min(level, LEVELS.length) - 1];
  const grow = 1 + Math.max(0, level - LEVELS.length) / 2;
  const turn = [d, d + Math.floor(d / 3), Math.floor(d / 2) + level];
  return slots.map((slot, i) => {
    const [kind, base] = slot[turn[i] % slot.length];
    const n = Math.ceil(base * grow);
    return { kind, n, icon: KINDS[kind].icon, title: KINDS[kind].title(n), path: KINDS[kind].path };
  });
}

// ---------- the pack each quest pays ----------
const GOLD_FROM = 3;   // the longer quests pay a gold pack
export const questPack = (day: string, level: number) => `${day}:q${level}${level >= GOLD_FROM ? ':gold' : ''}`;

// The quest to do now: the first one of the day whose pack has not been earned.
// '<day>:gold' is what the single daily quest of older versions paid; it counts as quest 1.
export function questLevel(earned: string[], day: string): number {
  let level = earned.includes(`${day}:gold`) ? 2 : 1;
  while (earned.includes(questPack(day, level))) level++;
  return level;
}
