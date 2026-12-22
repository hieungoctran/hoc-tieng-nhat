import type { ExamLevel } from './decks';

// Daily quests: three a day, one from each slot, the same for everyone on a given day.
export type QuestKind = 'phrase' | 'picture' | 'card' | 'quiz' | 'grammar' | 'kanji' | 'quick' | 'talk';
export interface Quest { kind: QuestKind; n: number; icon: string; title: string; path: (level: ExamLevel) => string }

const SLOTS: Quest[][] = [
  [
    { kind: 'card', n: 15, icon: '🃏', title: 'Học 15 thẻ từ vựng', path: () => '/topics' },
    { kind: 'phrase', n: 1, icon: '🌸', title: 'Nhớ câu nói hôm nay', path: () => '/' },
    { kind: 'picture', n: 10, icon: '🏞️', title: 'Đặt đúng 10 tên trong tranh', path: () => '/picture' },
  ],
  [
    { kind: 'quiz', n: 10, icon: '🎯', title: 'Trả lời đúng 10 câu quiz từ vựng', path: () => '/topics' },
    { kind: 'grammar', n: 8, icon: '📖', title: 'Trả lời đúng 8 câu ngữ pháp', path: (l) => `/exam/${l}/grammar` },
    { kind: 'kanji', n: 3, icon: '✍️', title: 'Viết đúng 3 chữ kanji', path: (l) => `/exam/${l}/kanji` },
  ],
  [
    { kind: 'quick', n: 1, icon: '⚡', title: 'Làm xong 1 Quick test', path: (l) => `/exam/${l}/vocab` },
    { kind: 'talk', n: 1, icon: '💬', title: 'Đi hết 1 cảnh hội thoại', path: () => '/talk' },
  ],
];

// day: 'YYYY-MM-DD'
export function questsFor(day: string): Quest[] {
  const d = Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
  return [SLOTS[0][d % 3], SLOTS[1][(d + Math.floor(d / 3)) % 3], SLOTS[2][d % 2]];
}
