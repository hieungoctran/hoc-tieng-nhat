import { useState } from 'react';
import { KanjiReadings } from '../components/KanjiInfo';
import { StrokePlayer, WritingPad } from '../components/KanjiPad';
import { KANJI_LESSONS, kanjiAudioId, kanjiByChar, type Kanji, type KanjiLesson } from '../data/kanji';
import { fanfare, speakClip } from '../lib/audio';
import { actions, dueKanji, examPath, getState, go, lastExamLevel, shuffle } from '../lib/store';
import { useStrokes } from '../lib/useStrokes';
import { Loading } from './KanjiLearn';

const MAX_REVIEW = 20;

const dueNow = () => dueKanji(getState()).slice(0, MAX_REVIEW).flatMap((c) => kanjiByChar(c) ?? []);

// Write kanji from memory: a lesson, one kanji, or (with neither) today's reviews.
// Right order and every stroke = pass. A missed kanji comes back at the end of the round until it is written cleanly.
export default function KanjiTest({ lesson, single }: { lesson?: KanjiLesson; single?: Kanji }) {
  const [list, setList] = useState<Kanji[]>(() => single ? [single] : lesson ? shuffle(lesson.chars) : dueNow());
  const [queue, setQueue] = useState(list);
  const [missed, setMissed] = useState<string[]>([]);
  const [result, setResult] = useState<null | boolean>(null);
  const [turn, setTurn] = useState(0);
  const { data, error, retry } = useStrokes();
  const home = lesson ?? (single && KANJI_LESSONS.find((l) => l.chars.some((k) => k.c === single.c)));
  const homeId = home?.id;
  const back = () => go(homeId ? `/kanji/lesson/${homeId}` : examPath(lastExamLevel(), 'kanji'));

  if (!queue.length) {
    const left = dueKanji(getState()).length;
    const good = list.filter((k) => !missed.includes(k.c));
    return (
      <div className="screen">
        <div className="kj-end">
          <div className="kj-end-emoji">{!list.length ? '✅' : missed.length ? '💪' : '🏆'}</div>
          <h1>{list.length ? `${good.length}/${list.length} chữ đúng ngay lần đầu` : 'Không còn chữ nào cần ôn'}</h1>
          {good.length > 0 && <p className="muted">Tự viết đúng: <span className="jp">{good.map((k) => k.c).join(' ')}</span></p>}
          {missed.length > 0 && <p className="muted">Mai ôn lại: <b className="jp">{missed.join(' ')}</b></p>}
          <div className="stack">
            {!homeId && left > 0 && <button className="btn big primary" onClick={() => { const more = dueNow(); setList(more); setQueue(more); setMissed([]); }}>🔁 Ôn tiếp {left} chữ</button>}
            <button className={`btn big ${!homeId && left > 0 ? 'ghost' : 'primary'}`} onClick={back}>Xong</button>
          </div>
        </div>
      </div>
    );
  }

  const k = queue[0];
  const strokes = data?.[k.c];
  const retrying = missed.includes(k.c);
  const onDone = (clean: boolean) => {
    setResult(clean);
    actions.logActivity();
    actions.kanjiTested(k.c, clean);
    if (clean) { actions.claim('quiz', `kanji-write:${k.c}`); actions.quest('kanji'); }
    else if (!retrying) setMissed([...missed, k.c]);
    window.setTimeout(() => speakClip(kanjiAudioId(k.c, 0), k.words[0].kana), 450);
  };
  const next = () => {
    const rest = result ? queue.slice(1) : [...queue.slice(1), k];
    if (!rest.length && home && home.chars.every((x) => getState().kanji[x.c]?.passed)) {
      if (actions.claim('study', home.id)) fanfare();
    }
    setResult(null); setQueue(rest); setTurn(turn + 1);
  };

  return (
    <div className="screen kj">
      <header className="topbar">
        <button className="icon-btn" aria-label="Thoát" onClick={back}>✕</button>
        <span className="bar grow"><i style={{ width: `${((list.length - queue.length + (result ? 1 : 0)) / list.length) * 100}%` }} /></span>
        <span className="count">còn {queue.length}</span>
      </header>
      <div className="kj-title"><b>{k.hv}</b><span>{k.vi}</span></div>
      {!strokes ? <Loading error={error} retry={retry} />
        : result === false ? <StrokePlayer key={`p${turn}`} strokes={strokes} />
        : <WritingPad key={turn} strokes={strokes} mode="memory" onDone={onDone} />}
      {result === null ? <KanjiReadings k={k} />
        : <div className={`gp-feedback ${result ? 'ok' : 'no'}`}>
            <b>{result ? '✓ Đạt!' : 'Chưa đạt'}</b>
            <span>{result ? (retrying ? 'Lần này đúng rồi. Mai sẽ ôn lại chữ này.' : 'Đủ nét và đúng thứ tự.') : 'Xem lại thứ tự nét ở trên, lát nữa chữ này sẽ quay lại.'}</span>
            <span>💡 {k.tip}</span>
          </div>}
      <div className="kj-actions">
        {result !== null && <button className="btn big primary" onClick={next}>{result && queue.length === 1 ? 'Xem kết quả' : 'Tiếp →'}</button>}
      </div>
    </div>
  );
}
