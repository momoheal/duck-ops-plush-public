import type { RaidDifficulty } from './raid-difficulty';
import type { RaidMapId } from './map';

/** Only the first town chapter with roaming reinforcements gets extra scouting time.
 * Bedroom and farm never spawn roaming waves. Hero and late chapters retain pressure. */
/** Normal multi-boss missions have a travel/loot buffer; the Heroic
 * challenge keeps the original raid timer. Training uses its own timer. */
export const NORMAL_MULTI_BOSS_TIME: Partial<Record<RaidMapId,number>> = {
  outpost: 420, airbase: 390, mausoleum: 900,
};
export function raidTimeLimit(map: RaidMapId, difficulty: RaidDifficulty, authored: number): number {
  return difficulty === 'normal' ? Math.max(authored, NORMAL_MULTI_BOSS_TIME[map] ?? 0) : authored;
}

export function firstRaidWave(map: RaidMapId, difficulty: RaidDifficulty): number {
  if (map === 'bedroom' || map === 'spool') return Infinity;
  if (difficulty === 'hero') return 42;
  return map === 'island' ? 64 : 50;
}

export function nextRaidWave(map: RaidMapId, difficulty: RaidDifficulty, elapsed: number, limit: number,
  jitter = Math.random()): number {
  const interval = 56 - elapsed / limit * 24 + jitter * 10;
  if (difficulty === 'hero') return interval * .85;
  return interval + (map === 'island' && elapsed < 120 ? 8 : 0);
}

/** Cash premium on the existing trophy only: no extra rolls/slots, ID or rarity changes. */
export function bossTrophyValue(value: number, difficulty: RaidDifficulty): number {
  return difficulty === 'hero' ? Math.round(value * 1.12) : value;
}
