import type { ExamLevel } from '../data/decks';
import { kanjiLessons } from '../data/kanji';
import { Bookmark } from '../components/SaveKanji';
import { dueKanji, examPath, go, lastExamLevel, savedKanji, useStore, type State } from '../lib/store';

// Kanji part of the Luyện thi tab: reviews due today, then the lessons of one JLPT level.
export default function KanjiList({ s, level }: { s: State; level: ExamLevel }) {
  const lessons = kanjiLessons(level);
  const all = lessons.flatMap((l) => l.chars);
  const passed = all.filter((k) => s.kanji[k.c]?.passed).length;
  return (
    <>
      <section className="g-summary">
        <div><b>{passed}/{all.length}</b> chữ kanji {level.toUpperCase()} đã tự viết được</div>
        <span className="bar"><i style={{ width: `${(passed / all.length) * 100}%` }} /></span>
      </section>
      <ReviewCard s={s} />
      <SavedCard s={s} />
      <ul className="lesson-list">
        {lessons.map((l, i) => {
          const ok = l.chars.filter((k) => s.kanji[k.c]?.passed).length;
          const done = ok === l.chars.length;
          return (
            <li key={l.id}>
              <button onClick={() => go(`/kanji/lesson/${l.id}`)}>
                <span className={`lesson-no ${done ? 'done' : ''}`}>{done ? '✓' : i + 1}</span>
                <span className="lesson-main">
                  <b>{l.emoji} {l.title}</b>
                  <span className="kj-chars jp">{l.chars.map((k) => <i key={k.c} className={s.kanji[k.c]?.passed ? 'on' : ''}>{k.c}</i>)}</span>
                </span>
                <span className="chev-r">›</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="kj-credit">Dữ liệu nét chữ: <a href="https://kanjivg.tagaini.net" target="_blank" rel="noreferrer">KanjiVG</a> © Ulrich Apel, CC BY-SA 3.0</p>
    </>
  );
}

// Kanji whose review day has come (from every level).
function ReviewCard({ s }: { s: State }) {
  const due = dueKanji(s);
  if (!Object.keys(s.kanji).length) return null;
  if (!due.length) return <div className="kj-review none">✅ Hôm nay không còn chữ nào cần ôn</div>;
  return (
    <button className="kj-review" onClick={() => go('/kanji/review')}>
      <span><b>🔁 Ôn tập: {due.length} chữ đến hạn</b><small className="jp">{due.slice(0, 10).join(' ')}{due.length > 10 && ' …'}</small></span>
      <span className="continue-go">▶</span>
    </button>
  );
}

// Kanji bookmarked from answers.
function SavedCard({ s }: { s: State }) {
  const list = savedKanji(s);
  return (
    <button className="kj-review kj-saved-card" onClick={() => go('/kanji/saved')}>
      <Bookmark on />
      <span className="kj-saved-main"><b>Kanji đã lưu{list.length > 0 && `: ${list.length} chữ`}</b>
        {list.length ? <small className="jp">{list.slice(0, 10).join(' ')}{list.length > 10 && ' …'}</small> : <small className="kj-saved-hint">Chạm dấu trang ở đáp án để lưu chữ vào đây</small>}</span>
      <span className="chev-r">›</span>
    </button>
  );
}

// Home card: opens today's reviews when there are any, otherwise the lessons.
export function KanjiEntry() {
  const s = useStore();
  const due = dueKanji(s).length;
  return (
    <button className="talk-entry kj-entry" onClick={() => go(due ? '/kanji/review' : examPath(lastExamLevel(), 'kanji'))}>
      <span className="talk-entry-emoji">✍️</span>
      <span className="talk-entry-main">
        <b>{due ? 'Ôn kanji hôm nay' : 'Luyện viết kanji'}</b>
        <small>{due ? 'Viết lại từ trí nhớ những chữ đến hạn ôn' : 'Viết theo từng nét, rồi tự viết lại từ trí nhớ'}</small>
      </span>
      {due > 0 && <span className="talk-entry-count">{due} chữ</span>}
    </button>
  );
}
