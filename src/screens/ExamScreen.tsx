import { useEffect, useState } from 'react';
import { EXAM_LEVELS, examDecks, type ExamLevel } from '../data/decks';
import { grammarFor, grammarKey, SITUATIONS, type GrammarPoint } from '../data/grammar';
import { kanjiLessons } from '../data/kanji';
import KanjiList from './KanjiList';
import { QuickCard } from '../components/QuickTest';
import { advancedUnlocked, deckProgress, dueKanji, examPath, go, lastExamLevel, rememberExamLevel, useStore, type ExamMode, type State } from '../lib/store';

const GROUP_KEY = 'nihongo-grammar-group';

const LABEL: Record<ExamMode, string> = { vocab: '📇 Từ vựng', grammar: '📖 Ngữ pháp', kanji: '✍️ Kanji' };

function LevelSwitch({ level, mode }: { level: ExamLevel; mode?: ExamMode }) {
  return (
    <div className="segmented level-switch" role="tablist" aria-label="Cấp độ JLPT">
      {EXAM_LEVELS.map((l) => (
        <button key={l.id} role="tab" aria-selected={l.id === level} className={l.id === level ? 'on' : ''}
          onClick={() => { rememberExamLevel(l.id); go(examPath(l.id, mode)); }}>{l.id.toUpperCase()}</button>
      ))}
    </div>
  );
}

// Luyện thi tab: one JLPT level at a time, with a card for each part. A card opens that part's list (ExamList).
export default function ExamScreen({ level }: { level: ExamLevel }) {
  const s = useStore();
  const info = EXAM_LEVELS.find((l) => l.id === level)!;
  useEffect(() => rememberExamLevel(level), [level]);

  const lessons = examDecks(level);
  const points = grammarFor(level);
  const chars = kanjiLessons(level).flatMap((l) => l.chars);
  const due = dueKanji(s).length;
  const parts: { mode: ExamMode; icon: string; name: string; about: string; done: number; total: number; unit: string; note?: string }[] = [
    { mode: 'vocab', icon: '📇', name: 'Từ vựng', about: `${lessons.length} bài học bằng thẻ và quiz`, unit: 'từ đã nhớ',
      done: lessons.reduce((n, d) => n + deckProgress(s, d.id).known.length, 0), total: lessons.reduce((n, d) => n + d.words.length, 0) },
    { mode: 'grammar', icon: '📖', name: 'Ngữ pháp', about: 'Giải thích, ví dụ và bài luyện tập', unit: 'điểm đã luyện',
      done: points.filter((g) => deckProgress(s, grammarKey(g.id)).studied).length, total: points.length },
    { mode: 'kanji', icon: '✍️', name: 'Kanji', about: 'Viết theo từng nét, rồi tự viết lại', unit: 'chữ tự viết được',
      done: chars.filter((k) => s.kanji[k.c]?.passed).length, total: chars.length, note: due ? `🔁 ${due} chữ cần ôn` : undefined },
  ];

  return (
    <div className="screen with-tabs" style={{ ['--c' as string]: info.color }}>
      <header className="tab-head">
        <h1>Luyện thi</h1>
        <LevelSwitch level={level} />
      </header>
      <p className="talk-intro">{info.title} · {info.blurb}</p>
      <div className="exam-parts">
        {parts.map((p) => (
          <button key={p.mode} className={`exam-part ${p.mode}`} onClick={() => go(examPath(level, p.mode))}>
            <span className="exam-part-icon">{p.icon}</span>
            <span className="exam-part-main">
              <b>{p.name}</b>
              <small>{p.about}</small>
              <span className="bar"><i style={{ width: `${(p.done / p.total) * 100}%` }} /></span>
              <small>{p.done}/{p.total} {p.unit}{p.note && <em>{p.note}</em>}</small>
            </span>
            <span className="chev-r">›</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// The list behind one card: vocabulary lessons, grammar points or kanji lessons.
export function ExamList({ level, mode }: { level: ExamLevel; mode: ExamMode }) {
  const s = useStore();
  const info = EXAM_LEVELS.find((l) => l.id === level)!;
  useEffect(() => rememberExamLevel(level), [level]);
  return (
    <div className="screen" style={{ ['--c' as string]: info.color }}>
      <header className="topbar">
        <button className="icon-btn" aria-label="Quay lại" onClick={() => go(examPath(level))}>←</button>
        <h1 className="exam-list-title">{LABEL[mode]}</h1>
        <LevelSwitch level={level} mode={mode} />
      </header>
      {mode === 'vocab' ? <VocabList s={s} level={level} /> : mode === 'grammar' ? <GrammarList s={s} level={level} /> : <KanjiList s={s} level={level} />}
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
                  <small>{p.known.length}/{d.words.length} từ{p.bestQuiz !== undefined && ` · ⭐ ${p.bestQuiz}%`}{advancedUnlocked(s, d) && ' · 🚀 Nâng cao'}</small>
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

// Card on the home screen; opens the level used last.
export function ExamEntry() {
  return (
    <button className="talk-entry exam-entry" onClick={() => go(examPath())}>
      <span className="talk-entry-emoji">🎯</span>
      <span className="talk-entry-main">
        <b>Luyện thi JLPT</b>
        <small>Từ vựng, ngữ pháp và kanji theo từng cấp N5, N4</small>
      </span>
      <span className="talk-entry-count">{lastExamLevel().toUpperCase()} ▶</span>
    </button>
  );
}
