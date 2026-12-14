import { EXAM_LEVELS, examDecks, type ExamLevel } from '../data/decks';
import { useEffect } from 'react';
import { deckProgress, go, rememberExamLevel, useStore } from '../lib/store';

// Luyện thi tab, one JLPT level at a time: its lessons in order, each with progress, a ✓ once studied and the best quiz score.
export default function ExamScreen({ level }: { level: ExamLevel }) {
  const s = useStore();
  const info = EXAM_LEVELS.find((l) => l.id === level)!;
  const lessons = examDecks(level);
  const total = lessons.reduce((n, d) => n + d.words.length, 0);
  const known = lessons.reduce((n, d) => n + deckProgress(s, d.id).known.length, 0);
  const done = lessons.filter((d) => deckProgress(s, d.id).studied).length;
  useEffect(() => { rememberExamLevel(level); }, [level]);

  return (
    <div className="screen with-tabs" style={{ ['--c' as string]: info.color }}>
      <header className="tab-head">
        <h1>Luyện thi</h1>
        <div className="segmented level-switch" role="tablist" aria-label="Cấp độ JLPT">
          {EXAM_LEVELS.map((l) => (
            <button key={l.id} role="tab" aria-selected={l.id === level} className={l.id === level ? 'on' : ''}
              onClick={() => { rememberExamLevel(l.id); go(`/exam/${l.id}`); }}>{l.id.toUpperCase()}</button>
          ))}
        </div>
      </header>

      <section className="deck-hero">
        <span className="exam-badge big">{level.toUpperCase()}</span>
        <h1>{info.title}</h1>
        <div className="deck-jp">{info.blurb}</div>
        <div className="hero-stats">
          <span><b>{lessons.length}</b> bài</span>
          <span><b>{done}</b> đã học</span>
          <span><b>{known}/{total}</b> từ nhớ</span>
        </div>
      </section>

      <h2 className="section-title">Bài học</h2>
      <ul className="lesson-list">
        {lessons.map((d, i) => {
          const p = deckProgress(s, d.id);
          return (
            <li key={d.id}>
              <button onClick={() => go(`/deck/${d.id}`)}>
                <span className={`lesson-no ${p.studied ? 'done' : ''}`}>{p.studied ? '✓' : i + 1}</span>
                <span className="lesson-main">
                  <b>{d.emoji} {d.title}</b>
                  <span className="bar"><i style={{ width: `${(p.known.length / d.words.length) * 100}%` }} /></span>
                  <small>{p.known.length}/{d.words.length} từ{p.bestQuiz !== undefined && ` · ⭐ ${p.bestQuiz}%`}</small>
                </span>
                <span className="chev-r">›</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
