import { RankAvatar, rankFor, RankPath, StreakGrid, XpBar } from '../components/Gamify';
import { DECKS, EXAM_DECKS } from '../data/decks';
import { actions, deckProgress, levelInfo, useStore } from '../lib/store';

// Hồ sơ tab: rank and its path, streak, totals and settings.
export default function ProfileScreen() {
  const s = useStore();
  const lv = levelInfo(s.xp).level;
  const all = [...DECKS, ...EXAM_DECKS];
  const known = all.reduce((n, d) => n + deckProgress(s, d.id).known.length, 0);
  const studied = all.filter((d) => deckProgress(s, d.id).studied).length;
  const quizzes = all.map((d) => deckProgress(s, d.id).bestQuiz).filter((x): x is number => x !== undefined);
  const avg = quizzes.length ? Math.round(quizzes.reduce((a, b) => a + b, 0) / quizzes.length) : 0;

  return (
    <div className="screen with-tabs">
      <header className="tab-head"><h1>Hồ sơ</h1></header>

      <section className="player-card">
        <div className="player">
          <RankAvatar level={lv} />
          <div className="player-main">
            <div className="player-title">{rankFor(lv).name}<span className="muted"> · tổng {s.xp} XP</span></div>
            <XpBar />
          </div>
        </div>
      </section>

      <div className="stat-grid">
        <div><b>{known}</b><span>từ đã nhớ</span></div>
        <div><b>{studied}</b><span>bộ đã học</span></div>
        <div><b>{quizzes.length}</b><span>quiz đã làm</span></div>
        <div><b>{quizzes.length ? `${avg}%` : '—'}</b><span>điểm quiz TB</span></div>
      </div>

      <StreakGrid />

      <h2 className="section-title">Lộ trình cấp</h2>
      <section className="player-card open"><RankPath xp={s.xp} /></section>

      <h2 className="section-title">Cài đặt</h2>
      <section className="settings-card">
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
      </section>
    </div>
  );
}
