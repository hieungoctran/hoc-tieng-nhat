import { deckById } from './data/decks';
import { useRoute } from './lib/store';
import Home from './screens/Home';
import DeckScreen from './screens/DeckScreen';
import Study from './screens/Study';
import Quiz from './screens/Quiz';

export default function App() {
  const [page, id] = useRoute();
  const deck = id ? deckById(id) : undefined;

  if (deck && page === 'deck') return <DeckScreen deck={deck} />;
  if (deck && page === 'study') return <Study key={location.hash} deck={deck} />;
  if (deck && page === 'quiz') return <Quiz key={location.hash} deck={deck} />;
  return <Home />;
}
