import { useEffect, useState, useSyncExternalStore } from 'react';
import { advancedKey, advancedReward, hasAdvanced } from '../data/advanced';
import { deckById, type Deck } from '../data/decks';
import { questFor, questLevel, questPack, type TaskKind } from '../data/quests';
import { noStickers, ownedStickers, pieces, RARITY, rollSticker, isGold, stickerById, type StickerState } from '../data/stickers';

// ---------- progress (localStorage) ----------
export interface DeckProgress {
  known: string[];      // word ids marked "Đã nhớ"
  studied: boolean;     // finished a full study pass -> quiz unlocked
  bestQuiz?: number;    // best quiz score, 0..100
}
// A kanji is added once it has been traced with the guide. `passed`: written from memory at least once.
// Reviews come back 1, 3, 7, 14 then 30 days after a pass; a miss sends the kanji back to the first step.
export interface KanjiProgress { step: number; due: string; passed: boolean; at: number }
// `on: false` is kept after a bookmark is taken off, so another device does not bring it back.
export interface SavedKanji { on: boolean; at: number }
export type Theme = 'auto' | 'light' | 'dark';
export interface Settings { autoplay: boolean; theme: Theme }
// XP rewards are paid once: each deck once for a full study pass, each word once for its first correct quiz answer.
interface Rewards { study: string[]; quiz: string[] }
export interface State {
  decks: Record<string, DeckProgress>; settings: Settings; xp: number; rewards: Rewards;
  activity: Record<string, number>; // 'YYYY-MM-DD' (local) -> cards answered + quiz questions answered that day
  kanji: Record<string, KanjiProgress>; // writing progress per kanji character
  quest: { day: string; n: Partial<Record<TaskKind, number>> }; // what was done on `day` for the current quest
  stickers: StickerState;
  hintFull?: number;                // when the hint purse is full again (ms), see hintInfo
  saved: Record<string, SavedKanji>; // kanji bookmarked from an answer
  last?: string;                    // deck id last studied or quizzed, for "Học tiếp"
}

const KEY = 'nihongo-flashcards-v1';
const initial: State = { decks: {}, settings: { autoplay: true, theme: 'auto' }, xp: 0, rewards: { study: [], quiz: [] }, activity: {}, kanji: {}, quest: { day: '', n: {} }, stickers: noStickers, saved: {} };

export const XP = { study: 10, quizWord: 3 };

// ---------- daily streak ----------
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d: Date, n: number) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };

// A single missed day is covered automatically, at most once every FREEZE_EVERY days: it keeps the streak alive but adds
// nothing to it. Two missed days in a row end the streak. Worked out from `activity` alone, so every device agrees.
// Today never counts as missed: the streak is still alive until the day is over.
const FREEZE_EVERY = 7;
export function streakInfo(activity: Record<string, number>, now = new Date()) {
  const today = dayKey(now);
  const first = Object.keys(activity).filter((k) => activity[k] > 0).sort()[0];
  const frozen = new Set<string>();
  let run = 0, best = 0, since = FREEZE_EVERY;   // since: days since the last covered day
  let pending = '';                              // covered day not yet followed by a day of practice
  if (first) for (let d = new Date(first + 'T12:00'); dayKey(d) <= today; d = addDays(d, 1)) {
    const k = dayKey(d);
    since++;
    if (activity[k] > 0) { run++; best = Math.max(best, run); pending = ''; }
    else if (k === today) break;
    else if (run && !pending && since >= FREEZE_EVERY) { frozen.add(k); pending = k; since = 0; }
    else {
      if (pending) { frozen.delete(pending); pending = ''; }   // it did not save the streak, so it is not spent
      run = 0; since = FREEZE_EVERY;
    }
  }
  return { current: run, best, today: activity[today] ?? 0, frozen, atRisk: !!pending };
}

// Level 1 -> 2 needs 100 XP, and every level after needs 50 more than the one before (100, 150, 200, ...).
export const xpForLevel = (level: number) => 100 + (level - 1) * 50;
export function levelInfo(xp: number) {
  let level = 1, rest = xp;
  while (rest >= xpForLevel(level)) { rest -= xpForLevel(level); level++; }
  return { level, into: rest, need: xpForLevel(level) };
}

// One XP gain, for the toast and the level-up popup.
export interface XpEvent { amount: number; from: number; to: number; id: number }
const xpListeners = new Set<(e: XpEvent) => void>();
export const onXp = (l: (e: XpEvent) => void) => { xpListeners.add(l); return () => { xpListeners.delete(l); }; };
let xpEventId = 0;

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); return { ...initial, ...s, settings: { ...initial.settings, ...s.settings }, rewards: { ...initial.rewards, ...s.rewards } }; }
  } catch { /* ignore */ }
  return initial;
}

let state = load();

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === 'auto') delete root.dataset.theme; else root.dataset.theme = theme;
}
applyTheme(state.settings.theme);
const listeners = new Set<() => void>();
function set(next: State) {
  state = next;
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const useStore = () => useSyncExternalStore(subscribe, () => state);

// ---------- cloud sync hooks (see lib/cloud.ts) ----------
export const getState = () => state;
export const subscribeStore = subscribe;
export const replaceState = (next: State) => set(next);
const resetListeners = new Set<() => void>();
export const onReset = (l: () => void) => { resetListeners.add(l); return () => { resetListeners.delete(l); }; };

// Combines progress from two devices without losing any: union of known words and rewards,
// best quiz score, busiest count per day. XP is recomputed from the rewards it was paid for.
export function mergeStates(a: State, b: State): State {
  const decks: Record<string, DeckProgress> = { ...b.decks };
  for (const [id, p] of Object.entries(a.decks)) {
    const q = b.decks[id];
    if (!q) { decks[id] = p; continue; }
    const best = Math.max(p.bestQuiz ?? -1, q.bestQuiz ?? -1);
    decks[id] = { known: [...new Set([...p.known, ...q.known])], studied: p.studied || q.studied, ...(best >= 0 ? { bestQuiz: best } : {}) };
  }
  const activity = { ...b.activity };
  for (const [k, n] of Object.entries(a.activity)) activity[k] = Math.max(n, activity[k] ?? 0);
  const rewards = {
    study: [...new Set([...a.rewards.study, ...b.rewards.study])],
    quiz: [...new Set([...a.rewards.quiz, ...b.rewards.quiz])],
  };
  const xp = Math.max(a.xp, b.xp, rewards.study.length * XP.study + rewards.quiz.length * XP.quizWord);
  const kanji = { ...b.kanji };
  for (const [c, p] of Object.entries(a.kanji ?? {})) {
    const q = kanji[c];
    const newer = !q || p.at > q.at ? p : q;
    kanji[c] = { ...newer, passed: p.passed || !!q?.passed };
  }
  const saved = { ...b.saved };
  for (const [c, p] of Object.entries(a.saved ?? {})) if (!saved[c] || p.at > saved[c].at) saved[c] = p;
  // b (the cloud copy) comes first, so merging the same things again changes nothing
  const both = (x: string[] = [], y: string[] = []) => [...new Set([...y, ...x])];
  const stickers = {
    earned: both(a.stickers?.earned, b.stickers?.earned),
    opened: both(a.stickers?.opened, b.stickers?.opened),
    crafted: both(a.stickers?.crafted, b.stickers?.crafted),
  };
  const [qa, qb] = [a.quest ?? initial.quest, b.quest ?? initial.quest];
  // counts belong to one quest of one day: the device that is further along wins, on the same quest the highest count
  const lead = qa.day.localeCompare(qb.day)
    || questLevel(a.stickers?.earned ?? [], qa.day) - questLevel(b.stickers?.earned ?? [], qb.day);
  const quest = lead > 0 ? qa : lead < 0 ? qb : { day: qb.day, n: { ...qb.n } };
  if (!lead) for (const [k, n] of Object.entries(qa.n) as [TaskKind, number][]) quest.n[k] = Math.max(n, quest.n[k] ?? 0);
  return { decks, settings: a.settings, xp, rewards, activity, kanji, quest, stickers, saved, hintFull: Math.max(a.hintFull ?? 0, b.hintFull ?? 0), last: a.last ?? b.last };
}

// Same learning progress? Ignores the order of lists and keys, hints (they travel along with the next real change),
// and what belongs to one device (settings, last deck):
// two open devices always differ there, and would otherwise keep overwriting each other's cloud copy.
export function sameProgress(a: State, b: State): boolean {
  const plain = (v: unknown): unknown => {
    if (Array.isArray(v)) return [...v].sort();   // every list in State is a set of strings
    if (v && typeof v === 'object') return Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1)).map(([k, x]) => [k, plain(x)]);
    return v;
  };
  const key = (s: State) => JSON.stringify(plain({ ...s, settings: null, last: null, hintFull: null }));
  return key(a) === key(b);
}

export const emptyProgress: DeckProgress = { known: [], studied: false };
export const deckProgress = (s: State, id: string) => s.decks[id] ?? emptyProgress;

// ---------- advanced part of a deck ----------
export const allKnown = (s: State, deck: Deck) => deckProgress(s, deck.id).known.length >= deck.words.length;
// Opens when every word is known, and stays open when a word is forgotten later.
export const advancedUnlocked = (s: State, deck: Deck) =>
  hasAdvanced(deck) && (deckProgress(s, advancedKey(deck.id)).studied || allKnown(s, deck));
export const advancedDone = (s: State, deck: Deck) => deck.words.filter((w) => s.rewards.quiz.includes(advancedReward(w.id))).length;

function patchDeck(id: string, fn: (p: DeckProgress) => DeckProgress) {
  set({ ...state, decks: { ...state.decks, [id]: fn(deckProgress(state, id)) } });
}

// ---------- kanji reviews ----------
const REVIEW_DAYS = [0, 1, 3, 7, 14, 30];
export const isDue = (p: KanjiProgress | undefined) => !!p && p.due <= dayKey(new Date());
// Kanji to write again today, longest overdue first.
export const dueKanji = (s: State) => Object.keys(s.kanji).filter((c) => isDue(s.kanji[c]))
  .sort((a, b) => s.kanji[a].due.localeCompare(s.kanji[b].due) || s.kanji[a].step - s.kanji[b].step);

// ---------- hints ----------
// Hints are a currency: a purse of HINT_MAX, one spent per hint, one back every HINT_REFILL.
// Only the moment the purse is full again is stored, so it refills while the app is closed
// and two devices merge by taking the later moment.
export const HINT_MAX = 5;
export const HINT_REFILL = 10 * 60 * 1000;
export function hintInfo(s: State, now = Date.now()) {
  const wait = Math.min(Math.max(0, (s.hintFull ?? 0) - now), HINT_MAX * HINT_REFILL);   // ms until full
  const missing = Math.ceil(wait / HINT_REFILL);
  return { left: HINT_MAX - missing, nextIn: missing ? wait - (missing - 1) * HINT_REFILL : 0 };   // nextIn: ms until one more
}

// Bookmarked kanji, newest first.
export const savedKanji = (s: State) => Object.keys(s.saved).filter((c) => s.saved[c].on).sort((a, b) => s.saved[b].at - s.saved[a].at);

// ---------- daily quests and stickers ----------
export interface QuestEvent { id: number; level: number; gold: boolean }
const questListeners = new Set<(e: QuestEvent) => void>();
export const onQuest = (l: (e: QuestEvent) => void) => { questListeners.add(l); return () => { questListeners.delete(l); }; };
let questEventId = 0;
export const questCount = (s: State, kind: TaskKind) => (s.quest.day === dayKey(new Date()) ? s.quest.n[kind] ?? 0 : 0);

export const actions = {
  // One step towards the current quest.
  quest(kind: TaskKind) {
    const day = dayKey(new Date());
    set({ ...state, quest: { day, n: { ...(state.quest.day === day ? state.quest.n : {}), [kind]: questCount(state, kind) + 1 } } });
    actions.settleQuest();
  },
  // Pays the current quest if all its tasks are done, and opens the next one with its counts at zero.
  // Also called when the quest is shown: progress merged from two devices can complete it without a last step here.
  settleQuest() {
    const day = dayKey(new Date());
    const level = questLevel(state.stickers.earned, day);
    const done = (kind: TaskKind) => (kind === 'phrase' && state.rewards.quiz.includes(`daily:${day}`) ? 1 : questCount(state, kind));
    if (!questFor(day, level).every((t) => done(t.kind) >= t.n)) return;
    const pack = questPack(day, level);
    set({ ...state, quest: { day, n: {} }, stickers: { ...state.stickers, earned: [...state.stickers.earned, pack] } });
    const e = { id: ++questEventId, level, gold: isGold(pack) };
    questListeners.forEach((l) => l(e));
  },
  // Opens an earned pack and returns the sticker inside (null if there is no such pack or it is already open).
  openPack(key: string): string | null {
    const st = state.stickers;
    if (!st.earned.includes(key) || st.opened.some((o) => o.startsWith(`${key}|`))) return null;
    const id = rollSticker(isGold(key));
    set({ ...state, stickers: { ...st, opened: [...st.opened, `${key}|${id}`] } });
    return id;
  },
  // Pays for one hint; false when the purse is empty.
  spendHint(): boolean {
    const now = Date.now();
    if (!hintInfo(state, now).left) return false;
    set({ ...state, hintFull: Math.max(now, state.hintFull ?? 0) + HINT_REFILL });
    return true;
  },
  craftSticker(id: string): boolean {
    const st = state.stickers, x = stickerById(id);
    if (!x || ownedStickers(st).has(id) || pieces(st) < RARITY[x.r].cost) return false;
    set({ ...state, stickers: { ...st, crafted: [...st.crafted, id] } });
    return true;
  },
  // Traced every stroke with the guide: ready for its first test today.
  saveKanji(c: string, on: boolean) {
    set({ ...state, saved: { ...state.saved, [c]: { on, at: Date.now() } } });
  },
  kanjiTraced(c: string) {
    if (state.kanji[c]) return;
    set({ ...state, kanji: { ...state.kanji, [c]: { step: 0, due: dayKey(new Date()), passed: false, at: Date.now() } } });
  },
  // Result of writing a kanji from memory. Practising before it is due never pushes the next review further away.
  kanjiTested(c: string, pass: boolean) {
    const p = state.kanji[c];
    const early = pass && p && !isDue(p);
    const step = !pass ? 0 : early ? p.step : Math.min((p?.step ?? 0) + 1, REVIEW_DAYS.length - 1);
    const due = early ? p.due : dayKey(addDays(new Date(), REVIEW_DAYS[step]));
    set({ ...state, kanji: { ...state.kanji, [c]: { step, due, passed: pass || !!p?.passed, at: Date.now() } } });
  },
  markKnown(deckId: string, wordId: string, known: boolean) {
    patchDeck(deckId, (p) => ({
      ...p,
      known: known ? [...new Set([...p.known, wordId])] : p.known.filter((x) => x !== wordId),
    }));
    if (known) actions.keepAdvanced(deckId);
  },
  // Every word is known: remember that the advanced part is open.
  keepAdvanced(deckId: string) {
    const deck = deckById(deckId);
    if (deck && hasAdvanced(deck) && allKnown(state, deck) && !deckProgress(state, advancedKey(deckId)).studied) actions.finishStudy(advancedKey(deckId));
  },
  finishStudy(deckId: string) { patchDeck(deckId, (p) => ({ ...p, studied: true })); },
  saveQuiz(deckId: string, score: number) {
    patchDeck(deckId, (p) => ({ ...p, bestQuiz: Math.max(p.bestQuiz ?? 0, score) }));
  },
  setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
    set({ ...state, settings: { ...state.settings, [k]: v } });
    if (k === 'theme') applyTheme(v as Theme);
  },
  reset() { set(initial); resetListeners.forEach((l) => l()); },
  // One answered card or quiz question today.
  logActivity(deckId?: string) {
    const k = dayKey(new Date());
    set({ ...state, last: deckId ?? state.last, activity: { ...state.activity, [k]: (state.activity[k] ?? 0) + 1 } });
  },
  // Returns the XP paid (0 when this reward was already claimed).
  claim(kind: keyof Rewards, key: string): number {
    if (state.rewards[kind].includes(key)) return 0;
    const amount = kind === 'study' ? XP.study : XP.quizWord;
    const from = state.xp;
    set({ ...state, xp: from + amount, rewards: { ...state.rewards, [kind]: [...state.rewards[kind], key] } });
    const e = { amount, from, to: from + amount, id: ++xpEventId };
    xpListeners.forEach((l) => l(e));
    return amount;
  },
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

// Last JLPT level opened in the Luyện thi tab, so the tab reopens where you left it.
const EXAM_KEY = 'nihongo-exam-level';
export const lastExamLevel = () => (localStorage.getItem(EXAM_KEY) === 'n4' ? 'n4' : 'n5');
export const rememberExamLevel = (l: string) => localStorage.setItem(EXAM_KEY, l);
export type ExamMode = 'vocab' | 'grammar' | 'kanji';
// Without a mode: the Luyện thi tab with its three cards; with one: that part's list.
export const examPath = (level = lastExamLevel(), mode?: ExamMode) => `/exam/${level}${mode ? `/${mode}` : ''}`;

// Query value from the hash, e.g. #/study/family?review=a,b -> hashParam('review') = 'a,b'
export const hashParam = (k: string) => new URLSearchParams(location.hash.split('?')[1] ?? '').get(k);

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
