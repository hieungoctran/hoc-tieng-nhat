import DeckCard from '../components/DeckCard';
import JpLookup from '../components/JpLookup';
import DailyPhrase from '../components/DailyPhrase';
import { KanjiEntry } from './KanjiList';
import { PictureEntry } from './PictureList';
import { ReflexEntry } from './Reflex';
import { ExamEntry } from './ExamScreen';
import { TalkEntry } from './DialogueList';
import { DECKS, EXAM_LEVELS } from '../data/decks';
import { GRAMMAR, grammarKey } from '../data/grammar';
import { QuestCard } from '../components/Quests';
import { KeysButton } from '../components/Keyboard';
import { StreakGrid } from '../components/Gamify';
import { deckProgress, examPath, go, useStore } from '../lib/store';

// Trang chủ tab: streak, quests, a card for each way to practise, and a few suggested topics.
export default function Home() {
  const s = useStore();
  // Suggest topics not studied yet; once all are done, just the first few.
  const fresh = DECKS.filter((d) => !deckProgress(s, d.id).studied && d.id !== s.last);
  const suggested = (fresh.length ? fresh : DECKS).slice(0, 4);
  // Next two grammar points not practised yet, N5 before N4.
  const grammarNext = GRAMMAR.filter((g) => !deckProgress(s, grammarKey(g.id)).studied).slice(0, 2);

  return (
    <div className="screen with-tabs">
      <header className="home-head">
        <div>
          <div className="eyebrow">にほんご フラッシュ</div>
          <h1>Học tiếng Nhật</h1>
        </div>
        <KeysButton />
      </header>

      <StreakGrid />

      <QuestCard />

      <JpLookup />

      <DailyPhrase />

      <ReflexEntry />

      <TalkEntry />

      <PictureEntry />

      <KanjiEntry />

      <ExamEntry />

      {grammarNext.length > 0 && (
        <>
          <div className="section-head">
            <h2 className="section-title">Ngữ pháp hôm nay</h2>
            <button className="see-all" onClick={() => go(examPath(undefined, 'grammar'))}>Tất cả →</button>
          </div>
          <div className="g-today">
            {grammarNext.map((g) => (
              <button key={g.id} style={{ ['--c' as string]: EXAM_LEVELS.find((l) => l.id === g.level)!.color }} onClick={() => go(`/grammar/${g.id}`)}>
                <span className="g-today-lv">{g.level.toUpperCase()}</span>
                <b className="jp">{g.title}</b>
                <small>{g.vi}</small>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="section-head">
        <h2 className="section-title">Gợi ý cho bạn</h2>
        <button className="see-all" onClick={() => go('/topics')}>Xem tất cả ({DECKS.length}) →</button>
      </div>
      <div className="deck-grid">
        {suggested.map((d) => <DeckCard key={d.id} deck={d} />)}
      </div>
    </div>
  );
}
