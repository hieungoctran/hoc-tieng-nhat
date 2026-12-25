import { useState } from 'react';
import N5 from '../data/n5Tips.json';
import { TIPS } from '../data/tips';

const OPEN_KEY = 'nihongo-tip-open';

// How a word is used, and a trick to remember it. Topic words only have the trick.
export function tipFor(id: string): { note?: string; trick: string } | undefined {
  const n5 = (N5 as unknown as Record<string, [string, string]>)[id];
  if (n5) return { note: n5[0], trick: n5[1] };
  return TIPS[id] ? { trick: TIPS[id] } : undefined;
}

export function TipText({ id }: { id: string }) {
  const tip = tipFor(id);
  if (!tip) return null;
  return (
    <div className="tip">
      {tip.note && <><b>📖 Giải thích</b><p>{tip.note}</p></>}
      <b>💡 Mẹo nhớ</b><p>{tip.trick}</p>
    </div>
  );
}

// Button under an answer that shows the text above. It stays open for the next answers until closed again.
// brief: an answer that moves on by itself; it starts closed, and opening it calls onOpen so the screen can wait.
export default function WordTip({ id, brief, onOpen }: { id: string; brief?: boolean; onOpen?: () => void }) {
  const [open, setOpen] = useState(() => !brief && localStorage.getItem(OPEN_KEY) === '1');
  const tip = tipFor(id);
  if (!tip) return null;
  const toggle = () => {
    localStorage.setItem(OPEN_KEY, open ? '0' : '1');
    setOpen(!open);
    if (!open) onOpen?.();
  };
  return (
    <div className="word-tip">
      <button type="button" aria-expanded={open} onPointerDown={(e) => e.preventDefault()} onClick={toggle}>
        💡 {tip.note ? 'Giải thích & mẹo nhớ' : 'Mẹo nhớ'}<span className="word-tip-arrow">▾</span>
      </button>
      {open && <TipText id={id} />}
    </div>
  );
}
