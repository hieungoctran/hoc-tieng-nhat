import { useState } from 'react';
import { EXAM_LEVELS } from '../data/decks';
import { grammarFor, grammarKey, practiceAudioId, type GrammarPoint, type Practice } from '../data/grammar';
import { blip, speakClip } from '../lib/audio';
import { actions, go, shuffle } from '../lib/store';

const LABEL: Record<Practice['type'], string> = {
  choice: 'Chọn đáp án đúng',
  translate: 'Chọn câu tiếng Nhật đúng nghĩa',
  order: 'Sắp xếp thành câu đúng',
};

// The correct sentence of a question, with its romaji and meaning, shown after each answer.
function solution(q: Practice) {
  if (q.type === 'choice') return { jp: q.jp, romaji: q.romaji, meaning: q.meaning };
  if (q.type === 'translate') return { jp: q.options[q.answer], romaji: q.romaji, meaning: q.vi };
  return { jp: q.pieces.join(''), romaji: q.romaji, meaning: q.vi };
}

// Shuffled pieces for an ordering question (never left in the right order when there are 2+ pieces).
function bankFor(q: Practice) {
  if (q.type !== 'order') return [];
  let b = shuffle(q.pieces);
  for (let n = 0; n < 5 && b.join('') === q.pieces.join('') && q.pieces.length > 1; n++) b = shuffle(q.pieces);
  return b;
}

// Display order of a question's options, shuffled so the right answer is not always in the same place.
function optionOrder(q: Practice) {
  return q.type === 'order' ? [] : shuffle(q.options.map((_, n) => n));
}

// Practice page of a grammar point: one question at a time, each answer followed by what the sentence means.
export default function GrammarPractice({ point }: { point: GrammarPoint }) {
  const info = EXAM_LEVELS.find((l) => l.id === point.level)!;
  const list = grammarFor(point.level);
  const nextPoint = list[list.indexOf(point) + 1];
  const total = point.practice.length;

  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const [orderOk, setOrderOk] = useState<boolean | null>(null);
  const [bank, setBank] = useState(() => bankFor(point.practice[0]));
  const [order, setOrder] = useState(() => optionOrder(point.practice[0]));
  const [score, setScore] = useState(0);
  const [xp, setXp] = useState(0);
  const [lastXp, setLastXp] = useState(0);
  const [done, setDone] = useState(false);

  const q = point.practice[i];
  const answered = q.type === 'order' ? orderOk !== null : picked !== null;
  const correct = q.type === 'order' ? orderOk === true : picked === q.answer;
  const back = () => go(`/grammar/${point.id}`);

  const say = () => speakClip(practiceAudioId(point.id, i), solution(q).jp.split('≈')[0]);
  function settle(ok: boolean) {
    blip(ok ? 'good' : 'bad');
    if (ok) window.setTimeout(say, 450);   // read the right answer aloud once, after the chime
    actions.logActivity();
    if (!ok) { setLastXp(0); return; }
    const gained = actions.claim('quiz', `${grammarKey(point.id)}#${i}`);
    setScore((n) => n + 1); setXp((n) => n + gained); setLastXp(gained);
  }
  function pick(n: number) {
    if (answered || q.type === 'order') return;
    setPicked(n);
    settle(n === q.answer);
  }
  function checkOrder() {
    if (q.type !== 'order') return;
    const ok = built.map((b) => bank[b]).join('') === q.pieces.join('');
    setOrderOk(ok);
    settle(ok);
  }
  function next() {
    if (i + 1 >= total) {
      actions.saveQuiz(grammarKey(point.id), Math.round((score / total) * 100));
      actions.finishStudy(grammarKey(point.id));
      setDone(true);
      window.scrollTo(0, 0);
      return;
    }
    setI(i + 1); setPicked(null); setBuilt([]); setOrderOk(null); setBank(bankFor(point.practice[i + 1])); setOrder(optionOrder(point.practice[i + 1]));
    window.scrollTo(0, 0);
  }
  function restart() {
    setI(0); setPicked(null); setBuilt([]); setOrderOk(null); setScore(0); setXp(0); setDone(false);
    setBank(bankFor(point.practice[0])); setOrder(optionOrder(point.practice[0]));
  }

  if (done) {
    return (
      <div className="screen quiz center-screen" style={{ ['--c' as string]: info.color }}>
        <div className="done-burst">{score === total ? '🎉' : score >= total / 2 ? '👍' : '💪'}</div>
        <h1>{score}/{total} câu đúng</h1>
        <p className="muted jp">{point.title} · {point.vi}</p>
        <p>{xp > 0 ? <b className="xp-pill">+{xp} XP</b> : <span className="muted">Không có XP mới (câu đúng đã được thưởng trước đó)</span>}</p>
        <div className="stack">
          {nextPoint && <button className="btn primary big" onClick={() => go(`/grammar/${nextPoint.id}`)}>Bài tiếp: <span className="jp">{nextPoint.title}</span> →</button>}
          <button className="btn ghost" onClick={restart}>↻ Luyện lại</button>
          <button className="btn ghost" onClick={back}>Về bài ngữ pháp</button>
        </div>
      </div>
    );
  }

  const sol = solution(q);
  return (
    <div className="screen quiz gpractice" style={{ ['--c' as string]: info.color }}>
      <header className="topbar">
        <button className="icon-btn" aria-label="Thoát luyện tập" onClick={back}>✕</button>
        <span className="bar grow"><i style={{ width: `${(i / total) * 100}%` }} /></span>
        <span className="count">{i + 1}/{total}</span>
      </header>

      <div className="q-label"><span className="jp">{point.title}</span> · {LABEL[q.type]}</div>

      <div className="prompt gp-prompt">
        {q.type === 'choice' && <div className="gp-q jp">{q.q}</div>}
        {q.type !== 'choice' && <div className="prompt-vi">“{q.vi}”</div>}
      </div>

      {q.type === 'order' ? (
        <div className="gp-order">
          <div className={`order-line ${orderOk === null ? '' : orderOk ? 'right' : 'wrong'}`}>
            {built.length === 0 && <span className="muted">Chạm các mảnh bên dưới theo thứ tự…</span>}
            {built.map((b) => (
              <button key={b} className="piece jp" disabled={answered} onClick={() => setBuilt(built.filter((x) => x !== b))}>{bank[b]}</button>
            ))}
          </div>
          <div className="order-bank">
            {bank.map((t, b) => (
              <button key={b} className="piece jp" disabled={answered || built.includes(b)} onClick={() => setBuilt([...built, b])}>{t}</button>
            ))}
          </div>
          {!answered && <button className="btn primary big" disabled={built.length !== bank.length} onClick={checkOrder}>Kiểm tra</button>}
        </div>
      ) : (
        <div className={`g-options ${q.type === 'translate' || q.options.some((o) => o.length > 8) ? 'stack' : ''}`}>
          {order.map((n) => (
            <button key={n} className={`opt jp ${answered ? (n === q.answer ? 'right' : n === picked ? 'wrong' : 'dim') : ''}`} onClick={() => pick(n)}>{q.options[n]}</button>
          ))}
        </div>
      )}

      {answered && (
        <div className={`feedback ${correct ? 'ok' : 'no'}`}>
          <div className="fb-head">
            {correct ? '🎉 Chính xác!' : '😅 Chưa đúng'}
            {correct && lastXp > 0 && <span className="fb-xp">+{lastXp} XP</span>}
          </div>
          <div className="gp-solution">
            <button className="gp-sol-jp tap-speak jp" onClick={say} aria-label="Nghe câu đáp án">
              <span>{sol.jp}</span><span className="mini-speak">🔊</span>
            </button>
            <div className="gp-sol-romaji">{sol.romaji}</div>
            <div className="gp-sol-vi"><b>Nghĩa:</b> {sol.meaning}</div>
            {q.explain && <div className="gp-sol-why">💡 {q.explain}</div>}
          </div>
          <button className="btn big next" onClick={next}>{i + 1 >= total ? 'Xem kết quả' : 'Câu tiếp →'}</button>
        </div>
      )}
    </div>
  );
}
