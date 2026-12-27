import { useEffect, useState } from 'react';
import { HINT_MAX, HINT_REFILL, hintInfo, useStore } from '../lib/store';

// Hints left, ticking every second while the purse refills.
function useHints() {
  const s = useStore();
  const [, tick] = useState(0);
  const { left, nextIn } = hintInfo(s);
  const full = left === HINT_MAX;
  useEffect(() => {
    if (full) return;
    const timer = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(timer);
  }, [full]);
  const secs = Math.ceil(nextIn / 1000);
  return { left, full, clock: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` };
}

export function HintButton({ usable, onHint }: { usable: boolean; onHint: () => void }) {
  const { left, clock } = useHints();
  return (
    <button type="button" className="reflex-hint-btn" disabled={!usable || !left} onPointerDown={(e) => e.preventDefault()} onClick={onHint}>
      💡 {left ? <>Gợi ý nửa đáp án <b>{left}/{HINT_MAX}</b></> : <>Hết gợi ý · có lại sau <b>{clock}</b></>}
    </button>
  );
}

export function HintPurse() {
  const { left, full, clock } = useHints();
  return (
    <div className="reflex-purse">
      <span className="reflex-bulbs" role="img" aria-label={`Còn ${left} trên ${HINT_MAX} gợi ý`}>{Array.from({ length: HINT_MAX }, (_, k) => <i key={k} className={k < left ? 'on' : ''}>💡</i>)}</span>
      <small>{full ? 'Gợi ý đã đầy' : `Thêm 1 gợi ý sau ${clock}`}</small>
      <p>Mỗi gợi ý cho xem nửa đầu đáp án. Dùng rồi thì cứ {HINT_REFILL / 60000} phút hồi lại 1.</p>
    </div>
  );
}
