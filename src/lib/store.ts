import { useEffect, useState, useSyncExternalStore } from 'react';

// ---------- progress (localStorage) ----------
export interface DeckProgress {
  known: string[];      // word ids marked "Đã nhớ"
  studied: boolean;     // finished a full study pass -> quiz unlocked
  bestQuiz?: number;    // best quiz score, 0..100
}
export interface Settings { autoplay: boolean; romajiOnFront: boolean }
interface State { decks: Record<string, DeckProgress>; settings: Settings }

const KEY = 'nihongo-flashcards-v1';
const initial: State = { decks: {}, settings: { autoplay: true, romajiOnFront: false } };

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); return { ...initial, ...s, settings: { ...initial.settings, ...s.settings } }; }
  } catch { /* ignore */ }
  return initial;
}

let state = load();
const listeners = new Set<() => void>();
function set(next: State) {
  state = next;
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const useStore = () => useSyncExternalStore(subscribe, () => state);

export const emptyProgress: DeckProgress = { known: [], studied: false };
export const deckProgress = (s: State, id: string) => s.decks[id] ?? emptyProgress;

function patchDeck(id: string, fn: (p: DeckProgress) => DeckProgress) {
  set({ ...state, decks: { ...state.decks, [id]: fn(deckProgress(state, id)) } });
}

export const actions = {
  markKnown(deckId: string, wordId: string, known: boolean) {
    patchDeck(deckId, (p) => ({
      ...p,
      known: known ? [...new Set([...p.known, wordId])] : p.known.filter((x) => x !== wordId),
    }));
  },
  finishStudy(deckId: string) { patchDeck(deckId, (p) => ({ ...p, studied: true })); },
  saveQuiz(deckId: string, score: number) {
    patchDeck(deckId, (p) => ({ ...p, bestQuiz: Math.max(p.bestQuiz ?? 0, score) }));
  },
  setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
    set({ ...state, settings: { ...state.settings, [k]: v } });
  },
  reset() { set(initial); },
};

// ---------- hash router: #/  #/deck/:id  #/study/:id  #/quiz/:id ----------
const readHash = () => location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);

export function useRoute() {
  const [parts, setParts] = useState(readHash);
  useEffect(() => {
    const on = () => { setParts(readHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return parts;
}

export const go = (path: string) => { location.hash = path; };

// Query value from the hash, e.g. #/study/family?review=a,b -> hashParam('review') = 'a,b'
export const hashParam = (k: string) => new URLSearchParams(location.hash.split('?')[1] ?? '').get(k);

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
