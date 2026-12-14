import { RankAvatar, rankFor, RankPath, StreakGrid, XpBar } from '../components/Gamify';
import { DECKS, EXAM_DECKS } from '../data/decks';
import { signIn, signOut, useCloud } from '../lib/cloud';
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

      <CloudCard />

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

// Google sign-in card: keeps progress in the cloud so it follows the user to other devices.
function CloudCard() {
  const c = useCloud();
  if (c.status === 'off') return null;
  const time = c.syncedAt ? new Date(c.syncedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
  if (!c.user) {
    return (
      <section className="cloud-card">
        <div className="cloud-text">
          <b>☁️ Lưu tiến độ lên mạng</b>
          <span className="muted">Đăng nhập để giữ tiến độ khi đổi máy và học trên nhiều thiết bị.</span>
          {c.status === 'error' && <span className="cloud-err">Đăng nhập không thành công: {c.error}</span>}
        </div>
        <button className="btn google" disabled={c.status === 'loading'} onClick={signIn}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          {c.status === 'loading' ? 'Đang mở…' : 'Đăng nhập bằng Google'}
        </button>
      </section>
    );
  }
  return (
    <section className="cloud-card signed">
      {c.user.photo ? <img className="cloud-avatar" src={c.user.photo} alt="" referrerPolicy="no-referrer" /> : <span className="cloud-avatar">👤</span>}
      <div className="cloud-text">
        <b>{c.user.name || c.user.email}</b>
        <span className="muted">{c.user.email}</span>
        <span className={c.status === 'error' ? 'cloud-err' : 'cloud-ok'}>
          {c.status === 'error' ? `⚠️ Chưa đồng bộ được: ${c.error}` : c.status === 'synced' ? `☁️ Đã lưu lên mạng ${time}` : '⏳ Đang đồng bộ…'}
        </span>
      </div>
      <button className="btn ghost small" onClick={() => { if (confirm('Đăng xuất? Tiến độ vẫn giữ trên máy này.')) signOut(); }}>Đăng xuất</button>
    </section>
  );
}
