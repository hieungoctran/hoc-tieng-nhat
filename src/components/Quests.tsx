import { useEffect, useState } from 'react';
import { questFor, questLevel, questPack, type Task } from '../data/quests';
import { isGold, ownedStickers, STICKERS, waitingPacks } from '../data/stickers';
import { blip } from '../lib/audio';
import { actions, dayKey, go, lastExamLevel, onQuest, questCount, useStore, type QuestEvent } from '../lib/store';
import { Pack } from './Sticker';

// Today's date, updated when midnight passes while the app is open or in the background.
function useDay() {
  const [day, setDay] = useState(() => dayKey(new Date()));
  useEffect(() => {
    const check = () => setDay(dayKey(new Date()));
    const timer = window.setInterval(check, 30000);
    document.addEventListener('visibilitychange', check);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', check); };
  }, []);
  return day;
}

// The current quest with the progress of its tasks.
export function useToday() {
  const s = useStore();
  const day = useDay();
  useEffect(() => { actions.settleQuest(); }, [s, day]);
  const level = questLevel(s.stickers.earned, day);
  const tasks = questFor(day, level).map((t) => {
    const learned = t.kind === 'phrase' && s.rewards.quiz.includes(`daily:${day}`);   // maybe on another device
    const count = learned ? t.n : Math.min(t.n, questCount(s, t.kind));
    return { ...t, done: count >= t.n, count };
  });
  return {
    level, tasks, done: tasks.filter((t) => t.done).length, gold: isGold(questPack(day, level)),
    packs: waitingPacks(s.stickers), owned: ownedStickers(s.stickers).size,
  };
}

function start(q: Task) {
  go(q.path(lastExamLevel()));
  // today's phrase is on the home screen itself, further down
  if (q.kind === 'phrase') window.setTimeout(() => document.querySelector('.daily')?.scrollIntoView({ block: 'center' }), 120);
}

// One task; unless it is done, tapping it goes straight to where it is played.
export function QuestRow({ q }: { q: Task & { done: boolean; count: number } }) {
  const body = (
    <>
      <span className="quest-icon">{q.done ? '✓' : q.icon}</span>
      <span className="quest-main">
        <b>{q.title}</b>
        <span className="quest-line"><span className="bar"><i style={{ width: `${(q.count / q.n) * 100}%` }} /></span><small>{q.count}/{q.n}</small></span>
      </span>
    </>
  );
  if (q.done) return <div className="quest-row done">{body}</div>;
  return <button className="quest-row" onClick={() => start(q)}>{body}<span className="quest-go">Làm ›</span></button>;
}

// Home card, right under the streak.
export function QuestCard() {
  const { level, tasks, done, packs, owned } = useToday();
  return (
    <section className="quest-card">
      <button className="quest-head" onClick={() => go('/quests')}><b>🎒 Quest {level} hôm nay</b><span>{done}/{tasks.length}</span></button>
      {tasks.map((q) => <QuestRow key={q.kind} q={q} />)}
      <button className={`quest-foot ${packs.length ? 'hot' : ''}`} onClick={() => go('/quests')}>
        {packs.length > 0 ? `🎁 Mở ${packs.length} gói sticker` : `Bộ sưu tập ${owned}/${STICKERS.length} sticker`}<span>›</span>
      </button>
    </section>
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
          <span><b>Xong Quest {e.level}!</b><small>Nhận 1 {e.gold ? 'gói vàng' : 'gói sticker'} · Quest {e.level + 1} đã mở</small></span>
        </div>
      ))}
    </div>
  );
}
