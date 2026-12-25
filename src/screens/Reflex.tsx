import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { DECKS, examDecks, type Word } from '../data/decks';
import { acceptedAnswers, canHint, halfHint, modelAnswer, reflexAudioId, REFLEX_COUNT, reflexKey, REFLEX_MODES, REFLEX_QUESTIONS, REFLEX_SPEEDS, type ReflexMode, type ReflexSpeed } from '../data/reflex';
import { SaveKanji } from '../components/SaveKanji';
import WordTip from '../components/WordTip';
import { blip, speakClip } from '../lib/audio';
import { checkRomaji } from '../lib/romaji';
import { actions, deckProgress, go, HINT_MAX, HINT_REFILL, hintInfo, shuffle, useStore } from '../lib/store';

const SPEED_KEY = 'nihongo-reflex-speed';
const COLOR = '#e8703a';
const clean = (s: string) => s.replace(/[,.!?。、？！]/g, ' ').replace(/\bwo\b/gi, 'o');

// One prompt of a round, the same shape for words and questions.
interface Item {
  id: string; emoji: string; prompt: string; cue?: string;           // what is asked
  jp: string; romaji: string; vi: string; accepted: string[];        // the answer
  written: string;                                                   // the answer with its kanji, to bookmark them
  reward: string; say: () => void; ask?: () => void; asked?: string; // asked: the question in romaji and Vietnamese
}

function questionItems(count: number): Item[] {
  return shuffle(REFLEX_QUESTIONS).slice(0, count).map((x) => {
    const ask = () => speakClip(reflexAudioId(x.id), x.jp);
    return {
      id: x.id, emoji: x.emoji, prompt: x.jp, cue: x.cue, jp: x.ansJp, written: x.ansJp, romaji: modelAnswer(x), vi: x.cue,
      accepted: acceptedAnswers(x), reward: `reflex:${x.id}`, ask, say: () => speakClip(`${reflexAudioId(x.id)}-a`, x.ansJp), asked: `${x.romaji} · ${x.vi}`,
    };
  });
}

const wordsOf = (mode: 'topic' | 'n5' | 'n4'): Word[] => (mode === 'topic' ? DECKS : examDecks(mode)).flatMap((d) => d.words);
// pool: every word that could be asked in this round
const wordItem = (w: Word, pool: Word[]): Item => ({
  id: w.id, emoji: w.emoji, prompt: w.vi, jp: w.jp, written: w.kanji ?? w.jp, romaji: w.romaji, vi: w.vi,
  // two words can share one Vietnamese meaning: either is right
  accepted: [w.romaji, ...pool.filter((x) => x.vi === w.vi && x.id !== w.id).map((x) => x.romaji)],
  reward: w.id, say: () => speakClip(w.id, w.kana),
});

const MIX_QUESTIONS = 4;   // the other prompts of a mixed round are words, evenly from the three lists
function buildRound(mode: ReflexMode): Item[] {
  if (mode === 'question') return questionItems(REFLEX_COUNT);
  if (mode !== 'mix') {
    const pool = wordsOf(mode);
    return shuffle(pool).slice(0, REFLEX_COUNT).map((w) => wordItem(w, pool));
  }
  const lists = [wordsOf('topic'), wordsOf('n5'), wordsOf('n4')];
  const pool = lists.flat();
  const picked: Word[] = [];
  for (let k = 0; picked.length < REFLEX_COUNT - MIX_QUESTIONS; k++) {
    // the lists overlap: never ask the same word, or the same meaning, twice
    const w = shuffle(lists[k % lists.length]).find((x) => !picked.some((y) => y.kana === x.kana || y.vi === x.vi))!;
    picked.push(w);
  }
  return shuffle([...questionItems(MIX_QUESTIONS), ...picked.map((w) => wordItem(w, pool))]);
}

const check = (typed: string, item: Item) => {
  const results = item.accepted.map((a) => checkRomaji(clean(typed), a));
  return results.includes('correct') ? 'correct' : results.includes('long-vowel') ? 'long-vowel' : 'wrong';
};

function useSpeed() {
  const [id, setId] = useState<ReflexSpeed>(() => (localStorage.getItem(SPEED_KEY) as ReflexSpeed) || 'normal');
  const speed = REFLEX_SPEEDS.find((x) => x.id === id) ?? REFLEX_SPEEDS[1];
  return [speed, (next: ReflexSpeed) => { setId(next); localStorage.setItem(SPEED_KEY, next); }] as const;
}

// Hints left, ticking every second while the purse refills.
function useHints() {
  const s = useStore();
  const [, tick] = useState(0);
  const { left, nextIn } = hintInfo(s);
  const full = left === HINT_MAX;
  useEffect(() => {
    if (full) return;
    const timer = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(timer);
  }, [full]);
  const secs = Math.ceil(nextIn / 1000);
  return { left, full, clock: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` };
}

function HintButton({ usable, onHint }: { usable: boolean; onHint: () => void }) {
  const { left, clock } = useHints();
  return (
    <button type="button" className="reflex-hint-btn" disabled={!usable || !left} onPointerDown={(e) => e.preventDefault()} onClick={onHint}>
      💡 {left ? <>Gợi ý nửa đáp án <b>{left}/{HINT_MAX}</b></> : <>Hết gợi ý · có lại sau <b>{clock}</b></>}
    </button>
  );
}

function HintPurse() {
  const { left, full, clock } = useHints();
  return (
    <div className="reflex-purse">
      <span className="reflex-bulbs" role="img" aria-label={`Còn ${left} trên ${HINT_MAX} gợi ý`}>{Array.from({ length: HINT_MAX }, (_, k) => <i key={k} className={k < left ? 'on' : ''}>💡</i>)}</span>
      <small>{full ? 'Gợi ý đã đầy' : `Thêm 1 gợi ý sau ${clock}`}</small>
      <p>Mỗi gợi ý cho xem nửa đầu đáp án. Dùng rồi thì cứ {HINT_REFILL / 60000} phút hồi lại 1.</p>
    </div>
  );
}

// Mode list, then the round itself. Both live on one screen, so the tap that starts a round
// can also open the phone keyboard (iOS only allows that inside a tap).
export default function Reflex() {
  const s = useStore();
  const [speed, setSpeed] = useSpeed();
  const [round, setRound] = useState<{ mode: ReflexMode; items: Item[]; n: number } | null>(null);
  const start = (mode: ReflexMode) => {
    flushSync(() => setRound((r) => ({ mode, items: buildRound(mode), n: (r?.n ?? 0) + 1 })));
    document.querySelector<HTMLInputElement>('.reflex input')?.focus();
  };

  if (round) {
    return <Round key={round.n} mode={round.mode} items={round.items} speed={speed}
      onAgain={() => start(round.mode)} onExit={() => setRound(null)} />;
  }
  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" onClick={() => go('/')} aria-label="Quay lại">←</button>
        <span className="topbar-title">⚡ Luyện phản xạ</span>
        <span className="icon-btn placeholder" />
      </header>
      <p className="talk-intro">Trả lời bằng romaji trước khi hết giờ. Mỗi lượt {REFLEX_COUNT} câu.</p>
      <div className="reflex-speed">
        <b>Tốc độ</b>
        <div className="segmented">
          {REFLEX_SPEEDS.map((x) => <button key={x.id} className={x.id === speed.id ? 'on' : ''} aria-pressed={x.id === speed.id} onClick={() => setSpeed(x.id)}>{x.name}</button>)}
        </div>
      </div>
      <HintPurse />
      <div className="talk-list">
        {REFLEX_MODES.map((m) => {
          const best = deckProgress(s, reflexKey(m.id)).bestQuiz;
          return (
            <button key={m.id} className="talk-card" onClick={() => start(m.id)}>
              <span className="talk-card-emoji">{m.emoji}</span>
              <span className="talk-card-main">
                <b>{m.title}</b>
                <small>{m.vi} · {m.id === 'mix' ? `${speed.word}–${speed.question}` : m.id === 'question' ? speed.question : speed.word} giây/câu</small>
              </span>
              <span className="reflex-best">{best === undefined ? 'Mới' : `${best}%`}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

type Outcome = 'correct' | 'long-vowel' | 'wrong' | 'timeout';
function Round({ mode, items, speed, onAgain, onExit }: { mode: ReflexMode; items: Item[]; speed: { word: number; question: number }; onAgain: () => void; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState('');
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [hinted, setHinted] = useState(false);
  const [held, setHeld] = useState(false);   // a kanji was bookmarked after a right answer: wait for the button
  const [missed, setMissed] = useState<Item[]>([]);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [times, setTimes] = useState<number[]>([]);   // seconds taken by each right answer
  const [xp, setXp] = useState(0);
  const [finished, setFinished] = useState(false);
  const startedAt = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const item = items[i];
  const asking = !!item.ask;   // a question; otherwise a word
  const seconds = asking ? speed.question : speed.word;
  const good = outcome === 'correct' || outcome === 'long-vowel';

  function settle(result: Outcome) {
    if (outcome) return;
    const ok = result === 'correct' || result === 'long-vowel';
    setOutcome(result);
    blip(ok ? 'good' : 'bad');
    window.setTimeout(item.say, 300);
    actions.logActivity();
    if (!ok) { setCombo(0); setMissed((m) => [...m, item]); return; }
    setCombo(combo + 1);
    setBestCombo(Math.max(bestCombo, combo + 1));
    setTimes((t) => [...t, (Date.now() - startedAt.current) / 1000]);
    if (!asking) actions.quest('quiz');
    const paid = actions.claim('quiz', item.reward);
    setXp((x) => x + paid);
  }

  function next() {
    if (i + 1 >= items.length) {
      actions.saveQuiz(reflexKey(mode), Math.round(((items.length - missed.length) / items.length) * 100));
      setFinished(true);
      return;
    }
    setI(i + 1); setTyped(''); setOutcome(null); setHinted(false); setHeld(false);
    input.current?.focus();
  }

  // Each prompt: read the question aloud and start the clock.
  useEffect(() => {
    if (finished || outcome) return;
    startedAt.current = Date.now();
    const timer = window.setTimeout(() => settle('timeout'), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [i, outcome, finished]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!finished) item.ask?.(); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  // A right answer moves on by itself; a miss waits, so there is time to read it.
  useEffect(() => {
    if (!good || finished || held) return;
    const timer = window.setTimeout(next, asking ? 2200 : 1300);
    return () => window.clearTimeout(timer);
  }, [outcome, held]); // eslint-disable-line react-hooks/exhaustive-deps

  function change(value: string) {
    if (outcome) return;
    setTyped(value);
    // a word counts the moment it is spelled right; a question waits for Enter, since its answer can be longer
    if (!asking && check(value, item) === 'correct') settle('correct');
  }

  if (finished) {
    const right = items.length - missed.length;
    const average = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    const stars = right >= 9 ? 3 : right >= 7 ? 2 : right >= 4 ? 1 : 0;
    return (
      <div className="screen result" style={{ ['--c' as string]: COLOR }}>
        <div className="result-card">
          <div className="stars">{[0, 1, 2].map((k) => <span key={k} className={k < stars ? 'on' : ''}>★</span>)}</div>
          <div className="score">{right}<small>/{items.length}</small></div>
          <div className="msg">{right === items.length ? 'Phản xạ tuyệt vời! すごい！' : right >= 7 ? 'Nhanh lắm! よくできました' : 'Luyện thêm nhé! がんばって'}</div>
          <p className="muted">{times.length > 0 && `Trung bình ${average.toFixed(1)} giây/câu · `}Chuỗi đúng dài nhất {bestCombo}{xp > 0 && ` · +${xp} XP`}</p>
        </div>
        <div className="stack">
          <button className="btn primary big" onClick={onAgain}>🔁 Lượt mới</button>
          <button className="btn ghost" onClick={onExit}>Chọn bài khác</button>
        </div>
        <div className="reflex-kanji"><SaveKanji text={items.map((x) => x.written).join('')} label="Kanji trong lượt này · chạm để lưu, luyện viết sau" /></div>
        {missed.length > 0 && (
          <>
            <h2 className="section-title">Cần ôn lại</h2>
            <ul className="word-list">
              {missed.map((m) => (
                <li key={m.id} className="tap-speak" onClick={m.say}>
                  {m.emoji && <span className="wl-emoji">{m.emoji}</span>}
                  <span className="wl-main"><span className="jp">{m.ask && <>{m.prompt} → </>}{m.jp}</span><small>{m.romaji} · {m.vi}</small></span>
                  <span className="mini-speak">🔊</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="screen quiz reflex" style={{ ['--c' as string]: COLOR }}>
      <header className="topbar">
        <button className="icon-btn" aria-label="Thoát" onClick={onExit}>✕</button>
        <span className="bar grow reflex-time"><i key={i} className={outcome ? 'stop' : ''} style={{ animationDuration: `${seconds}s` }} /></span>
        <span className="count">{i + 1}/{items.length}</span>
      </header>
      <div className="q-label">{combo > 1 ? `🔥 Đúng liên tiếp ${combo}` : asking ? 'Trả lời câu hỏi bằng romaji' : 'Từ này tiếng Nhật là gì? Gõ romaji'}</div>
      <div className="prompt">
        {item.emoji && <div className="prompt-emoji small">{item.emoji}</div>}
        {item.ask
          ? <><button className="prompt-jp tappable long" onClick={item.ask}>{item.prompt} <span className="mini-speak">🔊</span></button><div className="reflex-cue">Trả lời: <b>{item.cue}</b></div></>
          : <div className="prompt-vi">{item.prompt}</div>}
        {hinted && <div className="reflex-hint" role="status">{halfHint(item.romaji)}</div>}
      </div>
      {!outcome && <HintButton usable={!hinted && canHint(item.romaji)} onHint={() => { if (actions.spendHint()) setHinted(true); input.current?.focus(); }} />}
      <form className="type-box" onSubmit={(e) => {
        e.preventDefault();
        if (outcome) next(); else if (typed.trim()) settle(check(typed, item));
      }}>
        <input
          ref={input} className={outcome ? (good ? 'right' : 'wrong') : ''} value={typed} onChange={(e) => change(e.target.value)}
          aria-label="Câu trả lời bằng romaji" placeholder={asking ? 'vd: hai, genki desu' : 'vd: neko'}
          autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint={outcome ? 'next' : 'done'}
        />
        {!outcome && <button className="btn primary" type="submit" disabled={!typed.trim()} onPointerDown={(e) => e.preventDefault()}>Trả lời</button>}
      </form>
      {outcome && (
        <div className={`feedback ${good ? 'ok' : 'no'}`} role="status">
          <div className="fb-head">{outcome === 'correct' ? '⚡ Chính xác!' : outcome === 'long-vowel' ? '👍 Gần đúng! Chú ý trường âm' : outcome === 'timeout' ? '⏰ Hết giờ' : '😅 Chưa đúng'}</div>
          <div className="fb-word">
            {item.emoji && <span className="fb-emoji">{item.emoji}</span>}
            <span><span className="jp">{item.jp}</span><small>{item.romaji} · {item.vi}</small>{item.asked && <small>Câu hỏi: {item.asked}</small>}</span>
            <button className="icon-btn small" aria-label="Nghe lại" onPointerDown={(e) => e.preventDefault()} onClick={item.say}>🔊</button>
          </div>
          <WordTip key={item.id} id={item.id} brief={good} onOpen={() => setHeld(true)} />
          <SaveKanji text={item.written} onTap={() => setHeld(true)} />
          {(!good || held) && <button className="btn big next" onPointerDown={(e) => e.preventDefault()} onClick={next}>{i + 1 >= items.length ? 'Xem kết quả' : 'Tiếp tục'}</button>}
        </div>
      )}
    </div>
  );
}

// Entry card for the Home tab.
export function ReflexEntry() {
  return (
    <button className="talk-entry reflex-entry" onClick={() => go('/reflex')}>
      <span className="talk-entry-emoji">⚡</span>
      <span className="talk-entry-main">
        <b>Luyện phản xạ</b>
        <small>Thấy từ hoặc nghe câu hỏi, gõ romaji thật nhanh trước khi hết giờ</small>
      </span>
      <span className="talk-entry-count">Chơi ▶</span>
    </button>
  );
}
