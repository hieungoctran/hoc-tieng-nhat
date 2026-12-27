import { useEffect } from 'react';
import { hasAdvanced } from '../data/advanced';
import type { Deck } from '../data/decks';
import { actions, advancedDone, advancedUnlocked, allKnown, deckProgress, go, useStore } from '../lib/store';

// The "Nâng cao" card on a deck page: locked until every word is known.
export default function AdvancedEntry({ deck }: { deck: Deck }) {
  const s = useStore();
  const full = allKnown(s, deck);
  // also covers decks that were complete before this part existed, or became so by merging two devices
  useEffect(() => { if (full) actions.keepAdvanced(deck.id); }, [full, deck.id]);
  if (!hasAdvanced(deck)) return null;

  const total = deck.words.length;
  if (!advancedUnlocked(s, deck)) {
    const known = deckProgress(s, deck.id).known.length;
    return (
      <div className="adv-entry locked">
        <span className="adv-icon">🔒</span>
        <span className="adv-main">
          <b>Nâng cao</b>
          <small>Nhớ thêm {total - known} từ để mở khóa phần dùng từ trong tình huống thật</small>
          <span className="bar"><i style={{ width: `${(known / total) * 100}%` }} /></span>
        </span>
      </div>
    );
  }
  const done = advancedDone(s, deck);
  return (
    <button className="adv-entry" onClick={() => go(`/advanced/${deck.id}`)}>
      <span className="adv-icon">🚀</span>
      <span className="adv-main">
        <b>Nâng cao</b>
        <small>{done === total ? `Đã dùng đúng cả ${total} từ, luyện lại nhé` : `Đã dùng đúng ${done}/${total} từ trong tình huống thật`}</small>
        <span className="bar"><i style={{ width: `${(done / total) * 100}%` }} /></span>
      </span>
      <span className="chev-r">›</span>
    </button>
  );
}
