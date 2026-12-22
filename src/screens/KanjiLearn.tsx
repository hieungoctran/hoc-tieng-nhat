import { useState } from 'react';
import { KanjiReadings, KanjiWords } from '../components/KanjiInfo';
import { StrokePlayer, WritingPad } from '../components/KanjiPad';
import { hexOf, kanjiAudioId, KANJI_LESSONS, type Kanji, type KanjiLesson } from '../data/kanji';
import { speakClip } from '../lib/audio';
import { actions, getState, go } from '../lib/store';
import { useStrokes } from '../lib/useStrokes';

// Learn a lesson's kanji (or a single one): look at it, then trace every stroke with the guide.
export default function KanjiLearn({ lesson, single }: { lesson?: KanjiLesson; single?: Kanji }) {
  const home = lesson ?? KANJI_LESSONS.find((l) => l.chars.some((k) => k.c === single!.c))!;
  const list = lesson ? lesson.chars : [single!];
  // continue from the first kanji not traced yet; when all are, start again
  const [i, setI] = useState(() => Math.max(0, list.findIndex((k) => !getState().kanji[k.c])));
  const [step, setStep] = useState<'look' | 'write'>('look');
  const [round, setRound] = useState(0);
  const [traced, setTraced] = useState(false);
  const { data, error, retry } = useStrokes();
  const back = () => go(`/kanji/lesson/${home.id}`);

  if (i >= list.length) {
    return (
      <div className="screen">
        <div className="kj-end">
          <div className="kj-end-emoji">✍️</div>
          <h1>Đã viết xong {list.length} chữ theo mẫu!</h1>
          <p className="kj-end-chars jp">{list.map((k) => k.c).join(' ')}</p>
          <p className="muted">Giờ thử tự viết lại, không có mẫu. Đúng thứ tự và đủ nét thì chữ được đánh dấu là đã thuộc.</p>
          <div className="stack">
            <button className="btn big primary" onClick={() => go(`/kanji/test/${home.id}`)}>🧠 Kiểm tra ngay</button>
            <button className="btn big ghost" onClick={back}>Để sau</button>
          </div>
        </div>
      </div>
    );
  }

  const k = list[i];
  const strokes = data?.[k.c];
  const onTraced = () => {
    setTraced(true);
    actions.kanjiTraced(k.c);
    actions.logActivity();
    actions.quest('kanji');
    actions.claim('quiz', `kanji-trace:${k.c}`);
    window.setTimeout(() => speakClip(kanjiAudioId(k.c, 0), k.words[0].kana), 350);
  };
  const again = () => { setTraced(false); setRound((r) => r + 1); };
  const next = () => { setTraced(false); setStep('look'); setI(i + 1); window.scrollTo(0, 0); };

  return (
    <div className="screen kj">
      <header className="topbar">
        <button className="icon-btn" aria-label="Quay lại" onClick={() => (step === 'write' ? (setStep('look'), setTraced(false)) : back())}>←</button>
        {lesson ? <span className="bar grow"><i style={{ width: `${((i + (traced ? 1 : 0)) / list.length) * 100}%` }} /></span> : <span className="topbar-title">Kanji</span>}
        {lesson ? <span className="count">{i + 1}/{list.length}</span> : <span className="icon-btn placeholder" />}
      </header>

      <div className="kj-title"><b>{k.hv}</b><span>{k.vi}</span></div>

      {!strokes ? <Loading error={error} retry={retry} />
        : step === 'look' ? <StrokePlayer key={k.c} strokes={strokes} />
        : <WritingPad key={`${k.c}-${round}`} strokes={strokes} mode="trace" onDone={onTraced} />}

      {step === 'look' ? (
        <>
          <div className="kj-tip">💡 {k.tip}</div>
          <KanjiReadings k={k} />
          <KanjiWords k={k} />
          <div className="kj-actions"><button className="btn big primary" disabled={!strokes} onClick={() => setStep('write')}>✍️ Viết theo mẫu</button></div>
        </>
      ) : (
        <div className="kj-actions two">
          <button className="btn big ghost" onClick={again}>↻ Viết lại</button>
          {lesson ? <button className="btn big primary" disabled={!traced} onClick={next}>{i + 1 < list.length ? 'Chữ tiếp →' : 'Hoàn thành'}</button>
            : <button className="btn big primary" disabled={!traced} onClick={() => go(`/kanji/test/${hexOf(k.c)}`)}>🧠 Tự viết</button>}
        </div>
      )}
    </div>
  );
}

export function Loading({ error, retry }: { error: boolean; retry: () => void }) {
  return <div className="kj-loading">{error ? <>⚠️ Chưa tải được dữ liệu nét chữ.<button className="btn ghost" onClick={retry}>↻ Thử lại</button></> : 'Đang tải nét chữ…'}</div>;
}
