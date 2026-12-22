import { useEffect, useState } from 'react';
import { questsFor, type Quest } from '../data/quests';
import { ownedStickers, STICKERS, waitingPacks } from '../data/stickers';
import { blip } from '../lib/audio';
import { actions, dayKey, go, lastExamLevel, onQuest, questCount, useStore, type QuestEvent } from '../lib/store';
import { Pack } from './Sticker';

// Today's three quests with their progress.
export function useToday() {
  const s = useStore();
  const day = dayKey(new Date());
  // the phrase of the day may have been learned on another device
  const phraseDone = s.rewards.quiz.includes(`daily:${day}`) && !questCount(s, 'phrase');
  useEffect(() => { if (phraseDone) actions.quest('phrase'); }, [phraseDone]);
  const quests = questsFor(day).map((q) => {
    const done = s.stickers.earned.includes(`${day}:${q.kind}`);
    return { ...q, done, count: done ? q.n : Math.min(q.n, questCount(s, q.kind)) };
  });
  return { quests, done: quests.filter((q) => q.done).length, packs: waitingPacks(s.stickers), owned: ownedStickers(s.stickers).size };
}

export function QuestRow({ q, open }: { q: Quest & { done: boolean; count: number }; open?: boolean }) {
  const body = (
    <>
      <span className="quest-icon">{q.done ? '✓' : q.icon}</span>
      <span className="quest-main">
        <b>{q.title}</b>
        <span className="quest-line"><span className="bar"><i style={{ width: `${(q.count / q.n) * 100}%` }} /></span><small>{q.count}/{q.n}</small></span>
      </span>
    </>
  );
  if (!open || q.done) return <div className={`quest-row ${q.done ? 'done' : ''}`}>{body}</div>;
  return <button className="quest-row" onClick={() => go(q.path(lastExamLevel()))}>{body}<span className="quest-go">Làm ›</span></button>;
}

// Home card, right under the streak.
export function QuestCard() {
  const { quests, done, packs, owned } = useToday();
  return (
    <button className="quest-card" onClick={() => go('/quests')}>
      <span className="quest-head"><b>🎒 Nhiệm vụ hôm nay</b><span>{done}/{quests.length}</span></span>
      {quests.map((q) => <QuestRow key={q.kind} q={q} />)}
      <span className={`quest-foot ${packs.length ? 'hot' : ''}`}>
        {packs.length > 0 ? `🎁 Mở ${packs.length} gói sticker` : `Bộ sưu tập ${owned}/${STICKERS.length} sticker`}<span>›</span>
      </span>
    </button>
  );
}

// App-wide: "quest done" message.
export function QuestToast() {
  const [list, setList] = useState<QuestEvent[]>([]);
  useEffect(() => onQuest((e) => {
    setList((l) => [...l, e]);
    window.setTimeout(() => blip('good'), 600);
    window.setTimeout(() => setList((l) => l.filter((x) => x.id !== e.id)), 3600);
  }), []);
  return (
    <div className="quest-toasts" aria-live="polite">
      {list.map((e) => (
        <div key={e.id} className={`quest-toast ${e.gold ? 'gold' : ''}`}>
          <Pack gold={e.gold} />
          <span><b>{e.gold ? 'Xong cả 3 nhiệm vụ!' : 'Xong nhiệm vụ!'}</b><small>{e.gold ? 'Nhận thêm 1 gói vàng' : e.title}</small></span>
        </div>
      ))}
    </div>
  );
}
