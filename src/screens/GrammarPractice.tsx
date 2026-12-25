import { useState } from 'react';
import { finishQuick, QUICK_COUNT, QuickResult } from '../components/QuickTest';
import { SaveKanji } from '../components/SaveKanji';
import { EXAM_LEVELS, type ExamLevel } from '../data/decks';
import { grammarFor, grammarKey, practiceAudioId, type GrammarPoint, type Practice } from '../data/grammar';
import { blip, speakClip } from '../lib/audio';
import { actions, examPath, go, shuffle } from '../lib/store';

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

// Which question to ask: question number n (0-based) of a grammar point.
interface Item { point: GrammarPoint; n: number }
const itemsOf = (point: GrammarPoint): Item[] => point.practice.map((_, n) => ({ point, n }));

// Practice page of a grammar point, or with `quick` a Quick test over every point of a JLPT level: one question at a time, each answer followed by what the sentence means.
type Props = { point: GrammarPoint; quick?: undefined } | { quick: ExamLevel; point?: undefined };
export default function GrammarPractice({ point: only, quick }: Props) {
  const level = only ? only.level : quick;
  const info = EXAM_LEVELS.find((l) => l.id === level)!;
  const list = grammarFor(level);
  const nextPoint = only && list[list.indexOf(only) + 1];
  const build = () => (only ? itemsOf(only) : shuffle(list.flatMap(itemsOf)).slice(0, QUICK_COUNT));
  const [items, setItems] = useState(build);
  const total = items.length;
  const question = (it: Item) => it.point.practice[it.n];

  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const [orderOk, setOrderOk] = useState<boolean | null>(null);
  const [bank, setBank] = useState(() => bankFor(question(items[0])));
  const [order, setOrder] = useState(() => optionOrder(question(items[0])));
  const [score, setScore] = useState(0);
  const [xp, setXp] = useState(0);
  const [lastXp, setLastXp] = useState(0);
  const [done, setDone] = useState(false);

  const { point, n: qn } = items[i];
  const q = question(items[i]);
  const answered = q.type === 'order' ? orderOk !== null : picked !== null;
  const correct = q.type === 'order' ? orderOk === true : picked === q.answer;
  const back = () => go(only ? `/grammar/${only.id}` : examPath(level, 'grammar'));

  const say = () => speakClip(practiceAudioId(point.id, qn), solution(q).jp.split('≈')[0]);
  function settle(ok: boolean) {
    blip(ok ? 'good' : 'bad');
    if (ok) window.setTimeout(say, 450);   // read the right answer aloud once, after the chime
    actions.logActivity();
    if (!ok) { setLastXp(0); return; }
    setScore((n) => n + 1);
    actions.quest('grammar');
    if (!only) return;   // a Quick test pays at the end
    const gained = actions.claim('quiz', `${grammarKey(point.id)}#${qn}`);
    setXp((n) => n + gained); setLastXp(gained);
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
      if (only) {
        actions.saveQuiz(grammarKey(only.id), Math.round((score / total) * 100));
        actions.finishStudy(grammarKey(only.id));
      } else setXp(finishQuick(level, 'grammar', score));
      setDone(true);
      window.scrollTo(0, 0);
      return;
    }
    setI(i + 1); setPicked(null); setBuilt([]); setOrderOk(null); setBank(bankFor(question(items[i + 1]))); setOrder(optionOrder(question(items[i + 1])));
    window.scrollTo(0, 0);
  }
  function restart() {
    const fresh = build();
    setItems(fresh); setI(0); setPicked(null); setBuilt([]); setOrderOk(null); setScore(0); setXp(0); setDone(false);
    setBank(bankFor(question(fresh[0]))); setOrder(optionOrder(question(fresh[0])));
  }

  if (done && !only) {
    return (
      <div className="screen quiz center-screen" style={{ ['--c' as string]: info.color }}>
        <QuickResult level={level} mode="grammar" score={score} xp={xp} onRestart={restart} />
      </div>
    );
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

      <div className="q-label">{only && <><span className="jp">{point.title}</span> · </>}{LABEL[q.type]}</div>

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
          <SaveKanji text={sol.jp} />
          <button className="btn big next" onClick={next}>{i + 1 >= total ? 'Xem kết quả' : 'Câu tiếp →'}</button>
        </div>
      )}
    </div>
  );
}
