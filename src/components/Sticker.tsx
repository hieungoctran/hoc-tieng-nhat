import { STICKER_ART } from './StickerArt';

// A sticker with its white die-cut edge; `hidden` shows only the dark shape of one not found yet.
export function Sticker({ id, hidden }: { id: string; hidden?: boolean }) {
  return (
    <svg className="sticker" viewBox="-50 -50 100 100" aria-hidden="true">
      {hidden ? <g className="st-dark">{STICKER_ART[id]}</g> : <><g className="st-edge">{STICKER_ART[id]}</g>{STICKER_ART[id]}</>}
    </svg>
  );
}

export function Pack({ gold }: { gold?: boolean }) {
  const [a, b, c] = gold ? ['#ffce3d', '#e09a00', '#fff3b8'] : ['#ff6b8f', '#d63d68', '#ffd3de'];
  return (
    <svg className="pack" viewBox="-40 -50 80 100" aria-hidden="true">
      <path d="M-32-40L-26-46L-19-40L-13-46L-6-40L0-46L6-40L13-46L19-40L26-46L32-40V40L26 46L19 40L13 46L6 40L0 46L-6 40L-13 46L-19 40L-26 46L-32 40Z" fill={a} />
      <path d="M-32-31H32M-32 31H32" stroke={b} strokeWidth="2" strokeDasharray="4 3" />
      <circle r="21" fill={c} />
      <path d="M0-15L4.400-5.500L14.500-4.400L7 2.700L9 13L0 8L-9 13L-7 2.700L-14.500-4.400L-4.400-5.500Z" fill={b} />
      <path d="M-32-40V40" stroke="#fff" strokeWidth="5" opacity=".3" />
    </svg>
  );
}
