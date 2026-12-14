import { useEffect, useState } from 'react';
import { fanfare } from '../lib/audio';
import { dayKey, levelInfo, onXp, streakInfo, useStore, type XpEvent } from '../lib/store';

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
            <div className="lu-emoji">🏆</div>
            <div className="lu-title">LEVEL UP!</div>
            <div className="lu-level">Lv {levelUp}</div>
            <p className="muted">Bạn đã lên cấp {levelUp}. Tiếp tục học để lên cấp tiếp nhé! レベルアップ！</p>
            <button className="btn primary big" onClick={() => setLevelUp(null)}>Tuyệt vời!</button>
          </div>
        </div>
      )}
    </>
  );
}

const WEEKS = 15;
const level = (n: number) => (n === 0 ? 0 : n < 10 ? 1 : n < 25 ? 2 : n < 50 ? 3 : 4);

// GitHub-style grid of the last WEEKS weeks: one column per week (Mon..Sun), darker = more practice that day.
export function StreakGrid() {
  const { activity } = useStore();
  const { current, best, today } = streakInfo(activity);
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const start = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - (WEEKS - 1) * 7);
  const todayKey = dayKey(now);

  const columns = Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d)));

  return (
    <section className="streak">
      <div className="streak-head">
        <span className={`flame ${current ? 'lit' : ''}`}>🔥</span>
        <div>
          <b>{current} ngày liên tiếp</b>
          <small>{today ? `Hôm nay đã học ${today} lượt` : current ? 'Học hôm nay để giữ chuỗi nhé!' : 'Học hôm nay để bắt đầu chuỗi'}</small>
        </div>
        <span className="streak-best">Kỷ lục<br /><b>{best}</b></span>
      </div>
      <div className="grid-wrap">
        <div className="grid-days"><span>T2</span><span /><span>T4</span><span /><span>T6</span><span /><span>CN</span></div>
        <div className="grid-cols">
          {columns.map((days, w) => {
            const first = days[0];
            const label = w === 0 || first.getDate() <= 7 ? `Th${first.getMonth() + 1}` : '';
            return (
              <div key={w} className="grid-col">
                <span className="grid-month">{label}</span>
                {days.map((d) => {
                  const k = dayKey(d);
                  const future = d > now && k !== todayKey;
                  const n = activity[k] ?? 0;
                  return (
                    <i key={k} title={`${d.getDate()}/${d.getMonth() + 1}: ${n} lượt`}
                      className={`cell l${level(n)} ${future ? 'future' : ''} ${k === todayKey ? 'today' : ''}`} />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div className="grid-legend">Ít <i className="cell l0" /><i className="cell l1" /><i className="cell l2" /><i className="cell l3" /><i className="cell l4" /> Nhiều</div>
    </section>
  );
}
