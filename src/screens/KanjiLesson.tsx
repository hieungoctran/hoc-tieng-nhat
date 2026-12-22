import { hexOf, type KanjiLesson as Lesson } from '../data/kanji';
import { examPath, go, isDue, useStore } from '../lib/store';

// One kanji lesson: its characters with their state, then learn or test.
export default function KanjiLesson({ lesson }: { lesson: Lesson }) {
  const s = useStore();
  const learned = lesson.chars.filter((k) => s.kanji[k.c]).length;
  const passed = lesson.chars.filter((k) => s.kanji[k.c]?.passed).length;
  const total = lesson.chars.length;
  const allLearned = learned === total;
  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" aria-label="Quay lại" onClick={() => go(examPath(lesson.level, 'kanji'))}>←</button>
        <span className="topbar-title">Kanji {lesson.level.toUpperCase()}</span>
        <span className="icon-btn placeholder" />
      </header>
      <h1 className="kj-h1">{lesson.emoji} {lesson.title}</h1>
      <p className="kj-sub">Đã học {learned}/{total} · Tự viết được {passed}/{total}</p>
      <div className="kj-grid">
        {lesson.chars.map((k) => {
          const p = s.kanji[k.c];
          const state = !p ? '' : !p.passed ? 'learned' : isDue(p) ? 'due' : 'passed';
          return (
            <button key={k.c} className={`kj-cell ${state}`} onClick={() => go(`/kanji/learn/${hexOf(k.c)}`)}>
              <span className="kj-cell-c jp">{k.c}</span>
              <b>{k.hv}</b>
              <small>{k.vi}</small>
              {state && <span className="kj-cell-tag">{state === 'learned' ? '✏️' : state === 'due' ? '🔁' : '✓'}</span>}
            </button>
          );
        })}
      </div>
      <p className="kj-legend">✏️ đã viết theo mẫu · ✓ đã tự viết được · 🔁 đến hạn ôn</p>
      <div className="bottom-bar kj-start">
        <button className={`btn big ${allLearned ? 'ghost' : 'primary'}`} onClick={() => go(`/kanji/learn/${lesson.id}`)}>
          ✍️ {allLearned ? 'Học lại từ đầu' : learned ? 'Học tiếp' : 'Bắt đầu học'}
        </button>
        <button className={`btn big ${allLearned ? 'primary' : 'ghost'}`} onClick={() => go(`/kanji/test/${lesson.id}`)}>🧠 Kiểm tra trí nhớ</button>
      </div>
    </div>
  );
}
