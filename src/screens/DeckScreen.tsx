import type { Deck } from '../data/decks';
import { speak } from '../lib/audio';
import { deckProgress, go, useStore } from '../lib/store';

export default function DeckScreen({ deck }: { deck: Deck }) {
  const s = useStore();
  const p = deckProgress(s, deck.id);

  return (
    <div className="screen" style={{ ['--c' as string]: deck.color }}>
      <header className="topbar">
        <button className="icon-btn" aria-label="Quay lại" onClick={() => go(deck.level ? `/exam/${deck.level}` : '/topics')}>←</button>
        <span className="topbar-title">{deck.title}</span>
        <span className="icon-btn placeholder" />
      </header>

      <section className="deck-hero">
        <span className="hero-emoji">{deck.emoji}</span>
        <h1>{deck.title}</h1>
        <div className="deck-jp">{deck.titleJp}</div>
        <div className="hero-stats">
          <span><b>{deck.words.length}</b> từ</span>
          <span><b>{p.known.length}</b> đã nhớ</span>
          <span><b>{p.bestQuiz ?? '–'}{p.bestQuiz !== undefined && '%'}</b> quiz</span>
        </div>
      </section>


      <h2 className="section-title">Danh sách từ</h2>
      <ul className="word-list">
        {deck.words.map((w) => (
          <li key={w.id} className="tap-speak" onClick={() => speak(w)}>
            {w.emoji && <span className="wl-emoji">{w.emoji}</span>}
            <span className="wl-main">
              <span className="jp">{w.jp}</span>
              <small>{w.romaji} · {w.vi}{w.hanviet && ` · ${w.hanviet}`}</small>
            </span>
            {p.known.includes(w.id) && <span className="wl-known" title="Đã nhớ">✓</span>}
            <button className="icon-btn small" aria-label={`Nghe ${w.jp}`} onClick={(e) => { e.stopPropagation(); speak(w); }}>🔊</button>
          </li>
        ))}
      </ul>

      <div className="mode-row bottom-bar">
        <button className="mode-btn study" onClick={() => go(`/study/${deck.id}`)}>
          <span className="mode-icon">🃏</span>
          <span><b>Study</b><small>Lật thẻ, nghe phát âm</small></span>
        </button>
        <button className={`mode-btn quiz ${p.studied ? '' : 'locked'}`} disabled={!p.studied} onClick={() => go(`/quiz/${deck.id}`)}>
          <span className="mode-icon">{p.studied ? '🎯' : '🔒'}</span>
          <span><b>Quiz</b><small>{p.studied ? 'Kiểm tra trí nhớ' : 'Học hết bộ để mở'}</small></span>
        </button>
      </div>
    </div>
  );
}
