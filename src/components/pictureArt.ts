import type { ComponentType, ReactNode } from 'react';
import { FOREST_ART, ForestBackdrop } from './ForestArt';
import { ROOM_ART, RoomBackdrop } from './RoomArt';
import { TOWN_ART, TownBackdrop } from './TownArt';

// Drawing of each picture in data/pictures.json: the background, and one drawing per object id.
export const PICTURE_ART: Record<string, { Backdrop: ComponentType; art: Record<string, ReactNode> }> = {
  forest: { Backdrop: ForestBackdrop, art: FOREST_ART },
  room: { Backdrop: RoomBackdrop, art: ROOM_ART },
  town: { Backdrop: TownBackdrop, art: TOWN_ART },
};
