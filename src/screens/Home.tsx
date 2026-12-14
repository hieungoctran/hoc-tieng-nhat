import DeckCard from '../components/DeckCard';
import { DECKS, deckById } from '../data/decks';
import { RankAvatar, rankFor, StreakGrid, XpBar } from '../components/Gamify';
import { deckProgress, go, levelInfo, useStore } from '../lib/store';

// Trang chủ tab: level, streak, "Học tiếp" and a few suggested topics.
export default function Home() {
  const s = useStore();
  const lv = levelInfo(s.xp).level;
  const totalWords = DECKS.reduce((n, d) => n + d.words.length, 0);
  const knownWords = DECKS.reduce((n, d) => n + deckProgress(s, d.id).known.length, 0);
  const last = s.last ? deckById(s.last) : undefined;
  const lastP = last && deckProgress(s, last.id);
  // Suggest topics not studied yet; once all are done, just the first few.
  const fresh = DECKS.filter((d) => !deckProgress(s, d.id).studied && d.id !== last?.id);
  const suggested = (fresh.length ? fresh : DECKS).slice(0, 4);

  return (
    <div className="screen with-tabs">
      <header className="home-head">
        <div>
          <div className="eyebrow">にほんご フラッシュ</div>
          <h1>Học tiếng Nhật</h1>
        </div>
      </header>

      <section className="player-card">
        <button className="player" onClick={() => go('/profile')}>
          <RankAvatar level={lv} />
          <div className="player-main">
            <div className="player-title">{rankFor(lv).name}<span className="muted"> · tổng {s.xp} XP</span></div>
            <XpBar />
          </div>
          <span className="chev-r">›</span>
        </button>
      </section>

      <StreakGrid />

      {last && lastP && (
        <button className="continue-card" style={{ ['--c' as string]: last.color }} onClick={() => go(`/deck/${last.id}`)}>
          <span className="continue-emoji">{last.level ? last.level.toUpperCase() : last.emoji}</span>
          <span className="continue-main">
            <small>Học tiếp</small>
            <b>{last.level ? `${last.emoji} ${last.title}` : last.title}</b>
            <span className="bar"><i style={{ width: `${(lastP.known.length / last.words.length) * 100}%` }} /></span>
          </span>
          <span className="continue-go">▶</span>
        </button>
      )}

      <section className="summary">
        <div className="summary-ring" style={{ ['--p' as string]: knownWords / totalWords }}>
          <span>{Math.round((knownWords / totalWords) * 100)}%</span>
        </div>
        <div>
          <b>{knownWords} / {totalWords} từ chủ đề đã nhớ</b>
          <p>Học hết một bộ để mở Quiz. Luyện thi N5/N4 ở tab 🎯.</p>
        </div>
      </section>

      <div className="section-head">
        <h2 className="section-title">Gợi ý cho bạn</h2>
        <button className="see-all" onClick={() => go('/topics')}>Xem tất cả ({DECKS.length}) →</button>
      </div>
      <div className="deck-grid">
        {suggested.map((d) => <DeckCard key={d.id} deck={d} />)}
      </div>
    </div>
  );
}
