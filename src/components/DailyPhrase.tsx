import DAILY from '../data/daily.json';
import { speakClip } from '../lib/audio';
import { actions, dayKey, useStore, XP } from '../lib/store';

type Phrase = { id: string; jp: string; romaji: string; vi: string; note: string };
const PHRASES = DAILY as Phrase[];

// The same phrase all day for everyone, a new one each day (cycles through the list).
function phraseFor(d: Date) {
  const days = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return PHRASES[days % PHRASES.length];
}

const WEEKDAY = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

// Home card: one everyday Japanese phrase per day, with audio, meaning and when to use it.
export default function DailyPhrase() {
  const s = useStore();
  const today = new Date();
  const p = phraseFor(today);
  const key = `daily:${dayKey(today)}`;
  const learned = s.rewards.quiz.includes(key);
  const say = () => speakClip(p.id, p.jp.replace('…', ''));

  const learn = () => {
    say();
    actions.logActivity();
    actions.claim('quiz', key);
    actions.quest('phrase');
  };

  return (
    <section className="daily">
      <div className="daily-head">
        <span>🌸 Câu nói hôm nay</span>
        <small>{WEEKDAY[today.getDay()]}, {today.getDate()}/{today.getMonth() + 1}</small>
      </div>
      <button className="daily-jp" onClick={say} aria-label="Nghe câu hôm nay">
        <span className="jp">{p.jp}</span>
        <span className="mini-speak">🔊</span>
      </button>
      <div className="daily-romaji">{p.romaji}</div>
      <div className="daily-vi">{p.vi}</div>
      <p className="daily-note">💡 {p.note}</p>
      {learned
        ? <div className="daily-done">✓ Đã học câu hôm nay · mai có câu mới</div>
        : <button className="btn primary daily-learn" onClick={learn}>✓ Tôi đã nhớ câu này <small>+{XP.quizWord} XP</small></button>}
    </section>
  );
}
