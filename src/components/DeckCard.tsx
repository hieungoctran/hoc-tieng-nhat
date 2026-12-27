import type { Deck } from '../data/decks';
import { advancedUnlocked, deckProgress, go, useStore } from '../lib/store';

// Topic tile used on Home and on the "all topics" page.
export default function DeckCard({ deck }: { deck: Deck }) {
  const s = useStore();
  const p = deckProgress(s, deck.id);
  const pct = p.known.length / deck.words.length;
  return (
    <button className="deck-card" style={{ ['--c' as string]: deck.color }} onClick={() => go(`/deck/${deck.id}`)}>
      <span className="deck-emoji">{deck.emoji}</span>
      <span className="deck-title">{deck.title}</span>
      <span className="deck-jp">{deck.titleJp}</span>
      <span className="bar"><i style={{ width: `${pct * 100}%` }} /></span>
      <span className="deck-meta">
        {p.known.length}/{deck.words.length} từ
        {advancedUnlocked(s, deck) && <span title="Đã mở khóa Nâng cao" aria-label="đã mở khóa Nâng cao">🚀</span>}
        {p.bestQuiz !== undefined && <em>⭐ {p.bestQuiz}%</em>}
      </span>
    </button>
  );
}
