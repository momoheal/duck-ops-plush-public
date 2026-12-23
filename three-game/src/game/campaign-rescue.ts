import type { CharacterId } from './data';
import type { RaidMapId } from './map';
import type { RescueId, RescueSpot } from './rescue';

// Temporary escorts are separate from permanent unlock locations in map.ts.
export const CAMPAIGN_SHELTERS = {
  outpost: { characterId:'chick', x:998, y:1460 },
  airbase: { characterId:'gull', x:1450, y:863 },
  mausoleum: { characterId:'hamster', x:1805, y:506 },
} as const satisfies Partial<Record<RaidMapId, RescueSpot>>;

const standIns: readonly RescueId[] = ['scout','chick','rabbit','hamster','gull','tank','pilot'];
export const requiresCampaignRescue = (id: RaidMapId): boolean =>
  id !== 'bedroom' && id !== 'spool' && id !== 'vehicleRange';

export function campaignRescue(id: RaidMapId, authored: RescueSpot | undefined, occupied: ReadonlySet<CharacterId>) {
  if (!requiresCampaignRescue(id)) return;
  const point = authored ?? (CAMPAIGN_SHELTERS as Partial<Record<RaidMapId, RescueSpot>>)[id];
  if (!point) return;
  // The usual buddy may be playing the raid, or occupy a support slot.
  const characterId = occupied.has(point.characterId) ? standIns.find(ch => !occupied.has(ch)) : point.characterId;
  if (!characterId) return;
  return { ...point, characterId, unlocksCharacter: authored?.characterId === characterId };
}
