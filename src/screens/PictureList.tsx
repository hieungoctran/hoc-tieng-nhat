import { PICTURE_ART } from '../components/pictureArt';
import { PIC_W, PICTURES, pictureKey, type Picture } from '../data/pictures';
import { deckProgress, go, useStore } from '../lib/store';

// Top part of the drawing, as a preview.
function Thumb({ pic }: { pic: Picture }) {
  const { Backdrop, art } = PICTURE_ART[pic.id];
  return (
    <svg className="pic-thumb" viewBox={`0 0 ${PIC_W} 270`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Backdrop />
      {pic.objects.map((o) => <g key={o.id} transform={`translate(${o.x} ${o.y})`}>{art[o.id]}</g>)}
    </svg>
  );
}

// All pictures with the stars earned in each.
export default function PictureList() {
  const s = useStore();
  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" onClick={() => go('/')} aria-label="Quay lại">←</button>
        <span className="topbar-title">🏞️ Gọi tên trong tranh</span>
        <span className="icon-btn placeholder" />
      </header>
      <p className="talk-intro">Chọn một bức tranh, rồi kéo tên tiếng Nhật vào đúng vật trong tranh.</p>
      <div className="pic-list">
        {PICTURES.map((p) => {
          const stars = deckProgress(s, pictureKey(p.id)).bestQuiz ?? 0;
          return (
            <button key={p.id} className="pic-card" onClick={() => go(`/picture/${p.id}`)}>
              <Thumb pic={p} />
              <span className="pic-card-foot">
                <span className="talk-card-main"><b>{p.emoji} {p.title}</b><small>{p.vi} · {p.objects.length} từ</small></span>
                <span className="talk-card-stars">{[1, 2, 3].map((n) => <i key={n} className={n <= stars ? 'on' : ''}>★</i>)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Home card.
export function PictureEntry() {
  const s = useStore();
  const done = PICTURES.filter((p) => deckProgress(s, pictureKey(p.id)).bestQuiz).length;
  return (
    <button className="talk-entry pic-entry" onClick={() => go('/picture')}>
      <span className="talk-entry-emoji">🏞️</span>
      <span className="talk-entry-main">
        <b>Gọi tên trong tranh</b>
        <small>Kéo tên tiếng Nhật vào đúng vật: rừng, căn phòng, khu phố</small>
      </span>
      <span className="talk-entry-count">{done}/{PICTURES.length}</span>
    </button>
  );
}
