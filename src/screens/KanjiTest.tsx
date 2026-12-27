import { useState } from 'react';
import { KanjiReadings } from '../components/KanjiInfo';
import { StrokePlayer, WritingPad } from '../components/KanjiPad';
import { isExtraKanji, kanjiAudioId, kanjiByChar, lessonOf, type Kanji, type KanjiLesson } from '../data/kanji';
import { fanfare, speakClip } from '../lib/audio';
import { actions, dueKanji, examPath, getState, go, hashParam, lastExamLevel, savedKanji, shuffle } from '../lib/store';
import { useStrokes } from '../lib/useStrokes';
import { Loading } from './KanjiLearn';

const MAX_REVIEW = 20;

const dueNow = () => dueKanji(getState()).slice(0, MAX_REVIEW).flatMap((c) => kanjiByChar(c) ?? []);

// Bookmarked kanji, the ones not written from memory yet first.
const savedNow = () => {
  const s = getState(), all = savedKanji(s), done = (c: string) => Number(!!s.kanji[c]?.passed);
  return shuffle(all.sort((a, b) => done(a) - done(b)).slice(0, MAX_REVIEW)).flatMap((c) => kanjiByChar(c) ?? []);
};

// Write kanji from memory: a lesson, one kanji, the bookmarked ones, or (with none of these) today's reviews.
// More than 80% of the strokes right = pass. A missed kanji comes back at the end of the round until it is written cleanly.
export default function KanjiTest({ lesson, single, saved }: { lesson?: KanjiLesson; single?: Kanji; saved?: boolean }) {
  const [list, setList] = useState<Kanji[]>(() => single ? [single] : lesson ? shuffle(lesson.chars) : saved ? savedNow() : dueNow());
  const [queue, setQueue] = useState(list);
  const [missed, setMissed] = useState<string[]>([]);
  const [result, setResult] = useState<null | boolean>(null);
  const [slips, setSlips] = useState(0);
  const [turn, setTurn] = useState(0);
  const { data, error, retry } = useStrokes(list.some((k) => isExtraKanji(k.c)));
  const home = lesson ?? (single && lessonOf(single.c));
  const toSaved = saved || hashParam('from') === 'saved' || (!!single && !home);
  const homeId = home?.id;
  const reviewing = !lesson && !single && !saved;
  const back = () => go(toSaved ? '/kanji/saved' : homeId ? `/kanji/lesson/${homeId}` : examPath(lastExamLevel(), 'kanji'));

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
            {reviewing && left > 0 && <button className="btn big primary" onClick={() => { const more = dueNow(); setList(more); setQueue(more); setMissed([]); }}>🔁 Ôn tiếp {left} chữ</button>}
            <button className={`btn big ${reviewing && left > 0 ? 'ghost' : 'primary'}`} onClick={back}>Xong</button>
          </div>
        </div>
      </div>
    );
  }

  const k = queue[0];
  const strokes = data?.[k.c];
  const retrying = missed.includes(k.c);
  const onDone = (clean: boolean, wrong: number) => {
    setResult(clean); setSlips(wrong);
    actions.logActivity();
    actions.kanjiTested(k.c, clean);
    if (clean) { actions.claim('quiz', `kanji-write:${k.c}`); actions.quest('kanji'); }
    else if (!retrying) setMissed([...missed, k.c]);
    window.setTimeout(() => speakClip(kanjiAudioId(k, 0), k.words[0].kana), 450);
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
      {result === null ? (isExtraKanji(k.c) ? <div className="kj-box kj-hint"><span className="jp">{k.words[0].kana}</span><small>{k.words[0].vi}</small></div> : <KanjiReadings k={k} />)
        : <div className={`gp-feedback ${result ? 'ok' : 'no'}`}>
            <b>{result ? '✓ Đạt!' : 'Chưa đạt'}</b>
            <span>{result ? (retrying ? 'Lần này đúng rồi. Mai sẽ ôn lại chữ này.' : slips ? 'Bạn viết đúng hơn 80% số nét.' : 'Đủ nét và đúng thứ tự.') : 'Xem lại thứ tự nét ở trên, lát nữa chữ này sẽ quay lại.'}</span>
            {k.tip && <span>💡 {k.tip}</span>}
          </div>}
      <div className="kj-actions">
        {result !== null && <button className="btn big primary" onClick={next}>{result && queue.length === 1 ? 'Xem kết quả' : 'Tiếp →'}</button>}
      </div>
    </div>
  );
}
