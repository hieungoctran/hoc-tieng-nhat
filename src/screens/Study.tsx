import { useEffect, useRef, useState } from 'react';
import type { Deck, Word } from '../data/decks';
import { speak } from '../lib/audio';
import { TipText, tipFor } from '../components/WordTip';
import { actions, advancedUnlocked, go, hashParam, useStore, XP } from '../lib/store';

export default function Study({ deck }: { deck: Deck }) {
  const s = useStore();
  const [review] = useState(() => hashParam('review')?.split(',') ?? null);
  const [words] = useState(() => (review ? deck.words.filter((w) => review.includes(w.id)) : deck.words));
  const [wasOpen] = useState(() => advancedUnlocked(s, deck));   // the advanced part, before this pass
  const [queue, setQueue] = useState<Word[]>(words);
  const [flipped, setFlipped] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [turn, setTurn] = useState(0); // +1 per answer, so a card that comes back still counts as new
  const [dx, setDx] = useState(0);
  const [leaving, setLeaving] = useState<0 | 1 | -1>(0);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  // XP paid when this pass ended: null = not ended yet, 0 = deck reward already claimed before
  const [studyXp, setStudyXp] = useState<number | null>(null);
  const alreadyClaimed = s.rewards.study.includes(deck.id);

  const card = queue[0];

  useEffect(() => {
    if (card && s.settings.autoplay) speak(card);
    setFlipped(false);
    flippedOnce.current = false;
  }, [card?.id, turn]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (card) return;
    actions.finishStudy(deck.id);
    // only a full pass of the deck pays, a "review the wrong words" round does not
    if (!review) {
      const gained = actions.claim('study', deck.id);
      setStudyXp((prev) => prev || gained);
    }
  }, [card, deck.id, review]);

  // the word plays when the card appears and on its first flip only; after that the 🔊 button replays it
  const flippedOnce = useRef(false);
  function flip() {
    setFlipped((f) => !f);
    if (card && !flippedOnce.current) speak(card);
    flippedOnce.current = true;
  }

  function answer(known: boolean) {
    if (!card || leaving) return;
    actions.markKnown(deck.id, card.id, known);
    actions.logActivity(deck.id);
    actions.quest('card');
    setLeaving(known ? 1 : -1);
    setTimeout(() => {
      setQueue((q) => (known ? q.slice(1) : [...q.slice(1), q[0]]));
      if (known) setDoneCount((n) => n + 1);
      setTurn((t) => t + 1);
      setLeaving(0);
      setDx(0);
    }, 220);
  }

  // keyboard: space flips, arrows answer
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!card || e.repeat) return;
      if (e.key === ' ') { e.preventDefault(); flip(); }
      if (e.key === 'ArrowRight') answer(true);
      if (e.key === 'ArrowLeft') answer(false);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  if (!card) {
    return (
      <div className="screen center-screen">
        <div className="done-burst">🎉</div>
        <h1>{review ? 'Ôn xong rồi!' : 'Học hết bộ rồi!'}</h1>
        <p className="muted">Bạn đã đi qua {words.length} từ của chủ đề <b>{deck.title}</b>.<br />Quiz đã được mở, thử kiểm tra trí nhớ nhé.</p>
        <div className="reward-box">
          {!review && studyXp ? <div className="reward-xp">+{studyXp} XP</div>
            : !review ? <div className="reward-note">Bộ này đã nhận thưởng {XP.study} XP rồi</div>
            : <div className="reward-note">Học hết cả bộ để nhận {XP.study} XP</div>}
        </div>
        {advancedUnlocked(s, deck) && !wasOpen && (
          <button className="adv-entry" onClick={() => go(`/advanced/${deck.id}`)}>
            <span className="adv-icon">🚀</span>
            <span className="adv-main"><b>Đã mở khóa Nâng cao!</b><small>Bạn nhớ hết {deck.words.length} từ rồi. Thử dùng chúng trong tình huống thật nhé</small></span>
            <span className="chev-r">›</span>
          </button>
        )}
        <div className="stack">
          <button className="btn primary big" onClick={() => go(`/quiz/${deck.id}`)}>🎯 Làm Quiz</button>
          <button className="btn ghost" onClick={() => { setQueue(words); setDoneCount(0); setStudyXp(null); }}>Học lại từ đầu</button>
          <button className="btn ghost" onClick={() => go(`/deck/${deck.id}`)}>Về chủ đề</button>
        </div>
      </div>
    );
  }

  const progress = doneCount / words.length;
  // a word is written in katakana (loanword) or hiragana/kanji (native), never both, so the other row stays empty
  const isKata = /[\u30a1-\u30fa]/.test(card.kana);
  const offset = leaving ? leaving * 500 : dx;

  return (
    <div className="screen study" style={{ ['--c' as string]: deck.color }}>
      <header className="topbar">
        <button className="icon-btn" aria-label="Đóng" onClick={() => go(`/deck/${deck.id}`)}>✕</button>
        <span className="topbar-title">{deck.emoji} {deck.title}{review && ' · ôn lại'}</span>
        <span className="icon-btn placeholder" />
      </header>

      <div className="card-stage">
        {queue[1] && <div className="flashcard ghost-card" />}
        <div
          className={`flashcard ${flipped ? 'flipped' : ''}`}
          style={{
            transform: `translateX(${offset}px) rotate(${offset / 20}deg)`,
            transition: drag.current ? 'none' : 'transform .22s ease',
            opacity: leaving ? 0 : 1,
          }}
          onPointerDown={(e) => { drag.current = { x: e.clientX, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const d = e.clientX - drag.current.x;
            if (Math.abs(d) > 6) drag.current.moved = true;
            setDx(d);
          }}
          onPointerUp={() => {
            const d = drag.current; drag.current = null;
            if (!d) return;
            if (!d.moved) { flip(); setDx(0); return; }
            if (dx > 90) answer(true); else if (dx < -90) answer(false); else setDx(0);
          }}
          onPointerCancel={() => { drag.current = null; setDx(0); }}
        >
          <div className="swipe-tag left" style={{ opacity: Math.max(0, -dx / 90) }}>Chưa nhớ</div>
          <div className="swipe-tag right" style={{ opacity: Math.max(0, dx / 90) }}>Đã nhớ</div>
          <div className="card-inner">
            <div className="face front">
              {card.emoji && <div className="card-emoji">{card.emoji}</div>}
              <div className={`card-jp ${card.emoji ? '' : 'solo'} ${card.jp.length > 6 ? 'long' : ''}`}>{card.jp}</div>
              <div className="card-romaji">{card.romaji}</div>
              <div className="hint">Chạm để lật thẻ</div>
            </div>
            <div className={`face back ${tipFor(card.id)?.note ? 'compact' : ''}`}>
              <div className="back-top">
                {card.emoji && <span className="card-emoji small">{card.emoji}</span>}
                <div>
                  <div className="card-vi">{card.vi}</div>
                  <div className="card-romaji">{card.romaji}</div>
                </div>
              </div>
              <dl className="scripts">
                <div><dt>Kanji</dt><dd className="jp">{card.kanji ?? <span className="muted">— (không dùng kanji)</span>}</dd></div>
                <div><dt>Hiragana</dt><dd className="jp">{isKata ? <span className="muted">—</span> : card.kana}</dd></div>
                <div><dt>Katakana</dt><dd className="jp">{isKata ? card.kana : <span className="muted">—</span>}</dd></div>
                <div><dt>Romaji</dt><dd>{card.romaji}</dd></div>
                {card.hanviet && <div><dt>Hán Việt</dt><dd>{card.hanviet}</dd></div>}
              </dl>
              {tipFor(card.id) ? (
                <TipText id={card.id} />
              ) : (
                <div className={`back-jp ${card.jp.length > 6 ? 'long' : ''}`}>{card.jp}</div>
              )}
            </div>
          </div>
        </div>
        <button className="speak-fab" aria-label="Nghe phát âm" onClick={() => speak(card)}>🔊</button>
      </div>

      <section className="study-progress">
        <div className="sp-row">
          <span>Tiến độ bộ thẻ</span>
          {!review && !alreadyClaimed && <span className="sp-gift">🎁 Học hết +{XP.study} XP</span>}
          <b>{doneCount}/{words.length}</b>
        </div>
        <span className="bar"><i style={{ width: `${progress * 100}%` }} /></span>
      </section>

      <footer className="study-actions">
        <button className="btn again" onClick={() => answer(false)}>↺ Chưa nhớ</button>
        <button className="btn know" onClick={() => answer(true)}>✓ Đã nhớ</button>
      </footer>
    </div>
  );
}
