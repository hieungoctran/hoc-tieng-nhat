import { useEffect, useState } from 'react';
import { fanfare } from '../lib/audio';
import { levelInfo, onXp, useStore, type XpEvent } from '../lib/store';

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
