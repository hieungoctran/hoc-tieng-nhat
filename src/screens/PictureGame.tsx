import { useEffect, useRef, useState } from 'react';
import { PICTURE_ART } from '../components/pictureArt';
import { objectAt, PIC_H, PIC_W, pictureAudioId, pictureKey, spotY, type PicObject, type Picture } from '../data/pictures';
import { blip, fanfare, speakClip } from '../lib/audio';
import { kanaToRomaji } from '../lib/kanaRomaji';
import { actions, go, shuffle } from '../lib/store';

const TRAY = 6;              // names on offer at a time
const LIFT = 26;             // the dragged name floats this far above the finger, and drops where its tip points
const ROMAJI_KEY = 'nihongo-picture-romaji';
const starsFor = (misses: number) => (misses === 0 ? 3 : misses <= 4 ? 2 : 1);

interface Drag { id: string; pointer: number; x0: number; y0: number; x: number; y: number; moved: boolean }

// Drag each Japanese name onto the thing it names. Tapping a name, then the picture, works too.
export default function PictureGame({ pic }: { pic: Picture }) {
  const [deal, setDeal] = useState(() => shuffle(pic.objects.map((o) => o.id)));
  const [tray, setTray] = useState(() => deal.slice(0, TRAY));
  const [placed, setPlaced] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState<{ ok: boolean; o: PicObject; id: number } | null>(null);
  const [romaji, setRomaji] = useState(() => localStorage.getItem(ROMAJI_KEY) !== '0');
  const [xp, setXp] = useState(0);
  const { Backdrop, art } = PICTURE_ART[pic.id];
  const svg = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const dragFrame = useRef<number | null>(null);

  const byId = (id: string) => pic.objects.find((o) => o.id === id)!;
  const say = (o: PicObject) => speakClip(pictureAudioId(pic.id, o.id), o.kana);
  const total = pic.objects.length;
  const done = placed.length === total;
  const missCount = Object.values(misses).reduce((a, b) => a + b, 0);

  const toPic = (cx: number, cy: number) => {
    const r = svg.current!.getBoundingClientRect();
    return [((cx - r.left) / r.width) * PIC_W, ((cy - r.top) / r.height) * PIC_H] as const;
  };
  const under = (cx: number, cy: number) => {
    const o = objectAt(pic, ...toPic(cx, cy));
    return o && !placed.includes(o.id) ? o : undefined;
  };
  const hover = drag?.moved ? under(drag.x, drag.y - LIFT) : undefined;
  const active = drag?.moved ? drag.id : selected;
  // after two misses the right place lights up
  const hint = active && (misses[active] ?? 0) >= 2 ? active : null;

  function drop(id: string, target: PicObject) {
    const o = byId(id);
    actions.logActivity();
    setSelected(null);
    if (target.id !== id) {
      blip('bad');
      setMisses((m) => ({ ...m, [id]: (m[id] ?? 0) + 1 }));
      setMsg({ ok: false, o, id: Date.now() });
      return;
    }
    blip('good');
    actions.quest('picture');
    window.setTimeout(() => say(o), 250);
    const nowPlaced = [...placed, id];
    setPlaced(nowPlaced);
    setMsg({ ok: true, o, id: Date.now() });
    const next = deal.find((d) => !nowPlaced.includes(d) && !tray.includes(d));
    setTray(tray.flatMap((t) => (t !== id ? [t] : next ? [next] : [])));
    if (nowPlaced.length === total) {
      actions.saveQuiz(pictureKey(pic.id), starsFor(missCount));
      setXp(actions.claim('study', pictureKey(pic.id)));
      window.setTimeout(fanfare, 1300);
    }
  }

  const down = (e: React.PointerEvent<HTMLButtonElement>, id: string) => {
    if (dragRef.current) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    const next = { id, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, moved: false };
    dragRef.current = next;
    setDrag(next);
  };
  const move = (e: React.PointerEvent) => {
    const current = dragRef.current;
    if (current?.pointer !== e.pointerId) return;
    current.x = e.clientX;
    current.y = e.clientY;
    current.moved ||= Math.hypot(e.clientX - current.x0, e.clientY - current.y0) > 7;
    if (dragFrame.current === null) {
      dragFrame.current = requestAnimationFrame(() => {
        dragFrame.current = null;
        if (dragRef.current) setDrag({ ...dragRef.current });
      });
    }
  };
  const up = (e: React.PointerEvent) => {
    const current = dragRef.current;
    if (current?.pointer !== e.pointerId) return;
    current.x = e.clientX;
    current.y = e.clientY;
    current.moved ||= Math.hypot(e.clientX - current.x0, e.clientY - current.y0) > 7;
    dragRef.current = null;
    if (dragFrame.current !== null) cancelAnimationFrame(dragFrame.current);
    dragFrame.current = null;
    setDrag(null);
    if (!current.moved) { setSelected(selected === current.id ? null : current.id); say(byId(current.id)); return; }
    const target = under(current.x, current.y - LIFT);
    if (target) drop(current.id, target);
  };
  const cancel = () => {
    dragRef.current = null;
    if (dragFrame.current !== null) cancelAnimationFrame(dragFrame.current);
    dragFrame.current = null;
    setDrag(null);
  };

  const tapPicture = (e: React.MouseEvent) => {
    const o = objectAt(pic, ...toPic(e.clientX, e.clientY));
    if (!o) return;
    if (placed.includes(o.id)) { say(o); setMsg({ ok: true, o, id: Date.now() }); return; }
    if (selected) drop(selected, o);
  };

  function restart() {
    const d = shuffle(pic.objects.map((o) => o.id));
    setDeal(d); setTray(d.slice(0, TRAY)); setPlaced([]); setMisses({}); setMsg(null); setSelected(null); setXp(0);
  }

  useEffect(() => { localStorage.setItem(ROMAJI_KEY, romaji ? '1' : '0'); }, [romaji]);

  const label = (id: string) => { const o = byId(id); return <><b className={`jp ${o.kana.length > 5 ? 'long' : ''}`}>{o.kana}</b>{romaji && <small>{kanaToRomaji(o.kana)}</small>}</>; };
  const stars = starsFor(missCount);
  return (
    <div className="screen pic">
      <header className="topbar">
        <button className="icon-btn" aria-label="Thoát" onClick={() => go('/picture')}>✕</button>
        <span className="bar grow"><i style={{ width: `${(placed.length / total) * 100}%` }} /></span>
        <span className="count">{placed.length}/{total}</span>
        <button className={`talk-vi ${romaji ? 'on' : ''}`} aria-pressed={romaji} onClick={() => setRomaji(!romaji)}>Romaji</button>
      </header>

      <svg ref={svg} className="pic-art" viewBox={`0 0 ${PIC_W} ${PIC_H}`} role="group" aria-label={`Bức tranh: ${pic.title}`} onClick={tapPicture}>
        <Backdrop />
        {pic.objects.map((o) => (
          <g key={o.id} transform={`translate(${o.x} ${o.y})`}>
            <g className={`pic-obj ${hover?.id === o.id ? 'hover' : ''} ${placed.at(-1) === o.id ? 'pop' : ''}`}>{art[o.id]}</g>
          </g>
        ))}
        {pic.objects.map((o) => {
          if (placed.includes(o.id)) {
            const w = o.kana.length * 10.5 + 10;
            const x = Math.min(PIC_W - w / 2 - 3, Math.max(w / 2 + 3, o.x));
            return <g key={o.id} className="pic-tag" transform={`translate(${x} ${o.y + o.ly})`}><rect x={-w / 2} y={-8} width={w} height={16} rx={8} /><text y={3.8}>{o.kana}</text></g>;
          }
          return (
            <g key={o.id} transform={`translate(${o.x} ${spotY(o)})`} className={`pic-spot ${hover?.id === o.id ? 'hover' : ''} ${hint === o.id ? 'hint' : ''}`}
              role="button" tabIndex={0} aria-label="Vật chưa có tên"
              onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); if (selected) drop(selected, o); } }}>
              {hint === o.id && <circle className="pic-pulse" r={20} />}
              <circle r={7} /><text y={3.2}>?</text>
            </g>
          );
        })}
      </svg>

      {done ? (
        <div className="pic-end">
          <div className="talk-stars">{[1, 2, 3].map((n) => <span key={n} className={n <= stars ? 'on' : ''}>★</span>)}</div>
          <b>Đặt đúng cả {total} tên! {missCount ? `Sai ${missCount} lần` : 'Không sai lần nào 🎉'}</b>
          <small>{xp > 0 ? `+${xp} XP · ` : ''}Chạm vào từng vật trong tranh để nghe lại</small>
          <div className="pic-end-btns">
            <button className="btn ghost" onClick={() => go('/picture')}>Tranh khác</button>
            <button className="btn primary" onClick={restart}>↻ Chơi lại</button>
          </div>
        </div>
      ) : (
        <>
          <div className={`pic-msg ${msg ? (msg.ok ? 'ok' : 'no') : ''}`} key={msg?.id} aria-live="polite">
            {!msg ? (selected ? 'Giờ chạm vào vật đó trong tranh' : 'Kéo tên vào đúng vật trong tranh')
              : msg.ok ? <>✓ <span className="jp">{msg.o.kana}{msg.o.jp !== msg.o.kana && ` (${msg.o.jp})`}</span> · {kanaToRomaji(msg.o.kana)} = <b>{msg.o.vi}</b></>
              : <>✗ Chưa phải <span className="jp">{msg.o.kana}</span>{(misses[msg.o.id] ?? 0) >= 2 ? '. Cầm lại để xem gợi ý' : ', thử chỗ khác nhé'}</>}
          </div>
          <div className="pic-tray">
            {tray.map((id) => (
              <button key={id} className={`pic-chip ${selected === id ? 'sel' : ''} ${drag?.moved && drag.id === id ? 'away' : ''}`}
                onPointerDown={(e) => down(e, id)} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
                onClick={(e) => { if (e.detail === 0) { setSelected(id); say(byId(id)); } }}>
                {label(id)}
              </button>
            ))}
          </div>
        </>
      )}
      {drag?.moved && <div className={`pic-chip ghost ${hover ? 'over' : ''}`} style={{ left: drag.x, top: drag.y - LIFT }}>{label(drag.id)}</div>}
    </div>
  );
}
