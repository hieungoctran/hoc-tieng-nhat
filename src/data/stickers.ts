import DATA from './stickers.json';

export type Rarity = 1 | 2 | 3;
export interface StickerItem { id: string; kana: string; jp: string; ro: string; vi: string; r: Rarity; story: string }
export interface StickerSet { id: string; emoji: string; title: string; jp: string; items: StickerItem[] }

export const STICKER_SETS = DATA as StickerSet[];
export const STICKERS = STICKER_SETS.flatMap((s) => s.items);
const byId = new Map(STICKERS.map((x) => [x.id, x]));
export const stickerById = (id: string) => byId.get(id);
export const stickerAudioId = (id: string) => `s-${id}`;

export const RARITY: Record<Rarity, { name: string; stars: string; dup: number; cost: number }> = {
  1: { name: 'Thường', stars: '★', dup: 1, cost: 6 },
  2: { name: 'Hiếm', stars: '★★', dup: 3, cost: 15 },
  3: { name: 'Siêu hiếm', stars: '★★★', dup: 8, cost: 30 },
};

// Chance of each rarity: a normal pack, and the gold pack that the longer quests of a day pay.
const ODDS: Record<'normal' | 'gold', [Rarity, number][]> = {
  normal: [[1, 0.72], [2, 0.23], [3, 0.05]],
  gold: [[2, 0.8], [3, 0.2]],
};
export function rollSticker(gold: boolean, rnd = Math.random): string {
  let x = rnd();
  const odds = ODDS[gold ? 'gold' : 'normal'];
  const r = (odds.find(([, p]) => (x -= p) < 0) ?? odds[0])[0];
  const pool = STICKERS.filter((s) => s.r === r);
  return pool[Math.floor(rnd() * pool.length)].id;
}

// What the player has. Everything is an append-only list, so two devices can be merged without losing a sticker.
export interface StickerState {
  earned: string[];   // pack keys: '<day>:q<level>', with ':gold' at the end for a gold pack (older: '<day>:gold')
  opened: string[];   // '<pack key>|<sticker id>'
  crafted: string[];  // sticker ids made from pieces
}
export const noStickers: StickerState = { earned: [], opened: [], crafted: [] };
export const isGold = (packKey: string) => packKey.endsWith(':gold');

export const waitingPacks = (st: StickerState) => {
  const done = new Set(st.opened.map((o) => o.split('|')[0]));
  return st.earned.filter((k) => !done.has(k));
};
export function ownedStickers(st: StickerState): Map<string, number> {
  const n = new Map<string, number>();
  for (const id of [...st.opened.map((o) => o.split('|')[1]), ...st.crafted]) if (byId.has(id)) n.set(id, (n.get(id) ?? 0) + 1);
  return n;
}
// Pieces: every spare copy pays some, every crafted sticker costs some.
export function pieces(st: StickerState): number {
  let n = 0;
  for (const [id, count] of ownedStickers(st)) n += (count - 1) * RARITY[byId.get(id)!.r].dup;
  for (const id of st.crafted) if (byId.has(id)) n -= RARITY[byId.get(id)!.r].cost;
  return Math.max(0, n);
}
