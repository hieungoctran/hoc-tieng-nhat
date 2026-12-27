import { QuestToast } from './components/Quests';
import { XpLayer } from './components/Gamify';
import Keyboard from './components/Keyboard';
import TabBar, { type Tab } from './components/TabBar';
import { deckById, EXAM_LEVELS } from './data/decks';
import { hasAdvanced } from './data/advanced';
import { grammarById } from './data/grammar';
import { lastExamLevel, useRoute } from './lib/store';
import Home from './screens/Home';
import DeckScreen from './screens/DeckScreen';
import Study from './screens/Study';
import Quiz from './screens/Quiz';
import TopicsScreen from './screens/TopicsScreen';
import ExamScreen, { ExamList } from './screens/ExamScreen';
import ProfileScreen from './screens/ProfileScreen';
import GrammarScreen from './screens/GrammarScreen';
import GrammarPractice from './screens/GrammarPractice';
import DialogueList from './screens/DialogueList';
import DialogueScene from './screens/DialogueScene';
import KanjiLessonScreen from './screens/KanjiLesson';
import KanjiLearn from './screens/KanjiLearn';
import KanjiTest from './screens/KanjiTest';
import KanjiSaved from './screens/KanjiSaved';
import QuestPage from './screens/QuestPage';
import PictureList from './screens/PictureList';
import Reflex from './screens/Reflex';
import Advanced from './screens/Advanced';
import PictureGame from './screens/PictureGame';
import { pictureById } from './data/pictures';
import { kanjiByHex, kanjiLessonById } from './data/kanji';
import { dialogueById } from './data/dialogues';

export default function App() {
  const [page, id, sub] = useRoute();
  const deck = id ? deckById(id) : undefined;
  const lesson = page === 'kanji' && sub ? kanjiLessonById(sub) : undefined;
  const kanji = page === 'kanji' && sub ? kanjiByHex(sub) : undefined;
  const point = page === 'grammar' && id ? grammarById(id) : undefined;

  const picture = page === 'picture' && id ? pictureById(id) : undefined;
  const quick = page === 'quick' ? EXAM_LEVELS.find((l) => l.id === id)?.id : undefined;

  let tab: Tab | null = null;
  let screen;
  if (deck && page === 'deck') screen = <DeckScreen deck={deck} />;
  else if (deck && page === 'study') screen = <Study key={location.hash} deck={deck} />;
  else if (deck && page === 'quiz') screen = <Quiz key={location.hash} deck={deck} />;
  else if (deck && hasAdvanced(deck) && page === 'advanced') screen = <Advanced key={deck.id} deck={deck} />;
  else if (page === 'quick' && quick && sub === 'vocab') screen = <Quiz key={location.hash} quick={quick} />;
  else if (page === 'quick' && quick && sub === 'grammar') screen = <GrammarPractice key={location.hash} quick={quick} />;
  else if (point && sub === 'practice') screen = <GrammarPractice key={location.hash} point={point} />;
  else if (point) screen = <GrammarScreen key={point.id} point={point} />;
  else if (page === 'talk' && id && dialogueById(id)) screen = <DialogueScene key={location.hash} scene={dialogueById(id)!} />;
  else if (lesson && id === 'lesson') screen = <KanjiLessonScreen lesson={lesson} />;
  else if (id === 'learn' && (lesson || kanji)) screen = <KanjiLearn key={location.hash} lesson={lesson} single={kanji} />;
  else if (id === 'test' && (lesson || kanji)) screen = <KanjiTest key={location.hash} lesson={lesson} single={kanji} />;
  else if (page === 'kanji' && id === 'saved') screen = <KanjiSaved />;
  else if (page === 'kanji' && id === 'learn' && sub === 'saved') screen = <KanjiLearn key={location.hash} />;
  else if (page === 'kanji' && id === 'test' && sub === 'saved') screen = <KanjiTest key={location.hash} saved />;
  else if (page === 'kanji' && id === 'review') screen = <KanjiTest key={location.hash} />;
  else if (picture) screen = <PictureGame key={picture.id} pic={picture} />;
  else if (page === 'picture') screen = <PictureList />;
  else if (page === 'talk') screen = <DialogueList />;
  else if (page === 'reflex') screen = <Reflex />;
  else if (page === 'quests') screen = <QuestPage />;
  else if (page === 'topics') { tab = 'topics'; screen = <TopicsScreen />; }
  else if (page === 'exam') {
    const level = id === 'n4' || id === 'n5' ? id : lastExamLevel();
    if (sub === 'vocab' || sub === 'grammar' || sub === 'kanji') screen = <ExamList key={sub} level={level} mode={sub} />;
    else { tab = 'exam'; screen = <ExamScreen level={level} />; }
  }
  else if (page === 'profile') { tab = 'profile'; screen = <ProfileScreen />; }
  else { tab = 'home'; screen = <Home />; }

  return <>{screen}{tab && <TabBar active={tab} />}<XpLayer /><QuestToast /><Keyboard /></>;
}
