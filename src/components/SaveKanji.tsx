import { kanjiIn } from '../data/kanji';
import { actions, useStore } from '../lib/store';

export function Bookmark({ on }: { on: boolean }) {
  return <svg className={`bm ${on ? 'on' : ''}`} viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.500h12v17l-6-4.500-6 4.500z" /></svg>;
}

// Under an answer: every kanji in it with a bookmark, to practise writing later (Kanji > Kanji đã lưu).
// A tap does not take the focus, so the phone keyboard stays open.
export function SaveKanji({ text, label = 'Lưu kanji để luyện viết', onTap }: { text: string; label?: string; onTap?: () => void }) {
  const s = useStore();
  const list = kanjiIn(text);
  if (!list.length) return null;
  return (
    <div className="save-kanji">
      <small>{label}</small>
      <div>
        {list.map((k) => {
          const on = !!s.saved[k.c]?.on;
          return (
            <button key={k.c} className={on ? 'on' : ''} aria-pressed={on} aria-label={`${on ? 'Bỏ lưu' : 'Lưu'} chữ ${k.c}, ${k.vi}`} 
              onPointerDown={(e) => e.preventDefault()} onClick={() => { actions.saveKanji(k.c, !on); onTap?.(); }}>
              <span className="jp">{k.c}</span><Bookmark on={on} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
