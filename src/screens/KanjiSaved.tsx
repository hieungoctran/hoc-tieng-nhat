import { useState } from 'react';
import { Bookmark } from '../components/SaveKanji';
import { hexOf, kanjiByChar } from '../data/kanji';
import { actions, examPath, getState, go, isDue, lastExamLevel, savedKanji, useStore } from '../lib/store';

// Kanji bookmarked from quiz answers: practise writing them, or take the bookmark off.
export default function KanjiSaved() {
  const s = useStore();
  // a kanji whose bookmark was just taken off stays until the page is left, so a wrong tap can be undone
  const [chars] = useState(() => savedKanji(getState()).flatMap((c) => kanjiByChar(c) ?? []));
  const count = savedKanji(s).length;
  const passed = chars.filter((k) => s.saved[k.c]?.on && s.kanji[k.c]?.passed).length;
  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" aria-label="Quay lại" onClick={() => go(examPath(lastExamLevel(), 'kanji'))}>←</button>
        <span className="topbar-title">Kanji đã lưu</span>
        <span className="icon-btn placeholder" />
      </header>
      {!chars.length ? (
        <div className="kj-end">
          <span className="kj-saved-empty"><Bookmark on /></span>
          <h1>Chưa lưu chữ nào</h1>
          <p className="muted">Khi luyện phản xạ, làm Quick test, quiz hoặc bài ngữ pháp, chạm vào dấu trang cạnh chữ kanji ở phần đáp án. Chữ đó sẽ nằm ở đây để luyện viết.</p>
          <div className="stack"><button className="btn big primary" onClick={() => go('/reflex')}>⚡ Luyện phản xạ</button></div>
        </div>
      ) : (
        <>
          <p className="kj-sub">{count} chữ · Tự viết được {passed}/{count}</p>
          <div className="kj-grid">
            {chars.map((k) => {
              const on = !!s.saved[k.c]?.on;
              const p = s.kanji[k.c];
              const state = !p ? '' : !p.passed ? 'learned' : isDue(p) ? 'due' : 'passed';
              return (
                <div key={k.c} className={`kj-saved ${on ? '' : 'off'}`}>
                  <button className={`kj-cell ${state}`} onClick={() => go(`/kanji/learn/${hexOf(k.c)}?from=saved`)}>
                    <span className="kj-cell-c jp">{k.c}</span>
                    <b>{k.hv}</b>
                    <small>{k.vi}</small>
                    {state && <span className="kj-cell-tag">{state === 'learned' ? '✏️' : state === 'due' ? '🔁' : '✓'}</span>}
                  </button>
                  <button className="kj-unsave" aria-pressed={on} aria-label={`${on ? 'Bỏ lưu' : 'Lưu lại'} chữ ${k.c}`} onClick={() => actions.saveKanji(k.c, !on)}><Bookmark on={on} /></button>
                </div>
              );
            })}
          </div>
          <p className="kj-legend">✏️ đã viết theo mẫu · ✓ đã tự viết được · 🔁 đến hạn ôn</p>
          <div className="bottom-bar kj-start">
            <button className="btn big primary" disabled={!count} onClick={() => go('/kanji/learn/saved')}>✍️ Luyện viết</button>
            <button className="btn big ghost" disabled={!count} onClick={() => go('/kanji/test/saved')}>🧠 Kiểm tra trí nhớ</button>
          </div>
        </>
      )}
    </div>
  );
}
