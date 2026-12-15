import { XpLayer } from './components/Gamify';
import TabBar, { type Tab } from './components/TabBar';
import { deckById } from './data/decks';
import { grammarById } from './data/grammar';
import { lastExamLevel, useRoute } from './lib/store';
import Home from './screens/Home';
import DeckScreen from './screens/DeckScreen';
import Study from './screens/Study';
import Quiz from './screens/Quiz';
import TopicsScreen from './screens/TopicsScreen';
import ExamScreen from './screens/ExamScreen';
import ProfileScreen from './screens/ProfileScreen';
import GrammarScreen from './screens/GrammarScreen';
import GrammarPractice from './screens/GrammarPractice';
import DialogueList from './screens/DialogueList';
import DialogueScene from './screens/DialogueScene';
import { dialogueById } from './data/dialogues';

export default function App() {
  const [page, id, sub] = useRoute();
  const deck = id ? deckById(id) : undefined;
  const point = page === 'grammar' && id ? grammarById(id) : undefined;

  let tab: Tab | null = null;
  let screen;
  if (deck && page === 'deck') screen = <DeckScreen deck={deck} />;
  else if (deck && page === 'study') screen = <Study key={location.hash} deck={deck} />;
  else if (deck && page === 'quiz') screen = <Quiz key={location.hash} deck={deck} />;
  else if (point && sub === 'practice') screen = <GrammarPractice key={location.hash} point={point} />;
  else if (point) screen = <GrammarScreen key={point.id} point={point} />;
  else if (page === 'talk' && id && dialogueById(id)) screen = <DialogueScene key={location.hash} scene={dialogueById(id)!} />;
  else if (page === 'talk') screen = <DialogueList />;
  else if (page === 'topics') { tab = 'topics'; screen = <TopicsScreen />; }
  else if (page === 'exam') {
    tab = 'exam';
    screen = <ExamScreen level={id === 'n4' || id === 'n5' ? id : lastExamLevel()} mode={sub === 'grammar' ? 'grammar' : 'vocab'} />;
  }
  else if (page === 'profile') { tab = 'profile'; screen = <ProfileScreen />; }
  else { tab = 'home'; screen = <Home />; }

  return <>{screen}{tab && <TabBar active={tab} />}<XpLayer /></>;
}
