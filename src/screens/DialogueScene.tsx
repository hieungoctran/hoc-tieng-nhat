import { useEffect, useMemo, useRef, useState } from 'react';
import { DIALOGUES, dialogueAudioId, dialogueKey, starsFor, type Dialogue, type Line, type MeTurn } from '../data/dialogues';
import { blip, fanfare, speakClip } from '../lib/audio';
import { actions, go, shuffle } from '../lib/store';

const VI_KEY = 'nihongo-talk-show-vi';

type Bubble = Line & { side: 'npc' | 'me'; audio: string; wrong?: boolean; react?: boolean };

// One dialogue scene as a chat: the character speaks, the learner picks a reply.
// A wrong reply gets the character's (comic) reaction and an explanation, then the learner tries again.
export default function DialogueScene({ scene }: { scene: Dialogue }) {
  const [t, setT] = useState(0); // turns before t are done
  const [tried, setTried] = useState<Record<number, number[]>>({}); // wrong options picked, per turn
  const [showVi, setShowVi] = useState(() => localStorage.getItem(VI_KEY) === '1');
  const [xp, setXp] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null); // turn whose right reply is being read out
  const endRef = useRef<HTMLDivElement>(null);

  const turn = scene.turns[t];
  const finished = t >= scene.turns.length;
  const mistakes = Object.values(tried).reduce((n, a) => n + a.length, 0);
  const lastTried = turn?.who === 'me' ? tried[t]?.at(-1) : undefined;
  const order = useMemo(() => (turn?.who === 'me' ? shuffle(turn.options.map((_, k) => k)) : []), [t]); // eslint-disable-line react-hooks/exhaustive-deps

  // Everything said so far, wrong attempts (and the reactions to them) included.
  const bubbles: Bubble[] = [];
  scene.turns.slice(0, Math.min(t + 1, scene.turns.length)).forEach((tu, n) => {
    if (tu.who === 'npc') {
      bubbles.push({ jp: tu.jp, romaji: tu.romaji, vi: tu.vi, side: 'npc', audio: dialogueAudioId(scene.id, n) });
      return;
    }
    for (const k of tried[n] ?? []) {
      const o = tu.options[k];
      bubbles.push({ jp: o.jp, romaji: o.romaji, vi: o.vi, side: 'me', audio: '', wrong: true });
      bubbles.push({ ...o.react!, side: 'npc', audio: dialogueAudioId(scene.id, n, k), react: true });
    }
    if (n < t || answered === n) {
      const ok = tu.options.find((o) => o.ok)!;
      bubbles.push({ jp: ok.jp, romaji: ok.romaji, vi: ok.vi, side: 'me', audio: dialogueAudioId(scene.id, n) });
    }
  });

  // A character line plays and the story moves on by itself.
  useEffect(() => {
    if (turn?.who !== 'npc') return;
    speakClip(dialogueAudioId(scene.id, t), turn.jp);
    const id = window.setTimeout(() => setT(t + 1), 1100 + turn.jp.length * 90);
    return () => window.clearTimeout(id);
  }, [t]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [bubbles.length, lastTried, finished, answered]);

  // Scene done: stars, one-time XP, streak.
  useEffect(() => {
    if (!finished) return;
    const key = dialogueKey(scene.id);
    actions.saveQuiz(key, starsFor(mistakes));
    actions.finishStudy(key);
    setXp(actions.claim('study', key));
    fanfare();
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (k: number) => {
    const me = turn as MeTurn;
    const o = me.options[k];
    actions.logActivity();
    if (o.ok) {
      blip('good');
      setAnswered(t);
      window.setTimeout(() => speakClip(dialogueAudioId(scene.id, t), o.jp), 300);
      // the next character line comes once the reply has been read out
      window.setTimeout(() => { setAnswered(null); setT(t + 1); }, 1400 + o.jp.length * 110);
    } else {
      blip('bad');
      setTried((x) => ({ ...x, [t]: [...(x[t] ?? []), k] }));
      window.setTimeout(() => speakClip(dialogueAudioId(scene.id, t, k), o.react!.jp), 350);
    }
  };

  const toggleVi = () => {
    localStorage.setItem(VI_KEY, showVi ? '0' : '1');
    setShowVi(!showVi);
  };

  const next = DIALOGUES[DIALOGUES.indexOf(scene) + 1];
  const stars = starsFor(mistakes);

  return (
    <div className="screen talk">
      <header className="talk-top">
        <button className="icon-btn" onClick={() => go('/talk')} aria-label="Đóng">✕</button>
        <div className="talk-title">
          <b>{scene.emoji} {scene.title}</b>
          <small>{scene.vi}</small>
        </div>
        <button className={`talk-vi ${showVi ? 'on' : ''}`} onClick={toggleVi}>{showVi ? 'Ẩn nghĩa' : 'Hiện nghĩa'}</button>
      </header>

      <div className="talk-chat">
        {bubbles.map((b, n) => (
          <div key={n} className={`talk-row ${b.side} ${b.wrong ? 'wrong' : ''} ${b.react ? 'react' : ''}`}>
            {b.side === 'npc' && <span className="talk-avatar">{scene.npc.emoji}</span>}
            <button className="talk-bubble" onClick={() => b.audio && speakClip(b.audio, b.jp)} disabled={!b.audio}>
              <span className="jp">{b.jp}</span>
              <small>{b.romaji}</small>
              {(showVi || b.wrong) && <em>{b.vi}</em>}
              {b.audio && <span className="talk-speak">🔊</span>}
            </button>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {turn?.who === 'me' && answered !== t && (
        <div className="talk-choices">
          {lastTried !== undefined && <div className="talk-explain">💡 {turn.options[lastTried].explain}</div>}
          <div className="talk-prompt">🗨️ {turn.prompt}</div>
          {order.map((k) => {
            const o = turn.options[k];
            const used = tried[t]?.includes(k);
            return (
              <button key={k} className={`talk-opt ${used ? 'used' : ''}`} disabled={used} onClick={() => pick(k)}>
                <span className="jp">{o.jp}</span>
                <small>{o.romaji}</small>
              </button>
            );
          })}
        </div>
      )}

      {finished && (
        <div className="talk-end">
          <div className="talk-stars">{[1, 2, 3].map((n) => <span key={n} className={n <= stars ? 'on' : ''}>★</span>)}</div>
          <b>{stars === 3 ? 'Hoàn hảo!' : stars === 2 ? 'Tốt lắm!' : 'Xong cảnh rồi!'}</b>
          <p className="muted">{mistakes === 0 ? 'Không chọn sai lần nào.' : `Chọn sai ${mistakes} lần.`}{xp > 0 && <> · <b className="xp-plus">+{xp} XP</b></>}</p>
          <div className="stack">
            {next && <button className="btn primary big" onClick={() => go(`/talk/${next.id}`)}>Cảnh tiếp: {next.emoji} {next.title} →</button>}
            <button className="btn ghost" onClick={() => { setT(0); setTried({}); setXp(0); setAnswered(null); }}>↻ Chơi lại</button>
            <button className="btn ghost" onClick={() => go('/talk')}>Về danh sách</button>
          </div>
        </div>
      )}
    </div>
  );
}
