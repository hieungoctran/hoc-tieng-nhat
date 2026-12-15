import { DIALOGUES, dialogueKey } from '../data/dialogues';
import { deckProgress, go, useStore } from '../lib/store';

// All dialogue scenes with the stars earned in each.
export default function DialogueList() {
  const s = useStore();
  const total = DIALOGUES.reduce((n, d) => n + (deckProgress(s, dialogueKey(d.id)).bestQuiz ?? 0), 0);

  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" onClick={() => history.length > 1 ? history.back() : go('/')} aria-label="Quay lại">←</button>
        <span className="topbar-title">💬 Hội thoại tình huống</span>
        <span className="icon-btn placeholder" />
      </header>
      <p className="talk-intro">Nhân vật nói, bạn chọn câu trả lời để câu chuyện đi tiếp. Chọn sai thì xem họ phản ứng ra sao 😄 · ⭐ {total}/{DIALOGUES.length * 3}</p>
      <div className="talk-list">
        {DIALOGUES.map((d) => {
          const stars = deckProgress(s, dialogueKey(d.id)).bestQuiz ?? 0;
          return (
            <button key={d.id} className="talk-card" onClick={() => go(`/talk/${d.id}`)}>
              <span className="talk-card-emoji">{d.emoji}</span>
              <span className="talk-card-main">
                <b>{d.title}</b>
                <small>{d.vi}</small>
              </span>
              <span className="talk-card-stars">{[1, 2, 3].map((n) => <i key={n} className={n <= stars ? 'on' : ''}>★</i>)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Entry card for the Home and Luyện thi tabs.
export function TalkEntry() {
  const s = useStore();
  const done = DIALOGUES.filter((d) => deckProgress(s, dialogueKey(d.id)).studied).length;
  return (
    <button className="talk-entry" onClick={() => go('/talk')}>
      <span className="talk-entry-emoji">💬</span>
      <span className="talk-entry-main">
        <b>Hội thoại tình huống</b>
        <small>Gọi món, mua vé, hỏi đường… chọn câu đáp để câu chuyện đi tiếp</small>
      </span>
      <span className="talk-entry-count">{done}/{DIALOGUES.length}</span>
    </button>
  );
}
