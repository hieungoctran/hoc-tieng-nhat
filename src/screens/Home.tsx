import { useState } from 'react';
import DeckCard from '../components/DeckCard';
import { DECKS, EXAM_LEVELS, examDecks } from '../data/decks';
import { RankAvatar, rankFor, RankPath, StreakGrid, XpBar } from '../components/Gamify';
import { actions, deckProgress, go, levelInfo, useStore } from '../lib/store';

// Rank title shown next to the level; the last one repeats past its level.

export default function Home() {
  const s = useStore();
  const [showSettings, setShowSettings] = useState(false);
  const [showRanks, setShowRanks] = useState(false);
  const totalWords = DECKS.reduce((n, d) => n + d.words.length, 0);
  const knownWords = DECKS.reduce((n, d) => n + deckProgress(s, d.id).known.length, 0);

  return (
    <div className="screen">
      <header className="home-head">
        <div>
          <div className="eyebrow">にほんご フラッシュ</div>
          <h1>Học tiếng Nhật</h1>
        </div>
        <button className="icon-btn" aria-label="Cài đặt" onClick={() => setShowSettings(true)}>⚙️</button>
      </header>

      <section className={`player-card ${showRanks ? 'open' : ''}`}>
        <button className="player" aria-expanded={showRanks} onClick={() => setShowRanks((v) => !v)}>
          <RankAvatar level={levelInfo(s.xp).level} />
          <div className="player-main">
            <div className="player-title">{rankFor(levelInfo(s.xp).level).name}<span className="muted"> · tổng {s.xp} XP</span></div>
            <XpBar />
          </div>
          <span className="chev">▾</span>
        </button>
        {showRanks && <RankPath xp={s.xp} />}
      </section>

      <StreakGrid />

      <section className="summary">
        <div className="summary-ring" style={{ ['--p' as string]: knownWords / totalWords }}>
          <span>{Math.round((knownWords / totalWords) * 100)}%</span>
        </div>
        <div>
          <b>{knownWords} / {totalWords} từ đã nhớ</b>
          <p>Chọn một chủ đề để bắt đầu học. Học hết bộ để mở Quiz.</p>
        </div>
      </section>

      <div className="section-head">
        <h2 className="section-title">Chủ đề</h2>
        <button className="see-all" onClick={() => go('/topics')}>Xem tất cả ({DECKS.length}) →</button>
      </div>
      <div className="deck-grid">
        {DECKS.slice(0, 4).map((d) => <DeckCard key={d.id} deck={d} />)}
      </div>

      <div className="section-head">
        <h2 className="section-title">Luyện thi</h2>
      </div>
      <div className="exam-row">
        {EXAM_LEVELS.map((l) => {
          const lessons = examDecks(l.id);
          const total = lessons.reduce((n, d) => n + d.words.length, 0);
          const known = lessons.reduce((n, d) => n + deckProgress(s, d.id).known.length, 0);
          return (
            <button key={l.id} className="exam-card" style={{ ['--c' as string]: l.color }} onClick={() => go(`/exam/${l.id}`)}>
              <span className="exam-badge">{l.id.toUpperCase()}</span>
              <span className="deck-title">{l.title}</span>
              <span className="deck-jp">{lessons.length} bài · {total} từ</span>
              <span className="bar"><i style={{ width: `${(known / total) * 100}%` }} /></span>
              <span className="deck-meta">{known}/{total} từ</span>
            </button>
          );
        })}
      </div>

      {showSettings && (
        <div className="sheet-backdrop" onClick={() => setShowSettings(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grip" />
            <h3>Cài đặt</h3>
            <label className="toggle-row">
              <span>Tự phát âm khi mở thẻ</span>
              <input type="checkbox" checked={s.settings.autoplay} onChange={(e) => actions.setSetting('autoplay', e.target.checked)} />
            </label>
            <div className="toggle-row">
              <span>Giao diện</span>
              <div className="segmented" role="radiogroup" aria-label="Giao diện">
                {([['auto', 'Tự động'], ['light', '☀️ Sáng'], ['dark', '🌙 Tối']] as const).map(([v, label]) => (
                  <button key={v} role="radio" aria-checked={s.settings.theme === v}
                    className={s.settings.theme === v ? 'on' : ''} onClick={() => actions.setSetting('theme', v)}>{label}</button>
                ))}
              </div>
            </div>
            <button className="btn ghost danger" onClick={() => { if (confirm('Xoá toàn bộ tiến độ học?')) actions.reset(); }}>
              Xoá tiến độ học
            </button>
            <button className="btn primary" onClick={() => setShowSettings(false)}>Xong</button>
          </div>
        </div>
      )}
    </div>
  );
}
