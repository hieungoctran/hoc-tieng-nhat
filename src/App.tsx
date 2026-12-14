import { XpLayer } from './components/Gamify';
import TabBar, { type Tab } from './components/TabBar';
import { deckById } from './data/decks';
import { lastExamLevel, useRoute } from './lib/store';
import Home from './screens/Home';
import DeckScreen from './screens/DeckScreen';
import Study from './screens/Study';
import Quiz from './screens/Quiz';
import TopicsScreen from './screens/TopicsScreen';
import ExamScreen from './screens/ExamScreen';
import ProfileScreen from './screens/ProfileScreen';

export default function App() {
  const [page, id] = useRoute();
  const deck = id ? deckById(id) : undefined;

  let tab: Tab | null = null;
  let screen;
  if (deck && page === 'deck') screen = <DeckScreen deck={deck} />;
  else if (deck && page === 'study') screen = <Study key={location.hash} deck={deck} />;
  else if (deck && page === 'quiz') screen = <Quiz key={location.hash} deck={deck} />;
  else if (page === 'topics') { tab = 'topics'; screen = <TopicsScreen />; }
  else if (page === 'exam') { tab = 'exam'; screen = <ExamScreen level={id === 'n4' || id === 'n5' ? id : lastExamLevel()} />; }
  else if (page === 'profile') { tab = 'profile'; screen = <ProfileScreen />; }
  else { tab = 'home'; screen = <Home />; }

  return <>{screen}{tab && <TabBar active={tab} />}<XpLayer /></>;
}
