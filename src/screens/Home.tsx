import DeckCard from '../components/DeckCard';
import JpLookup from '../components/JpLookup';
import DailyPhrase from '../components/DailyPhrase';
import { KanjiEntry } from './KanjiList';
import { PictureEntry } from './PictureGame';
import { TalkEntry } from './DialogueList';
import { DECKS, deckById, EXAM_LEVELS } from '../data/decks';
import { GRAMMAR, grammarKey } from '../data/grammar';
import { RankAvatar, rankFor, StreakGrid, XpBar } from '../components/Gamify';
import { deckProgress, examPath, go, levelInfo, useStore } from '../lib/store';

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
  // Next two grammar points not practised yet, N5 before N4.
  const grammarNext = GRAMMAR.filter((g) => !deckProgress(s, grammarKey(g.id)).studied).slice(0, 2);

  return (
    <div className="screen with-tabs">
      <header className="home-head">
        <div>
          <div className="eyebrow">にほんご フラッシュ</div>
          <h1>Học tiếng Nhật</h1>
        </div>
      </header>

      <JpLookup />

      <DailyPhrase />

      <TalkEntry />

      <PictureEntry />

      <KanjiEntry />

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
          <p>Học thẻ hoặc làm Quiz bất cứ lúc nào. Luyện thi N5/N4 ở tab 🎯.</p>
        </div>
      </section>

      {grammarNext.length > 0 && (
        <>
          <div className="section-head">
            <h2 className="section-title">Ngữ pháp hôm nay</h2>
            <button className="see-all" onClick={() => go(examPath(undefined, 'grammar'))}>Tất cả →</button>
          </div>
          <div className="g-today">
            {grammarNext.map((g) => (
              <button key={g.id} style={{ ['--c' as string]: EXAM_LEVELS.find((l) => l.id === g.level)!.color }} onClick={() => go(`/grammar/${g.id}`)}>
                <span className="g-today-lv">{g.level.toUpperCase()}</span>
                <b className="jp">{g.title}</b>
                <small>{g.vi}</small>
              </button>
            ))}
          </div>
        </>
      )}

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
