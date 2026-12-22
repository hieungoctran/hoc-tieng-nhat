// Label-the-picture game. Each object has a spot on a 360x456 drawing (see components/pictureArt.ts):
// x/y = centre, rx/ry = area where its name can be dropped, ly = how far below the centre the placed name sits.
import RAW from './pictures.json';

export const PIC_W = 360, PIC_H = 456;
export interface PicObject { id: string; kana: string; jp: string; vi: string; x: number; y: number; rx: number; ry: number; ly: number }
export interface Picture { id: string; emoji: string; title: string; vi: string; objects: PicObject[] }

export const PICTURES = RAW as Picture[];
export const pictureById = (id: string) => PICTURES.find((p) => p.id === id);
export const pictureKey = (id: string) => `picture:${id}`;
export const pictureAudioId = (pic: string, obj: string) => `o-${pic}-${obj}`;

// The "?" marker sits a little above where the placed name goes.
export const spotY = (o: PicObject) => o.y + o.ly - 3;

// The object under a point: the one whose "?" is right there, else the one whose area holds the point.
// Small things win over big ones behind them (the duck over the river).
export function objectAt(pic: Picture, x: number, y: number): PicObject | undefined {
  const toSpot = (o: PicObject) => Math.hypot(x - o.x, y - spotY(o));
  const near = pic.objects.filter((o) => toSpot(o) <= 13).sort((a, b) => toSpot(a) - toSpot(b))[0];
  return near ?? pic.objects.filter((o) => ((x - o.x) / o.rx) ** 2 + ((y - o.y) / o.ry) ** 2 <= 1).sort((a, b) => a.rx * a.ry - b.rx * b.ry)[0];
}
