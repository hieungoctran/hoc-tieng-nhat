import { EXAM_LEVELS } from '../data/decks';
import { RichLine, RichNote } from '../components/RichText';
import { exampleAudioId, formulaRomaji, grammarKey, SITUATIONS, type GrammarPoint } from '../data/grammar';
import { speakClip } from '../lib/audio';
import { deckProgress, examPath, go, useStore, XP } from '../lib/store';

const KIND_LABEL = { n: 'Danh từ', v: 'Động từ', a: 'Tính từ', g: 'Ngữ pháp', x: 'Khác' };

// One grammar point: formula, purpose and notes, breakdown, examples, then a short practice round.
export default function GrammarScreen({ point }: { point: GrammarPoint }) {
  const s = useStore();
  const info = EXAM_LEVELS.find((l) => l.id === point.level)!;
  const p = deckProgress(s, grammarKey(point.id));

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
        <p className="g-purpose"><RichLine text={point.purpose} /></p>
        <div className="g-notes">
          <b>⚠️ Lưu ý</b>
          <ul>{point.notes.map((n, i) => <li key={i}><RichNote text={n} /></li>)}</ul>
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
      <section className="g-card g-start">
        <p>{point.practice.length} câu: chọn đáp án, sắp xếp câu, chọn câu dịch đúng. Làm xong mỗi câu sẽ có giải thích nghĩa.<br />
          <span className="muted">+{XP.quizWord} XP cho mỗi câu đúng lần đầu.</span></p>
        <button className="btn primary big" onClick={() => go(`/grammar/${point.id}/practice`)}>{p.studied ? '↻ Luyện lại' : '▶ Bắt đầu luyện tập'}</button>
      </section>
    </div>
  );
}
