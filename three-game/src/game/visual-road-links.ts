import type { GameMap, RaidMapId } from './map';

// A render-only splice on the walkable snow between the authored access road
// and its eastern loop, around the north end of the runway. Never add it to map.roads: route and scenery builders
// use those arrays to place props, caches and building approaches.
const OUTPOST_LINK = { points: [2650,645,2850,645,3118,742,3141,769,3141,1060,3130,1104] as const, width: 48 };
export function visualRoadLink(m: GameMap, mapId?: string) {
  return mapId === ('outpost' satisfies RaidMapId) && m.w === 3712 ? OUTPOST_LINK : undefined;
}
