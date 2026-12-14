import { XpLayer } from './components/Gamify';
import { deckById } from './data/decks';
import { useRoute } from './lib/store';
import Home from './screens/Home';
import DeckScreen from './screens/DeckScreen';
import Study from './screens/Study';
import Quiz from './screens/Quiz';
import TopicsScreen from './screens/TopicsScreen';
import ExamScreen from './screens/ExamScreen';

export default function App() {
  const [page, id] = useRoute();
  const deck = id ? deckById(id) : undefined;

  const screen =
    deck && page === 'deck' ? <DeckScreen deck={deck} />
    : deck && page === 'study' ? <Study key={location.hash} deck={deck} />
    : deck && page === 'quiz' ? <Quiz key={location.hash} deck={deck} />
    : page === 'topics' ? <TopicsScreen />
    : page === 'exam' && (id === 'n5' || id === 'n4') ? <ExamScreen level={id} />
    : <Home />;
  return <>{screen}<XpLayer /></>;
}
