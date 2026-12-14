import DeckCard from '../components/DeckCard';
import { DECKS } from '../data/decks';
import { go } from '../lib/store';

// All topic decks ("Xem tất cả" from Home).
export default function TopicsScreen() {
  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" aria-label="Quay lại" onClick={() => go('/')}>←</button>
        <span className="topbar-title">Tất cả chủ đề</span>
        <span className="icon-btn placeholder" />
      </header>
      <p className="muted page-sub">{DECKS.length} chủ đề · {DECKS.reduce((n, d) => n + d.words.length, 0)} từ</p>
      <div className="deck-grid">
        {DECKS.map((d) => <DeckCard key={d.id} deck={d} />)}
      </div>
    </div>
  );
}
