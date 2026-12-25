import { useEffect, useRef, useState } from 'react';
import { finishQuick, QUICK_COUNT, QuickResult } from '../components/QuickTest';
import { SaveKanji } from '../components/SaveKanji';
import WordTip from '../components/WordTip';
import { EXAM_LEVELS, examDecks, type Deck, type ExamLevel, type Word } from '../data/decks';
import { blip, speak } from '../lib/audio';
import { toHira } from '../lib/kana';
import { checkRomaji, type RomajiResult } from '../lib/romaji';
import { actions, examPath, go, shuffle, XP } from '../lib/store';

type QType = 'pic-word' | 'word-pic' | 'listen' | 'kana-kanji' | 'vi-word' | 'word-vi' | 'type';

interface Question { type: QType; word: Word; options: Word[] }

const TYPE_LABEL: Record<QType, string> = {
  'pic-word': 'Hình này là từ nào?',
  'word-pic': 'Chọn hình đúng với từ',
  listen: 'Nghe và chọn từ đúng',
  'kana-kanji': 'Chọn cách viết kanji đúng',
  'vi-word': 'Chọn từ tiếng Nhật đúng nghĩa',
  'word-vi': 'Từ này nghĩa là gì?',
  type: 'Gõ romaji của từ này',
};

// Shared leading + trailing characters and similar length: how alike two spellings look.
function likeness(a: string, b: string) {
  let pre = 0, suf = 0;
  while (pre < Math.min(a.length, b.length) && a[pre] === b[pre]) pre++;
  while (suf < Math.min(a.length, b.length) - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
  return (pre + suf) * 2 - Math.abs(a.length - b.length);
}

function buildQuiz(words: Word[], count = words.length): Question[] {
  // picture questions only for decks whose words have an emoji (JLPT lessons have none)
  const hasPics = words.every((w) => w.emoji);
  const types: QType[] = hasPics
    ? ['pic-word', 'word-pic', 'listen', 'kana-kanji', 'vi-word', 'word-vi', 'type']
    : ['listen', 'kana-kanji', 'vi-word', 'word-vi', 'type'];
  const fallback: QType = hasPics ? 'pic-word' : 'word-vi';
  let bag: QType[] = [];
  return shuffle(words).slice(0, count).map((word) => {
    if (!bag.length) bag = shuffle(types);
    let type = bag.pop()!;
    // kanji question only makes sense when the word has a kanji spelling different from its kana
    if (type === 'kana-kanji' && (!word.kanji || word.kanji === word.kana || words.filter((x) => x.kanji).length < 4)) type = fallback;
    // for the kanji question, wrong options are other kanji spellings, the ones sharing the most kana around
    // the kanji first (お兄さん, お母さん for お姉さん), so the kana alone does not give the answer away
    const pool = words.filter((x) => x.id !== word.id && x.kana !== word.kana && x.vi !== word.vi && (type !== 'kana-kanji' || x.kanji));
    const others = type === 'kana-kanji'
      ? shuffle(pool).sort((a, b) => likeness(b.kanji!, word.kanji!) - likeness(a.kanji!, word.kanji!)).slice(0, 3)
      : shuffle(pool).slice(0, 3);
    return { type, word, options: shuffle([word, ...others]) };
  });
}

// The quiz of one deck, or with `quick` a Quick test over every word of a JLPT level.
type Props = { deck: Deck; quick?: undefined } | { quick: ExamLevel; deck?: undefined };
export default function Quiz({ deck, quick }: Props) {
  const color = deck ? deck.color : EXAM_LEVELS.find((l) => l.id === quick)!.color;
  const build = () => (deck ? buildQuiz(deck.words) : buildQuiz(examDecks(quick).flatMap((d) => d.words), QUICK_COUNT));
  const exit = () => go(deck ? `/deck/${deck.id}` : examPath(quick, 'vocab'));
  const [questions, setQuestions] = useState(build);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [typedResult, setTypedResult] = useState<RomajiResult | null>(null);
  const [wrong, setWrong] = useState<Word[]>([]);
  const [lastXp, setLastXp] = useState(0);   // XP paid for the current answer
  const [quizXp, setQuizXp] = useState(0);   // XP paid in this quiz run
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = questions[i];
  const answered = picked !== null || typedResult !== null;
  const correct = q && (q.type === 'type' ? typedResult !== 'wrong' && typedResult !== null : picked === q.word.id);

  useEffect(() => {
    if (!q || finished) return;
    if (q.type === 'listen') setTimeout(() => speak(q.word), 250);
    if (q.type === 'type') setTimeout(() => inputRef.current?.focus(), 250);
  }, [i, finished]); // eslint-disable-line react-hooks/exhaustive-deps


  function settle(ok: boolean) {
    blip(ok ? 'good' : 'bad');
    actions.logActivity(deck?.id);
    speak(q.word);
    if (!ok) { setWrong((w) => [...w, q.word]); if (deck) actions.markKnown(deck.id, q.word.id, false); setLastXp(0); return; }
    actions.quest('quiz');
    if (!deck) return;   // a Quick test pays at the end
    // +3 XP the first time ever this word is answered right
    const gained = actions.claim('quiz', q.word.id);
    setLastXp(gained);
    setQuizXp((x) => x + gained);
  }

  function pick(id: string) {
    if (answered) return;
    setPicked(id);
    settle(id === q.word.id);
  }

  function submitTyped() {
    if (answered || !typed.trim()) return;
    const r = checkRomaji(typed, q.word.romaji);
    setTypedResult(r);
    settle(r !== 'wrong');
  }

  function next() {
    if (i + 1 >= questions.length) {
      const right = questions.length - wrong.length;
      if (deck) actions.saveQuiz(deck.id, Math.round((right / questions.length) * 100));
      else setQuizXp(finishQuick(quick, 'vocab', right));
      setFinished(true);
      return;
    }
    setI(i + 1); setPicked(null); setTyped(''); setTypedResult(null);
  }

  function restart() {
    setQuestions(build());
    setI(0); setPicked(null); setTyped(''); setTypedResult(null); setWrong([]); setFinished(false); setQuizXp(0); setLastXp(0);
  }

  if (finished) {
    const score = Math.round(((questions.length - wrong.length) / questions.length) * 100);
    const stars = score >= 90 ? 3 : score >= 70 ? 2 : score >= 40 ? 1 : 0;
    const msg = score === 100 ? 'Hoàn hảo! すごい！' : score >= 70 ? 'Giỏi lắm! よくできました' : score >= 40 ? 'Khá rồi, ôn thêm chút nhé' : 'Cố lên! がんばって';
    return (
      <div className="screen result" style={{ ['--c' as string]: color }}>
        {!deck ? <div className="quick-result"><QuickResult level={quick} mode="vocab" score={questions.length - wrong.length} xp={quizXp} onRestart={restart} /></div> : <>
        <div className="result-card">
          <div className="stars">{[0, 1, 2].map((k) => <span key={k} className={k < stars ? 'on' : ''}>★</span>)}</div>
          <div className="score">{score}<small>%</small></div>
          <div className="msg">{msg}</div>
          <p className="muted">Đúng {questions.length - wrong.length}/{questions.length} câu · {deck.title}</p>
          <div className="reward-box flat">
            {quizXp > 0 ? <div className="reward-xp">+{quizXp} XP</div>
              : <div className="reward-note">Không có XP mới. Mỗi từ chỉ thưởng {XP.quizWord} XP ở lần đúng đầu tiên.</div>}
          </div>
        </div>

        <div className="stack">
          {wrong.length > 0 && (
            <button className="btn primary big" onClick={() => go(`/study/${deck.id}?review=${wrong.map((w) => w.id).join(',')}`)}>
              🃏 Ôn lại {wrong.length} từ sai
            </button>
          )}
          <button className={`btn ${wrong.length ? 'ghost' : 'primary big'}`} onClick={restart}>🔁 Làm lại Quiz</button>
          <button className="btn ghost" onClick={exit}>Về chủ đề</button>
        </div>
        </>}
        {wrong.length > 0 && (
          <>
            <h2 className="section-title">Từ cần ôn lại</h2>
            <ul className="word-list">
              {wrong.map((w) => (
                <li key={w.id} className="tap-speak" onClick={() => speak(w)}>
                  {w.emoji && <span className="wl-emoji">{w.emoji}</span>}
                  <span className="wl-main"><span className="jp">{w.jp}</span><small>{w.romaji} · {w.vi}</small></span>
                  <button className="icon-btn small" aria-label={`Nghe ${w.jp}`} onClick={(e) => { e.stopPropagation(); speak(w); }}>🔊</button>
                </li>
              ))}
            </ul>
          </>
        )}

      </div>
    );
  }

  const optClass = (o: Word) =>
    !answered ? '' : o.id === q.word.id ? 'right' : o.id === picked ? 'wrong' : 'dim';

  return (
    <div className="screen quiz" style={{ ['--c' as string]: color }}>
      <header className="topbar">
        <button className="icon-btn" aria-label="Thoát quiz" onClick={exit}>✕</button>
        <span className="bar grow"><i style={{ width: `${(i / questions.length) * 100}%` }} /></span>
        <span className="count">{i + 1}/{questions.length}</span>
      </header>

      <div className="q-label">{TYPE_LABEL[q.type]}</div>

      <div className="prompt">
        {q.type === 'pic-word' && <div className="prompt-emoji">{q.word.emoji}</div>}
        {q.type === 'word-pic' && (
          <button className="prompt-jp tappable" onClick={() => speak(q.word)}>{q.word.jp} <span className="mini-speak">🔊</span></button>
        )}
        {q.type === 'listen' && <button className="listen-btn" onClick={() => speak(q.word)} aria-label="Nghe lại">🔊</button>}
        {q.type === 'kana-kanji' && (
          <button className={`prompt-jp tappable ${q.word.kana.length > 6 ? 'long' : ''}`} onClick={() => speak(q.word)}>{toHira(q.word.kana)} <span className="mini-speak">🔊</span></button>
        )}
        {q.type === 'vi-word' && <div className="prompt-vi">“{q.word.vi}”</div>}
        {q.type === 'word-vi' && (
          <button className={`prompt-jp tappable ${q.word.jp.length > 6 ? 'long' : ''}`} onClick={() => speak(q.word)}>{q.word.jp} <span className="mini-speak">🔊</span></button>
        )}
        {q.type === 'type' && (
          <>
            {q.word.emoji && <div className="prompt-emoji small">{q.word.emoji}</div>}
            <div className={`prompt-jp ${q.word.jp.length > 6 ? 'long' : ''}`}>{q.word.jp}</div>
          </>
        )}
      </div>

      {q.type === 'type' ? (
        <form className="type-box" onSubmit={(e) => { e.preventDefault(); if (answered) next(); else submitTyped(); }}>
          <input
            ref={inputRef}
            className={typedResult ? (typedResult === 'wrong' ? 'wrong' : 'right') : ''}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            readOnly={answered}
            placeholder="vd: neko"
            autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false}
            enterKeyHint="done"
          />
          {!answered && <button className="btn primary" type="submit" disabled={!typed.trim()}>Kiểm tra</button>}
        </form>
      ) : (
        <div className={`options ${q.type === 'word-pic' ? 'pics' : ''} ${q.type === 'word-vi' || q.options.some((o) => o.jp.length > 5) ? 'text' : ''}`}>
          {q.options.map((o) => (
            <button key={o.id} className={`opt ${optClass(o)}`} onClick={() => pick(o.id)}>
              {q.type === 'word-pic' ? <span className="opt-emoji">{o.emoji}</span>
                : q.type === 'kana-kanji' ? <span className="jp">{o.kanji}</span>
                : q.type === 'word-vi' ? <span>{o.vi}</span>
                : <span className="jp">{o.jp}</span>}
            </button>
          ))}
        </div>
      )}

      {answered && (
        <div className={`feedback ${correct ? 'ok' : 'no'}`}>
          <div className="fb-head">
            {correct ? (typedResult === 'long-vowel' ? '👍 Gần đúng! Chú ý trường âm' : '🎉 Chính xác!') : '😅 Chưa đúng'}
            {correct && lastXp > 0 && <span className="fb-xp">+{lastXp} XP</span>}
          </div>
          <div className="fb-word">
            {q.word.emoji && <span className="fb-emoji">{q.word.emoji}</span>}
            <span>
              <span className="jp">{q.word.jp}</span>{q.word.jp !== q.word.kana && <span className="jp muted"> ({q.word.kana})</span>}
              <small>{q.word.romaji} · {q.word.vi}</small>
            </span>
            <button className="icon-btn small" aria-label="Nghe lại" onClick={() => speak(q.word)}>🔊</button>
          </div>
          <WordTip key={q.word.id} id={q.word.id} />
          <SaveKanji text={q.word.kanji ?? q.word.jp} />
          <button className="btn big next" onClick={next}>{i + 1 >= questions.length ? 'Xem kết quả' : 'Tiếp tục'}</button>
        </div>
      )}
    </div>
  );
}
