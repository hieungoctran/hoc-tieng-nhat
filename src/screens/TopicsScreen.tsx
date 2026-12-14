import DeckCard from '../components/DeckCard';
import { DECKS } from '../data/decks';

// Chủ đề tab: every topic deck.
export default function TopicsScreen() {
  return (
    <div className="screen with-tabs">
      <header className="tab-head">
        <h1>Chủ đề</h1>
        <p className="muted">{DECKS.length} chủ đề · {DECKS.reduce((n, d) => n + d.words.length, 0)} từ</p>
      </header>
      <div className="deck-grid">
        {DECKS.map((d) => <DeckCard key={d.id} deck={d} />)}
      </div>
    </div>
  );
}
