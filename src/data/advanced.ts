// "Nâng cao": use each word of a deck in a real situation, unlocked once every word of the deck is known.
// Written in scripts/advanced/*.txt and built by scripts/build_advanced.mjs. Audio: public/audio/a-<word id>.mp3.
import type { Deck } from './decks';

export interface AdvancedQ {
  sit: string;                  // the situation, in Vietnamese
  jp: string; jpRomaji: string; // the question, or the whole sentence of a fill-the-blank
  vi: string;                   // what jp means
  blank?: [number, number];     // where the word stands in jp; without it, jp is a question to answer
  form?: string;                // the ending the blank needs: ました, て, ...
  ansJp: string; ans: string;   // the model answer (for a blank: what goes in it)
  accept: string[];             // every answer that counts, in romaji
}

export const ADVANCED_COUNT = 10;
export const advancedKey = (deckId: string) => `adv:${deckId}`;       // its `studied` flag = unlocked for good
export const advancedReward = (wordId: string) => `adv:${wordId}`;    // in rewards.quiz = used right at least once
export const advancedAudioId = (wordId: string) => `a-${wordId}`;
export const hasAdvanced = (deck: Deck) => deck.level !== 'n4';

let data: Promise<Record<string, AdvancedQ>> | null = null;
// Its own file, fetched when the part is opened.
export function loadAdvanced() {
  data ??= import('./advanced.json').then((m) => m.default as unknown as Record<string, AdvancedQ>);
  data.catch(() => { data = null; });
  return data;
}
