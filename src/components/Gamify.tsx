import { useEffect, useState } from 'react';
import { fanfare } from '../lib/audio';
import { dayKey, levelInfo, onXp, streakInfo, useStore, xpForLevel, type XpEvent } from '../lib/store';

// Martial-arts power-up ranks: a small fighter whose aura changes colour as they level up.
// The last rank repeats past its level.
export interface Rank { name: string; avatar: string; aura: string; flash?: boolean }
export const RANKS: Rank[] = [
  { name: 'Nhóc võ sĩ', avatar: '🧒', aura: 'transparent' },
  { name: 'Võ sinh', avatar: '🥋', aura: '#e9e4da' },
  { name: 'Võ sĩ trẻ', avatar: '👊', aura: '#8fd3ff' },
  { name: 'Chiến binh', avatar: '💪', aura: '#ffa94d' },
  { name: 'Chiến binh Vàng', avatar: '⚡', aura: '#ffd43b', flash: true },
  { name: 'Chiến binh Vàng II', avatar: '🌩️', aura: '#fcc419', flash: true },
  { name: 'Chiến binh Rồng', avatar: '🐉', aura: '#ff6b6b', flash: true },
  { name: 'Thần lực Lam', avatar: '💠', aura: '#4dabf7', flash: true },
  { name: 'Bản năng Bạc', avatar: '🌌', aura: '#dee2e6', flash: true },
  { name: 'Huyền thoại', avatar: '👑', aura: '#e599f7', flash: true },
];
export const rankFor = (level: number) => RANKS[Math.min(level, RANKS.length) - 1];

export function RankAvatar({ level, size = 52 }: { level: number; size?: number }) {
  const r = rankFor(level);
  return (
    <span className={`rank-avatar ${r.flash ? 'flash' : ''}`} style={{ ['--aura' as string]: r.aura, width: size, height: size, fontSize: size * 0.54 }}>
      {r.avatar}
    </span>
  );
}

// Level badge + XP bar for the player's current total.
export function XpBar({ compact = false }: { compact?: boolean }) {
  const { xp } = useStore();
  const { level, into, need } = levelInfo(xp);
  return (
    <div className={`xpbar ${compact ? 'compact' : ''}`}>
      <span className="lv-badge" key={level}>Lv {level}</span>
      <span className="xp-track"><i style={{ width: `${(into / need) * 100}%` }} /></span>
      <span className="xp-num">{into}/{need} XP</span>
    </div>
  );
}

// App-wide layer: floating "+N XP" toasts and the level-up popup.
export function XpLayer() {
  const [toasts, setToasts] = useState<XpEvent[]>([]);
  const [levelUp, setLevelUp] = useState<number | null>(null);

  useEffect(() => onXp((e) => {
    setToasts((t) => [...t, e]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== e.id)), 1600);
    const before = levelInfo(e.from).level, after = levelInfo(e.to).level;
    if (after > before) setTimeout(() => { setLevelUp(after); fanfare(); }, 700);
  }), []);

  return (
    <>
      <div className="xp-toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className="xp-toast">+{t.amount} XP</div>)}
      </div>
      {levelUp !== null && (
        <div className="sheet-backdrop center" onClick={() => setLevelUp(null)}>
          <div className="levelup" onClick={(e) => e.stopPropagation()}>
            <div className="lu-rays" />
            <div className="lu-emoji"><RankAvatar level={levelUp} size={104} /></div>
            <div className="lu-title">LEVEL UP!</div>
            <div className="lu-level">Lv {levelUp}</div>
            <div className="lu-rank">{rankFor(levelUp).name}</div>
            <p className="muted">Sức mạnh của bạn đã tăng lên! Tiếp tục luyện tập để đạt cảnh giới tiếp theo. レベルアップ！</p>
            <button className="btn primary big" onClick={() => setLevelUp(null)}>Tuyệt vời!</button>
          </div>
        </div>
      )}
    </>
  );
}

const WEEKS = 10;
const level = (n: number) => (n === 0 ? 0 : n < 10 ? 1 : n < 25 ? 2 : n < 50 ? 3 : 4);

// Compact GitHub-style grid of the last WEEKS weeks: one column per week (Mon..Sun), darker = more practice.
export function StreakGrid() {
  const { activity } = useStore();
  const { current, best, today, frozen, atRisk } = streakInfo(activity);
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const start = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - (WEEKS - 1) * 7);
  const todayKey = dayKey(now);
  const days = Array.from({ length: WEEKS * 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));

  return (
    <section className="streak">
      <span className={`flame ${current ? 'lit' : ''}`}>🔥</span>
      <div className="streak-text">
        <b>{current} ngày</b>
        <small>{today ? `Hôm nay ${today} lượt` : atRisk ? '🧊 Đã bù hôm qua' : current ? 'Học để giữ chuỗi' : 'Bắt đầu chuỗi'} · Kỷ lục {best}</small>
      </div>
      <div className="streak-grid">
        {days.map((d) => {
          const k = dayKey(d);
          const n = activity[k] ?? 0;
          const future = d > now && k !== todayKey;
          return <i key={k} title={`${d.getDate()}/${d.getMonth() + 1}: ${frozen.has(k) ? 'được bù' : `${n} lượt`}`}
            className={`cell l${level(n)} ${frozen.has(k) ? 'frozen' : ''} ${future ? 'future' : ''} ${k === todayKey ? 'today' : ''}`} />;
        })}
      </div>
    </section>
  );
}

// Total XP needed to reach a level (level 1 = 0).
const xpToReach = (level: number) => { let t = 0; for (let l = 1; l < level; l++) t += xpForLevel(l); return t; };

// The whole rank ladder: passed ranks ticked, the current one highlighted with its progress, later ones locked.
export function RankPath({ xp }: { xp: number }) {
  const { level, into, need } = levelInfo(xp);
  return (
    <ol className="rank-path">
      {RANKS.map((r, i) => {
        const lv = i + 1;
        const state = lv < level ? 'done' : lv === level ? 'current' : 'locked';
        return (
          <li key={r.name} className={state}>
            <RankAvatar level={lv} size={40} />
            <div className="rp-main">
              <b>{r.name}</b>
              {state === 'current'
                ? <span className="rp-bar"><i style={{ width: `${(into / need) * 100}%` }} /></span>
                : <small>Lv {lv}{i === RANKS.length - 1 ? '+' : ''} · {xpToReach(lv)} XP</small>}
            </div>
            <span className="rp-state">{state === 'done' ? '✓' : state === 'current' ? 'Bạn ở đây' : '🔒'}</span>
          </li>
        );
      })}
    </ol>
  );
}
