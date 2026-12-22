import { useEffect, useState } from 'react';
import { EXAM_LEVELS, examDecks, type ExamLevel } from '../data/decks';
import { grammarFor, grammarKey, SITUATIONS, type GrammarPoint } from '../data/grammar';
import KanjiList from './KanjiList';
import { QuickCard } from '../components/QuickTest';
import { deckProgress, examPath, go, rememberExamLevel, rememberExamMode, useStore, type State } from '../lib/store';

type Mode = 'vocab' | 'grammar' | 'kanji';
const GROUP_KEY = 'nihongo-grammar-group';

// Luyện thi tab, one JLPT level at a time, split into Từ vựng (vocabulary lessons), Ngữ pháp (grammar points) and Kanji (writing).
export default function ExamScreen({ level, mode }: { level: ExamLevel; mode: Mode }) {
  const s = useStore();
  const info = EXAM_LEVELS.find((l) => l.id === level)!;
  useEffect(() => { rememberExamLevel(level); rememberExamMode(mode); }, [level, mode]);

  return (
    <div className="screen with-tabs with-modes" style={{ ['--c' as string]: info.color }}>
      <header className="tab-head">
        <h1>Luyện thi</h1>
        <div className="segmented level-switch" role="tablist" aria-label="Cấp độ JLPT">
          {EXAM_LEVELS.map((l) => (
            <button key={l.id} role="tab" aria-selected={l.id === level} className={l.id === level ? 'on' : ''}
              onClick={() => { rememberExamLevel(l.id); go(examPath(l.id, mode)); }}>{l.id.toUpperCase()}</button>
          ))}
        </div>
      </header>

      {mode === 'vocab' ? <VocabList s={s} level={level} /> : mode === 'grammar' ? <GrammarList s={s} level={level} /> : <KanjiList s={s} level={level} />}

      {/* fixed just above the tab bar, within thumb reach */}
      <div className="mode-switch" role="tablist" aria-label="Từ vựng, ngữ pháp hoặc kanji">
        {([['vocab', '📇 Từ vựng'], ['grammar', '📖 Ngữ pháp'], ['kanji', '✍️ Kanji']] as const).map(([m, label]) => (
          <button key={m} role="tab" aria-selected={m === mode} className={m === mode ? 'on' : ''}
            onClick={() => { rememberExamMode(m); go(examPath(level, m)); }}>{label}</button>
        ))}
      </div>
    </div>
  );
}

function VocabList({ s, level }: { s: State; level: ExamLevel }) {
  const info = EXAM_LEVELS.find((l) => l.id === level)!;
  const lessons = examDecks(level);
  const total = lessons.reduce((n, d) => n + d.words.length, 0);
  const known = lessons.reduce((n, d) => n + deckProgress(s, d.id).known.length, 0);
  const done = lessons.filter((d) => deckProgress(s, d.id).studied).length;
  return (
    <>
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

      <QuickCard level={level} mode="vocab" />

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
    </>
  );
}

function GrammarList({ s, level }: { s: State; level: ExamLevel }) {
  const [group, setGroup] = useState<'order' | 'situation'>(() => (localStorage.getItem(GROUP_KEY) === 'situation' ? 'situation' : 'order'));
  const points = grammarFor(level);
  const done = points.filter((g) => deckProgress(s, grammarKey(g.id)).studied).length;
  const setG = (g: 'order' | 'situation') => { setGroup(g); localStorage.setItem(GROUP_KEY, g); };

  const row = (g: GrammarPoint, n: number) => {
    const p = deckProgress(s, grammarKey(g.id));
    return (
      <li key={g.id}>
        <button onClick={() => go(`/grammar/${g.id}`)}>
          <span className={`lesson-no ${p.studied ? 'done' : ''}`}>{p.studied ? '✓' : n}</span>
          <span className="lesson-main">
            <b className="jp">{g.title}</b>
            <small>{g.vi}{p.bestQuiz !== undefined && ` · ⭐ ${p.bestQuiz}%`}</small>
          </span>
          <span className="chev-r">›</span>
        </button>
      </li>
    );
  };

  return (
    <>
      <section className="g-summary">
        <div><b>{done}/{points.length}</b> điểm ngữ pháp {level.toUpperCase()} đã luyện</div>
        <span className="bar"><i style={{ width: `${(done / points.length) * 100}%` }} /></span>
      </section>

      <QuickCard level={level} mode="grammar" />

      <div className="group-switch">
        <span>Xem theo</span>
        <div className="segmented">
          <button className={group === 'order' ? 'on' : ''} onClick={() => setG('order')}>Thứ tự bài</button>
          <button className={group === 'situation' ? 'on' : ''} onClick={() => setG('situation')}>Tình huống</button>
        </div>
      </div>

      {group === 'order' ? (
        <ul className="lesson-list">{points.map((g, i) => row(g, i + 1))}</ul>
      ) : (
        SITUATIONS.filter((st) => points.some((g) => g.situations.includes(st.id))).map((st) => (
          <div key={st.id}>
            <h2 className="section-title">{st.emoji} {st.title}</h2>
            <ul className="lesson-list">{points.filter((g) => g.situations.includes(st.id)).map((g) => row(g, points.indexOf(g) + 1))}</ul>
          </div>
        ))
      )}
    </>
  );
}
