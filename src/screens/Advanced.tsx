import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ADVANCED_COUNT, advancedAudioId, advancedReward, loadAdvanced, type AdvancedQ } from '../data/advanced';
import type { Deck, Word } from '../data/decks';
import { canHint, halfHint } from '../data/reflex';
import { HintButton } from '../components/Hints';
import { SaveKanji } from '../components/SaveKanji';
import WordTip from '../components/WordTip';
import { blip, speakClip } from '../lib/audio';
import { checkAnswers, type RomajiResult } from '../lib/romaji';
import { actions, advancedDone, advancedUnlocked, getState, go, shuffle, useStore } from '../lib/store';

type Item = AdvancedQ & { word: Word };

// Words not used right yet come first; both kinds of question are mixed.
function buildRound(deck: Deck, data: Record<string, AdvancedQ>): Item[] {
  const won = new Set(getState().rewards.quiz);
  const words = shuffle(deck.words.filter((w) => data[w.id]));
  const isNew = (w: Word) => !won.has(advancedReward(w.id));
  return shuffle([...words.filter(isNew), ...words.filter((w) => !isNew(w))].slice(0, ADVANCED_COUNT)).map((word) => ({ ...data[word.id], word }));
}

// Start page, then the round. Both live on one screen, so the tap that starts a round can also open the phone
// keyboard (iOS only allows that inside a tap).
export default function Advanced({ deck }: { deck: Deck }) {
  const s = useStore();
  const [data, setData] = useState<Record<string, AdvancedQ> | null>(null);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState<{ items: Item[]; n: number } | null>(null);
  const load = () => { setFailed(false); loadAdvanced().then(setData, () => setFailed(true)); };
  useEffect(load, []);

  const unlocked = advancedUnlocked(s, deck);
  const total = deck.words.length;
  const done = advancedDone(s, deck);
  const back = () => go(`/deck/${deck.id}`);
  const start = () => {
    if (!data) return;
    flushSync(() => setRound((r) => ({ items: buildRound(deck, data), n: (r?.n ?? 0) + 1 })));
    document.querySelector<HTMLInputElement>('.advanced input')?.focus();
  };

  if (round) return <Round key={round.n} deck={deck} items={round.items} onAgain={start} onExit={() => setRound(null)} />;
  return (
    <div className="screen" style={{ ['--c' as string]: deck.color }}>
      <header className="topbar">
        <button className="icon-btn" aria-label="Quay lại" onClick={back}>←</button>
        <span className="topbar-title">🚀 Nâng cao</span>
        <span className="icon-btn placeholder" />
      </header>
      <section className="deck-hero">
        <span className="hero-emoji">{unlocked ? deck.emoji : '🔒'}</span>
        <h1>{deck.title}</h1>
        <div className="deck-jp">{unlocked ? 'Dùng từ trong tình huống thật' : `Nhớ hết ${total} từ để mở khóa`}</div>
        {unlocked && <div className="hero-stats"><span><b>{done}/{total}</b> từ đã dùng đúng</span></div>}
      </section>
      {unlocked && (
        <ul className="adv-rules">
          <li><span>💬</span>Trả lời câu hỏi bằng romaji, theo tình huống cho sẵn</li>
          <li><span>✏️</span>Điền từ còn thiếu vào câu</li>
          <li><span>🧘</span>Không tính giờ, cứ đọc kỹ ngữ cảnh</li>
        </ul>
      )}
      <div className="stack">
        {!unlocked ? <button className="btn primary big" onClick={() => go(`/study/${deck.id}`)}>🃏 Học thẻ tiếp</button>
          : failed ? <><p className="muted">Chưa tải được câu hỏi. Kiểm tra mạng rồi thử lại nhé.</p><button className="btn primary big" onClick={load}>Thử lại</button></>
          : <button className="btn primary big" disabled={!data} onClick={start}>{data ? 'Bắt đầu' : 'Đang tải…'}</button>}
      </div>
    </div>
  );
}

function Round({ deck, items, onAgain, onExit }: { deck: Deck; items: Item[]; onAgain: () => void; onExit: () => void }) {
  const s = useStore();
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState('');
  const [outcome, setOutcome] = useState<RomajiResult | null>(null);
  const [hinted, setHinted] = useState(false);
  const [missed, setMissed] = useState<Item[]>([]);
  const [xp, setXp] = useState(0);
  const [finished, setFinished] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const item = items[i];
  const good = outcome !== null && outcome !== 'wrong';
  const last = i + 1 >= items.length;

  const ask = () => speakClip(advancedAudioId(item.word.id), item.jp);
  // the whole sentence, or the model answer to the question
  const say = (x: Item) => speakClip(advancedAudioId(x.word.id) + (x.blank ? '' : '-a'), x.blank ? x.jp : x.ansJp);

  // a question is read aloud; a sentence with a gap is not, that would give the word away
  useEffect(() => { if (!item.blank) ask(); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  function submit() {
    if (outcome) { next(); return; }
    if (!typed.trim()) return;
    const result = checkAnswers(typed, item.accept);
    const ok = result !== 'wrong';
    setOutcome(result);
    blip(ok ? 'good' : 'bad');
    window.setTimeout(() => say(item), 300);
    actions.logActivity(deck.id);
    if (!ok) { setMissed((m) => [...m, item]); return; }
    actions.quest('quiz');
    const paid = actions.claim('quiz', advancedReward(item.word.id));
    setXp((x) => x + paid);
  }

  function next() {
    if (last) { setFinished(true); return; }
    setI(i + 1); setTyped(''); setOutcome(null); setHinted(false);
    input.current?.focus();
  }

  if (finished) {
    const right = items.length - missed.length;
    const pct = right / items.length;
    const stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.4 ? 1 : 0;
    return (
      <div className="screen result" style={{ ['--c' as string]: deck.color }}>
        <div className="result-card">
          <div className="stars">{[0, 1, 2].map((k) => <span key={k} className={k < stars ? 'on' : ''}>★</span>)}</div>
          <div className="score">{right}<small>/{items.length}</small></div>
          <div className="msg">{pct === 1 ? 'Dùng từ chuẩn quá! すごい！' : pct >= 0.7 ? 'Tốt lắm! よくできました' : 'Luyện thêm nhé! がんばって'}</div>
          <p className="muted">Đã dùng đúng {advancedDone(s, deck)}/{deck.words.length} từ{xp > 0 && ` · +${xp} XP`}</p>
        </div>
        <div className="stack">
          <button className="btn primary big" onClick={onAgain}>🔁 Lượt mới</button>
          <button className="btn ghost" onClick={() => go(`/deck/${deck.id}`)}>Về danh sách từ</button>
        </div>
        {missed.length > 0 && (
          <>
            <h2 className="section-title">Cần ôn lại</h2>
            <ul className="word-list">
              {missed.map((m) => (
                <li key={m.word.id} className="tap-speak" onClick={() => say(m)}>
                  {m.word.emoji && <span className="wl-emoji">{m.word.emoji}</span>}
                  <span className="wl-main"><span className="jp">{m.blank ? <Sentence item={m} filled /> : <>{m.jp} → {m.ansJp}</>}</span><small>{m.ans} · {m.word.vi}</small></span>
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
    <div className="screen quiz reflex advanced" style={{ ['--c' as string]: deck.color }}>
      <header className="topbar">
        <button className="icon-btn" aria-label="Thoát" onClick={onExit}>✕</button>
        <span className="bar grow"><i style={{ width: `${((i + (outcome ? 1 : 0)) / items.length) * 100}%` }} /></span>
        <span className="count">{i + 1}/{items.length}</span>
      </header>
      <div className="q-label">{item.blank ? '✏️ Điền từ còn thiếu bằng romaji' : '💬 Trả lời bằng romaji'}</div>
      <div className="prompt">
        <p className="adv-sit">{item.sit}</p>
        {item.blank
          ? <div className="prompt-jp long"><Sentence item={item} filled={!!outcome} /></div>
          : <button className="prompt-jp tappable long" onClick={ask}>{item.jp} <span className="mini-speak">🔊</span></button>}
        <div className="reflex-cue">{item.vi}</div>
        {item.form && !outcome && <div className="adv-form">Chia ở dạng <b className="jp">〜{item.form}</b></div>}
        {hinted && !outcome && <div className="reflex-hint" role="status">{halfHint(item.ans)}</div>}
      </div>
      {!outcome && <HintButton usable={!hinted && canHint(item.ans)} onHint={() => { if (actions.spendHint()) setHinted(true); input.current?.focus(); }} />}
      <form className="type-box" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <input
          ref={input} className={outcome ? (good ? 'right' : 'wrong') : ''} value={typed} onChange={(e) => { if (!outcome) setTyped(e.target.value); }}
          aria-label="Câu trả lời bằng romaji" placeholder={item.blank ? 'Từ còn thiếu, vd: neko' : 'vd: neko desu'}
          autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint={outcome ? 'next' : 'done'}
        />
        {!outcome && <button className="btn primary" type="submit" disabled={!typed.trim()} onPointerDown={(e) => e.preventDefault()}>Trả lời</button>}
      </form>
      {outcome && (
        <div className={`feedback ${good ? 'ok' : 'no'}`} role="status">
          <div className="fb-head">{outcome === 'correct' ? '🎉 Chính xác!' : good ? '👍 Gần đúng! Chú ý trường âm' : '😅 Chưa đúng'}</div>
          <div className="fb-word">
            {item.word.emoji && <span className="fb-emoji">{item.word.emoji}</span>}
            <span>
              <span className="jp">{item.ansJp}</span><small>{item.ans}</small>
              <small>{item.word.jp} · {item.word.vi}</small>
              <small>{item.blank ? 'Cả câu' : 'Câu hỏi'}: {item.jpRomaji}</small>
            </span>
            <button className="icon-btn small" aria-label="Nghe lại" onPointerDown={(e) => e.preventDefault()} onClick={() => say(item)}>🔊</button>
          </div>
          <WordTip key={item.word.id} id={item.word.id} />
          <SaveKanji text={item.blank ? item.jp : item.ansJp} />
          <button className="btn big next" onPointerDown={(e) => e.preventDefault()} onClick={next}>{last ? 'Xem kết quả' : 'Tiếp tục'}</button>
        </div>
      )}
    </div>
  );
}

// A sentence with its word left out, or put back in and marked.
function Sentence({ item, filled }: { item: AdvancedQ; filled?: boolean }) {
  const [from, to] = item.blank!;
  return <>{item.jp.slice(0, from)}<span className={`adv-blank ${filled ? 'filled' : ''}`}>{filled ? item.ansJp : <span className="sr-only">chỗ trống</span>}</span>{item.jp.slice(to)}</>;
}
