import type { ExamLevel } from '../data/decks';
import { actions, dayKey, deckProgress, examPath, go, useStore, XP } from '../lib/store';

// Quick test: 10 random questions from one JLPT level, vocabulary or grammar.
// More than 7 right pays XP, once a day for each of the tests.
export type QuickMode = 'vocab' | 'grammar';
export const QUICK_COUNT = 10;
export const QUICK_PASS = 8;
const quickKey = (level: ExamLevel, mode: QuickMode) => `quick:${level}:${mode}`;
const rewardKey = (level: ExamLevel, mode: QuickMode) => `${quickKey(level, mode)}:${dayKey(new Date())}`;

// Saves a finished test and returns the XP paid.
export function finishQuick(level: ExamLevel, mode: QuickMode, score: number): number {
  actions.saveQuiz(quickKey(level, mode), score);
  actions.quest('quick');
  return score >= QUICK_PASS ? actions.claim('study', rewardKey(level, mode)) : 0;
}

// Entry card on the Từ vựng and Ngữ pháp lists.
export function QuickCard({ level, mode }: { level: ExamLevel; mode: QuickMode }) {
  const s = useStore();
  const best = deckProgress(s, quickKey(level, mode)).bestQuiz;
  const paid = s.rewards.study.includes(rewardKey(level, mode));
  return (
    <button className="talk-entry quick-entry" onClick={() => go(`/quick/${level}/${mode}`)}>
      <span className="talk-entry-emoji">⚡</span>
      <span className="talk-entry-main">
        <b>Quick test</b>
        <small>{QUICK_COUNT} câu ngẫu nhiên {mode === 'vocab' ? 'từ vựng' : 'ngữ pháp'} {level.toUpperCase()} · đúng từ {QUICK_PASS} câu {paid ? 'là đạt' : `nhận +${XP.study} XP`}</small>
        {(paid || best !== undefined) && <small>{paid && '✓ Đã nhận XP hôm nay'}{paid && best !== undefined && ' · '}{best !== undefined && `Cao nhất ${best}/${QUICK_COUNT}`}</small>}
      </span>
      <span className="talk-entry-count">Làm ▶</span>
    </button>
  );
}

export function QuickResult({ level, mode, score, xp, onRestart }: { level: ExamLevel; mode: QuickMode; score: number; xp: number; onRestart: () => void }) {
  const pass = score >= QUICK_PASS;
  return (
    <>
      <div className="done-burst">{score === QUICK_COUNT ? '🏆' : pass ? '🎉' : '💪'}</div>
      <h1>{score}/{QUICK_COUNT} câu đúng</h1>
      <p>{xp > 0 ? <b className="xp-pill">+{xp} XP</b>
        : <span className="muted">{pass ? 'Đạt! XP của bài này hôm nay bạn đã nhận rồi, mai lại có tiếp.' : `Đúng từ ${QUICK_PASS} câu mới nhận XP. Thử lại nhé!`}</span>}</p>
      <div className="stack">
        <button className="btn primary big" onClick={onRestart}>⚡ Làm 10 câu khác</button>
        <button className="btn ghost" onClick={() => go(examPath(level, mode))}>Về Luyện thi</button>
      </div>
    </>
  );
}
