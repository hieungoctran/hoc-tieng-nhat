// Situational dialogue scenes (N5). Source: scripts/dialogues_src.py -> dialogues.json.
import DATA from './dialogues.json';

export type Line = { jp: string; romaji: string; vi: string };
export type Reply = Line & { ok: boolean; explain: string; react?: Line };
export type NpcTurn = Line & { who: 'npc' };
export type MeTurn = { who: 'me'; prompt: string; options: Reply[] };
export type Turn = NpcTurn | MeTurn;
export type Dialogue = {
  id: string;
  emoji: string;
  title: string;
  vi: string;
  npc: { name: string; emoji: string; voice: string };
  turns: Turn[];
};

export const DIALOGUES = DATA as Dialogue[];
export const dialogueById = (id: string) => DIALOGUES.find((d) => d.id === id);
// Progress key in the store (stars live in bestQuiz, 1-3).
export const dialogueKey = (id: string) => `talk:${id}`;
// mp3 of a character line or correct reply (turn t), or of the reaction to wrong option k.
export const dialogueAudioId = (id: string, t: number, wrongOption?: number) =>
  `d-${id}-${t}${wrongOption === undefined ? '' : `r${wrongOption}`}`;
export const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
