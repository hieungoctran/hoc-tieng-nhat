// Romaji answer checking. Accepts Hepburn and Kunrei spellings (shi/si, tsu/tu, ...) and macrons (ō).

const MACRON: Record<string, string> = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ee', ō: 'ou', â: 'aa', î: 'ii', û: 'uu', ê: 'ee', ô: 'ou' };

// Hepburn -> Kunrei, longest first.
const KUNREI: [string, string][] = [
  ['sha', 'sya'], ['shu', 'syu'], ['sho', 'syo'], ['shi', 'si'],
  ['cha', 'tya'], ['chu', 'tyu'], ['cho', 'tyo'], ['chi', 'ti'],
  ['tsu', 'tu'], ['ja', 'zya'], ['ju', 'zyu'], ['jo', 'zyo'], ['ji', 'zi'], ['fu', 'hu'],
];

export function normalize(input: string): string {
  let s = input.toLowerCase().trim().replace(/[āīūēōâîûêô]/g, (c) => MACRON[c]);
  s = s.replace(/[\s'’\-.]/g, '');
  for (const [h, k] of KUNREI) s = s.split(h).join(k);
  return s;
}

// Drop long vowels so "otosan" can be recognized as a near miss of "otousan".
const shortVowels = (s: string) => s.replace(/ou/g, 'o').replace(/([aiueo])\1/g, '$1');

export type RomajiResult = 'correct' | 'long-vowel' | 'wrong';

export function checkRomaji(input: string, answer: string): RomajiResult {
  const a = normalize(input);
  const b = normalize(answer);
  if (!a) return 'wrong';
  // The particle は is written "wa" (konnichiwa); also accept a learner spelling it by its kana, "ha".
  if (a === b || a === b.replace(/wa/g, 'ha')) return 'correct';
  if (shortVowels(a) === shortVowels(b)) return 'long-vowel';
  return 'wrong';
}

// A typed answer against every answer that counts. Punctuation is ignored and を may be typed "wo".
export function checkAnswers(typed: string, accepted: string[]): RomajiResult {
  const input = typed.replace(/[,.!?。、？！]/g, ' ').replace(/\bwo\b/gi, 'o');
  const results = accepted.map((a) => checkRomaji(input, a));
  return results.includes('correct') ? 'correct' : results.includes('long-vowel') ? 'long-vowel' : 'wrong';
}
