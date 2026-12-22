import { useEffect, useRef, useState } from 'react';
import { blip } from '../lib/audio';
import { BOX, grade, lengthOf, pathPoints, type Pt, type Verdict } from '../lib/strokes';

const HINTS: Record<Exclude<Verdict, 'ok'>, string> = {
  order: 'Sai thứ tự nét',
  reverse: 'Đúng nét, nhưng ngược chiều',
  shape: 'Nét chưa khớp, thử lại nhé',
};

// Where to print each stroke's number: at its start, or a little further along when an earlier number is already there.
function numberSpots(strokes: string[]): Pt[] {
  const spots: Pt[] = [];
  for (const d of strokes) {
    const pts = pathPoints(d);
    const free = [0, 3, 5, 7, 9, 11].find((j) => spots.every((s) => Math.hypot(s[0] - pts[j][0], s[1] - pts[j][1]) > 8));
    spots.push(pts[free ?? 11]);
  }
  return spots;
}

// Square writing area. mode "trace": the whole kanji is shown with every stroke numbered, and the next stroke is marked with its start and direction.
// mode "memory": empty square; writing out of order, or missing the same stroke 3 times, fails the kanji and shows that stroke.
export function WritingPad({ strokes, mode, onDone }: { strokes: string[]; mode: 'trace' | 'memory'; onDone: (clean: boolean) => void }) {
  const [next, setNext] = useState(0);
  const [line, setLine] = useState<Pt[]>([]);
  const [misses, setMisses] = useState(0);
  const [failed, setFailed] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [note, setNote] = useState<{ text: string; bad: boolean; id: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pen = useRef<{ id: number; pts: Pt[] } | null>(null);
  const done = next >= strokes.length;
  const guide = mode === 'trace' || reveal;

  const at = (e: { clientX: number; clientY: number }): Pt => {
    const r = svg.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * BOX, ((e.clientY - r.top) / r.height) * BOX];
  };

  const down = (e: React.PointerEvent) => {
    if (done || pen.current) return;
    e.preventDefault();
    svg.current!.setPointerCapture(e.pointerId);
    pen.current = { id: e.pointerId, pts: [at(e)] };
    setLine(pen.current.pts);
  };
  const move = (e: React.PointerEvent) => {
    if (pen.current?.id !== e.pointerId) return;
    pen.current.pts = [...pen.current.pts, at(e)];
    setLine(pen.current.pts);
  };
  const cancel = () => { pen.current = null; setLine([]); };
  const up = (e: React.PointerEvent) => {
    if (pen.current?.id !== e.pointerId) return;
    const pts = pen.current.pts;
    cancel();
    if (lengthOf(pts) < 3) return;   // an accidental tap
    const v = grade(pts, strokes, next, mode === 'memory');
    if (v === 'ok') {
      navigator.vibrate?.(12);
      setNote(null); setMisses(0); setReveal(false); setNext(next + 1);
      if (next + 1 === strokes.length) { blip(failed ? 'bad' : 'good'); onDone(!failed); }
      return;
    }
    const m = misses + 1;
    const fail = mode === 'memory' && (v === 'order' || m >= 3);
    setMisses(m);
    if (fail) { setFailed(true); setReveal(true); blip('bad'); } else navigator.vibrate?.(60);
    setNote({ text: HINTS[v] + (fail ? '. Viết theo nét gợi ý để xong chữ' : ''), bad: true, id: Date.now() });
  };

  const spots = numberSpots(strokes);
  const start = !done && guide ? pathPoints(strokes[next]) : null;
  return (
    <div className="kj-pad-wrap">
      <svg ref={svg} viewBox={`0 0 ${BOX} ${BOX}`} className={`kj-pad ${done ? (failed ? 'bad' : 'good') : ''}`} role="img" aria-label="Ô viết chữ"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}>
        <path className="kj-cross" d={`M${BOX / 2} 0V${BOX}M0 ${BOX / 2}H${BOX}`} />
        {mode === 'trace' && strokes.map((d, i) => <path key={i} className="kj-ghost" d={d} />)}
        {strokes.slice(0, next).map((d, i) => <path key={i} className="kj-ink" d={d} />)}
        {mode === 'trace' && strokes.map((_, i) => {
          if (i <= next) return null;
          const [x, y] = spots[i];
          return <text key={i} className="kj-num later" x={x - 3} y={y - 1}>{i + 1}</text>;
        })}
        {start && (
          <g key={`g${next}`}>
            <path className="kj-next" d={strokes[next]} />
            <path className="kj-run" d={strokes[next]} pathLength={1} />
            <circle className="kj-start" cx={start[0][0]} cy={start[0][1]} r={4.6} />
            <text className="kj-start-n" x={start[0][0]} y={start[0][1] + 2.1}>{next + 1}</text>
          </g>
        )}
        {line.length > 1 && <polyline className="kj-line" points={line.map((p) => p.join(',')).join(' ')} />}
      </svg>
      <div className="kj-pad-foot">
        {note ? <span key={note.id} className="kj-note bad">{note.text}</span>
          : <span className="kj-note">{done ? (failed ? 'Chữ này cần ôn thêm' : 'Đủ nét, đúng thứ tự 🎉') : mode === 'trace' ? 'Bắt đầu từ chấm đỏ, viết theo nét chạy' : 'Viết từng nét theo đúng thứ tự'}</span>}
        {(mode === 'trace' || done) && <span className="kj-count">Nét {Math.min(next, strokes.length)}/{strokes.length}</span>}
      </div>
    </div>
  );
}

// Shows how a kanji is written, one stroke after another. Tap to play it again.
export function StrokePlayer({ strokes }: { strokes: string[] }) {
  const [run, setRun] = useState(0);
  const [shown, setShown] = useState(1);
  useEffect(() => {
    if (shown > strokes.length) return;
    const t = window.setTimeout(() => setShown((n) => n + 1), 620);
    return () => window.clearTimeout(t);
  }, [shown, run, strokes.length]);
  const spots = numberSpots(strokes);
  const replay = () => { setShown(1); setRun((r) => r + 1); };
  return (
    <button className="kj-player" onClick={replay} aria-label="Xem lại thứ tự nét">
      <svg viewBox={`0 0 ${BOX} ${BOX}`} className="kj-pad still">
        <path className="kj-cross" d={`M${BOX / 2} 0V${BOX}M0 ${BOX / 2}H${BOX}`} />
        {strokes.map((d, i) => <path key={i} className="kj-ghost" d={d} />)}
        {strokes.slice(0, shown).map((d, i) => <path key={`${run}-${i}`} className="kj-ink draw" d={d} pathLength={1} />)}
        {strokes.slice(0, shown).map((_, i) => { const [x, y] = spots[i]; return <text key={i} className="kj-num" x={x - 4} y={y - 1}>{i + 1}</text>; })}
      </svg>
      <span className="kj-replay">↻ Xem lại · {strokes.length} nét</span>
    </button>
  );
}
