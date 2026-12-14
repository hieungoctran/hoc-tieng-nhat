import { useState } from 'react';
import { EXAM_LEVELS } from '../data/decks';
import { exampleAudioId, formulaRomaji, grammarFor, grammarKey, SITUATIONS, type GrammarPoint, type Practice } from '../data/grammar';
import { blip, speakClip } from '../lib/audio';
import { actions, deckProgress, examPath, go, shuffle, useStore, XP } from '../lib/store';

const KIND_LABEL = { n: 'Danh từ', v: 'Động từ', a: 'Tính từ', g: 'Ngữ pháp', x: 'Khác' };

// One grammar point: formula, purpose and notes, breakdown, examples, then a short practice round.
export default function GrammarScreen({ point }: { point: GrammarPoint }) {
  const s = useStore();
  const info = EXAM_LEVELS.find((l) => l.id === point.level)!;
  const p = deckProgress(s, grammarKey(point.id));
  const [practicing, setPracticing] = useState(false);
  const list = grammarFor(point.level);
  const next = list[list.indexOf(point) + 1];

  return (
    <div className="screen grammar" style={{ ['--c' as string]: info.color }}>
      <header className="topbar">
        <button className="icon-btn" aria-label="Quay lại" onClick={() => go(examPath(point.level, 'grammar'))}>←</button>
        <span className="topbar-title">Ngữ pháp {point.level.toUpperCase()}</span>
        <span className="icon-btn placeholder" />
      </header>

      <section className="g-hero">
        <h1 className="jp">{point.title}</h1>
        <p>{point.vi}</p>
        <div className="g-chips">
          {point.situations.map((id) => {
            const st = SITUATIONS.find((x) => x.id === id)!;
            return <span key={id}>{st.emoji} {st.title}</span>;
          })}
          {p.studied && <span className="done">✓ Đã luyện · ⭐ {p.bestQuiz}%</span>}
        </div>
      </section>

      <h2 className="section-title">🧩 Công thức</h2>
      <section className="g-card">
        {point.formulas.map((f, i) => (
          <div key={i} className="formula">
            {f.label && <small>{f.label}</small>}
            <div className="formula-row">
              {f.parts.map(([t, k], j) => (
                <span key={j} className="fp-cell">
                  <span className={`fp ${k}`} title={KIND_LABEL[k]}>{t}</span>
                  {formulaRomaji(t) && <small className="fp-romaji">{formulaRomaji(t)}</small>}
                </span>
              ))}
            </div>
          </div>
        ))}
        <div className="legend">
          {(['n', 'v', 'a', 'g'] as const).filter((k) => point.formulas.some((f) => f.parts.some((x) => x[1] === k)))
            .map((k) => <span key={k}><i className={`fp ${k}`} />{KIND_LABEL[k]}</span>)}
        </div>
      </section>

      <h2 className="section-title">🎯 Dùng khi nào</h2>
      <section className="g-card">
        <p className="g-purpose">{point.purpose}</p>
        <div className="g-notes">
          <b>⚠️ Lưu ý</b>
          <ul>{point.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
        </div>
      </section>

      {point.breakdown && (
        <>
          <h2 className="section-title">🔍 Phân tích câu</h2>
          <section className="g-card breakdown">
            <div className="bd-sentence">
              <div className="jp">{point.breakdown.map(([t]) => t).join('')}</div>
              {point.breakdown.every((b) => b[2]) && (
                <small>{point.breakdown.map((b) => b[2]!).join(' ').replace(/ -/g, '')}</small>
              )}
            </div>
            {point.breakdown.map(([t, ex, ro], i) => (
              <div key={i} className="bd-row">
                <span className="bd-part"><span className="jp">{t}</span>{ro && <small>{ro.replace(/^-/, '')}</small>}</span>
                <span>{ex}</span>
              </div>
            ))}
          </section>
        </>
      )}

      <h2 className="section-title">💬 Ví dụ</h2>
      <ul className="g-examples">
        {point.examples.map((e, i) => (
          <li key={i} onClick={() => speakClip(exampleAudioId(point.id, i), e.jp)}>
            <div>
              <div className="jp ex-jp">{e.jp}</div>
              <div className="ex-romaji">{e.romaji}</div>
              <div className="ex-vi">{e.vi}</div>
            </div>
            <span className="ex-speak">🔊</span>
          </li>
        ))}
      </ul>

      <h2 className="section-title">✍️ Luyện tập</h2>
      {practicing ? (
        <PracticeRound point={point} onExit={() => setPracticing(false)} next={next} />
      ) : (
        <section className="g-card g-start">
          <p>{point.practice.length} câu: chọn đáp án, sắp xếp câu, chọn câu dịch đúng.<br />
            <span className="muted">+{XP.quizWord} XP cho mỗi câu đúng lần đầu.</span></p>
          <button className="btn primary big" onClick={() => setPracticing(true)}>{p.studied ? '↻ Luyện lại' : '▶ Bắt đầu luyện tập'}</button>
        </section>
      )}
    </div>
  );
}

function PracticeRound({ point, onExit, next }: { point: GrammarPoint; onExit: () => void; next?: GrammarPoint }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);            // order: indexes into `bank`
  const [orderOk, setOrderOk] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [xp, setXp] = useState(0);
  const [done, setDone] = useState(false);
  const [bank, setBank] = useState(() => bankFor(point.practice[0]));

  const q = point.practice[i];
  const answered = q.type === 'order' ? orderOk !== null : picked !== null;
  const correct = q.type === 'order' ? orderOk === true : picked === q.answer;

  function settle(ok: boolean) {
    blip(ok ? 'good' : 'bad');
    actions.logActivity();
    if (!ok) return;
    setScore((n) => n + 1);
    setXp((n) => n + actions.claim('quiz', `${grammarKey(point.id)}#${i}`));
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
  function goNext() {
    if (i + 1 >= point.practice.length) {
      const pct = Math.round((score / point.practice.length) * 100);
      actions.saveQuiz(grammarKey(point.id), pct);
      actions.finishStudy(grammarKey(point.id));
      setDone(true);
      return;
    }
    const nq = point.practice[i + 1];
    setI(i + 1); setPicked(null); setBuilt([]); setOrderOk(null); setBank(bankFor(nq));
  }
  function restart() {
    setI(0); setPicked(null); setBuilt([]); setOrderOk(null); setScore(0); setXp(0); setDone(false);
    setBank(bankFor(point.practice[0]));
  }

  if (done) {
    const total = point.practice.length;
    return (
      <section className="g-card g-result">
        <div className="g-score">{score === total ? '🎉' : score >= total / 2 ? '👍' : '💪'} {score}/{total}</div>
        <p>{xp > 0 ? <b className="xp-pill">+{xp} XP</b> : <span className="muted">Không có XP mới (câu đúng đã được thưởng trước đó)</span>}</p>
        <div className="g-result-btns">
          <button className="btn ghost" onClick={restart}>↻ Làm lại</button>
          {next ? <button className="btn primary" onClick={() => go(`/grammar/${next.id}`)}>Bài tiếp: {next.title} →</button>
            : <button className="btn primary" onClick={onExit}>Xong</button>}
        </div>
      </section>
    );
  }

  return (
    <section className="g-card g-practice">
      <div className="gp-top">
        <span>Câu {i + 1}/{point.practice.length}</span>
        <span className="bar grow"><i style={{ width: `${(i / point.practice.length) * 100}%` }} /></span>
      </div>

      {q.type === 'choice' && <div className="gp-q jp">{q.q}</div>}
      {q.type === 'translate' && <div className="gp-q"><small>Chọn câu tiếng Nhật đúng:</small>“{q.vi}”</div>}
      {q.type === 'order' && <div className="gp-q"><small>Sắp xếp thành câu:</small>“{q.vi}”</div>}

      {q.type === 'order' ? (
        <>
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
          {!answered && <button className="btn primary" disabled={built.length !== bank.length} onClick={checkOrder}>Kiểm tra</button>}
        </>
      ) : (
        <div className={`g-options ${q.type === 'translate' || q.options.some((o) => o.length > 8) ? 'stack' : ''}`}>
          {q.options.map((o, n) => (
            <button key={n} className={`opt jp ${answered ? (n === q.answer ? 'right' : n === picked ? 'wrong' : 'dim') : ''}`} onClick={() => pick(n)}>{o}</button>
          ))}
        </div>
      )}

      {answered && (
        <div className={`gp-feedback ${correct ? "ok" : "no"}`}>
          <div>
            <b>{correct ? 'Chính xác!' : 'Chưa đúng'}</b>
            {!correct && q.type === 'order' && <div className="jp">Đáp án: {q.pieces.join(' ')}</div>}
            {q.explain && <div>{q.explain}</div>}
          </div>
          <button className="btn primary" onClick={goNext}>{i + 1 >= point.practice.length ? 'Xem kết quả' : 'Câu tiếp →'}</button>
        </div>
      )}
    </section>
  );
}

// Shuffled pieces for an ordering question (never left in the right order when there are 2+ pieces).
function bankFor(q: Practice) {
  if (q.type !== 'order') return [];
  let b = shuffle(q.pieces);
  for (let n = 0; n < 5 && b.join('') === q.pieces.join('') && q.pieces.length > 1; n++) b = shuffle(q.pieces);
  return b;
}
