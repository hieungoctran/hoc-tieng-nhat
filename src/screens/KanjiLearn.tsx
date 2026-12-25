import { useState } from 'react';
import { KanjiReadings, KanjiWords } from '../components/KanjiInfo';
import { StrokePlayer, WritingPad } from '../components/KanjiPad';
import { hexOf, isExtraKanji, kanjiAudioId, kanjiByChar, lessonOf, type Kanji, type KanjiLesson } from '../data/kanji';
import { speakClip } from '../lib/audio';
import { actions, getState, go, hashParam, savedKanji } from '../lib/store';
import { useStrokes } from '../lib/useStrokes';

// Learn a lesson's kanji, the bookmarked ones, or a single one: look at it, then trace every stroke with the guide.
export default function KanjiLearn({ lesson, single }: { lesson?: KanjiLesson; single?: Kanji }) {
  const [list] = useState(() => (single ? [single] : lesson ? lesson.chars : savedKanji(getState()).flatMap((c) => kanjiByChar(c) ?? [])));
  const fromSaved = hashParam('from') === 'saved';
  const home = lesson ?? (single && !fromSaved ? lessonOf(single.c) : undefined);   // none: the bookmarked kanji
  // continue from the first kanji not traced yet; when all are, start again
  const [i, setI] = useState(() => Math.max(0, list.findIndex((k) => !getState().kanji[k.c])));
  const [step, setStep] = useState<'look' | 'write'>('look');
  const [round, setRound] = useState(0);
  const [traced, setTraced] = useState(false);
  const { data, error, retry } = useStrokes(list.some((k) => isExtraKanji(k.c)));
  const back = () => go(home ? `/kanji/lesson/${home.id}` : '/kanji/saved');

  if (!list.length) { back(); return null; }
  if (i >= list.length) {
    return (
      <div className="screen">
        <div className="kj-end">
          <div className="kj-end-emoji">✍️</div>
          <h1>Đã viết xong {list.length} chữ theo mẫu!</h1>
          <p className="kj-end-chars jp">{list.map((k) => k.c).join(' ')}</p>
          <p className="muted">Giờ thử tự viết lại, không có mẫu. Đúng thứ tự và đủ nét thì chữ được đánh dấu là đã thuộc.</p>
          <div className="stack">
            <button className="btn big primary" onClick={() => go(`/kanji/test/${home?.id ?? 'saved'}`)}>🧠 Kiểm tra ngay</button>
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
    window.setTimeout(() => speakClip(kanjiAudioId(k, 0), k.words[0].kana), 350);
  };
  const again = () => { setTraced(false); setRound((r) => r + 1); };
  const next = () => { setTraced(false); setStep('look'); setI(i + 1); window.scrollTo(0, 0); };

  return (
    <div className="screen kj">
      <header className="topbar">
        <button className="icon-btn" aria-label="Quay lại" onClick={() => (step === 'write' ? (setStep('look'), setTraced(false)) : back())}>←</button>
        {!single ? <span className="bar grow"><i style={{ width: `${((i + (traced ? 1 : 0)) / list.length) * 100}%` }} /></span> : <span className="topbar-title">Kanji</span>}
        {!single ? <span className="count">{i + 1}/{list.length}</span> : <span className="icon-btn placeholder" />}
      </header>

      <div className="kj-title"><b>{k.hv}</b><span>{k.vi}</span></div>

      {!strokes ? <Loading error={error} retry={retry} />
        : step === 'look' ? <StrokePlayer key={k.c} strokes={strokes} />
        : <WritingPad key={`${k.c}-${round}`} strokes={strokes} mode="trace" onDone={onTraced} />}

      {step === 'look' ? (
        <>
          {k.tip && <div className="kj-tip">💡 {k.tip}</div>}
          <KanjiReadings k={k} />
          <KanjiWords k={k} />
          <div className="kj-actions"><button className="btn big primary" disabled={!strokes} onClick={() => setStep('write')}>✍️ Viết theo mẫu</button></div>
        </>
      ) : (
        <div className="kj-actions two">
          <button className="btn big ghost" onClick={again}>↻ Viết lại</button>
          {!single ? <button className="btn big primary" disabled={!traced} onClick={next}>{i + 1 < list.length ? 'Chữ tiếp →' : 'Hoàn thành'}</button>
            : <button className="btn big primary" disabled={!traced} onClick={() => go(`/kanji/test/${hexOf(k.c)}${fromSaved ? '?from=saved' : ''}`)}>🧠 Tự viết</button>}
        </div>
      )}
    </div>
  );
}

export function Loading({ error, retry }: { error: boolean; retry: () => void }) {
  return <div className="kj-loading">{error ? <>⚠️ Chưa tải được dữ liệu nét chữ.<button className="btn ghost" onClick={retry}>↻ Thử lại</button></> : 'Đang tải nét chữ…'}</div>;
}
