import { CHARACTERS, type CharacterId } from './data';
import type { RaidResult } from './game';
import type { SaveData } from './storage';

export type CharacterXp = Partial<Record<CharacterId, number>>;
const MAX_LEVEL = 20;
const STEP = 40_000;

// Extraction score is still the source of operator XP. Preserve earned XP and
// level thresholds for existing saves, but bound future high-value raids so
// loot-price inflation cannot compress a whole career into a few extracts.
export const EXTRACTION_XP_BALANCE = Object.freeze({ fullRateUntil: 40_000, extraCeiling: 180_000, halfSaturation: 360_000 });
export function extractionScoreXp(score: number): number {
  if (!Number.isSafeInteger(score) || score <= 0) return 0;
  const { fullRateUntil, extraCeiling, halfSaturation } = EXTRACTION_XP_BALANCE;
  if (score <= fullRateUntil) return score;
  const excess = score - fullRateUntil;
  return fullRateUntil + Math.floor(extraCeiling * (excess / (excess + halfSaturation)));
}

function points(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(value))) : 0;
}

export function readCharacterXp(value: unknown): CharacterXp {
  const xp: CharacterXp = {};
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const { id } of CHARACTERS) {
      const amount = points((value as CharacterXp)[id]);
      if (amount > 0) xp[id] = amount;
    }
  }
  return xp;
}

// Store only earned points. Never reconstruct them from the truncated top-ten leaderboard.
export function progressFromXp(value: number = 0) {
  const totalXp = points(value);
  let currentXp = totalXp;
  let level = 1;
  while (level < MAX_LEVEL && currentXp >= STEP * level) {
    currentXp -= STEP * level;
    level++;
  }
  return {
    level, totalXp, maxLevel: MAX_LEVEL, bonusHp: Math.floor(level / 2),
    currentXp: level === MAX_LEVEL ? 0 : currentXp,
    nextXp: level === MAX_LEVEL ? 0 : STEP * level,
  };
}

export function characterProgress(save: Pick<SaveData, 'characterXp'>, id: CharacterId) {
  return progressFromXp(save.characterXp[id]);
}

// Freeze the active operator and the next committed deployment number at launch.
// A prior result must not become valid again after retry, even on the same map.
export interface XpDeployment {
  readonly raid: number;
  readonly characterId: CharacterId;
  readonly totalXp: number;
  readonly debugMode: boolean;
}

export function xpDeployment(save: SaveData): XpDeployment {
  return {
    raid: save.raids + 1, characterId: save.characterId,
    totalXp: save.characterXp[save.characterId] ?? 0, debugMode: save.debugMode,
  };
}

export function staleDeployment(save: SaveData, result: RaidResult) {
  const d = result.deployment;
  return !!d && (d.raid !== save.raids || d.raid <= save.lastXpRaid ||
    d.characterId !== result.characterId || d.characterId !== save.characterId);
}

export interface XpReceipt {
  gained: number;
  previousLevel: number;
  previousBonusHp: number;
  progress: ReturnType<typeof progressFromXp>;
}

/** A deployment increments raids once, before play. Persist its receipt with the ordinary settlement. */
export function awardExtractionXp(save: SaveData, result: RaidResult): {
  characterXp: CharacterXp;
  lastXpRaid: number;
  receipt?: XpReceipt;
} {
  const { characterXp, lastXpRaid, raids } = save;
  const id = result.characterId;
  if (!result.deployment || staleDeployment(save, result) || result.deployment.debugMode || save.debugMode ||
      result.mode !== 'raid' || result.training || result.mapId === 'vehicleRange' ||
      result.outcome !== 'extract' || !save.unlockedCharacters.includes(id) ||
      !Number.isSafeInteger(raids) || !Number.isSafeInteger(result.score) || result.score <= 0)
    return { characterXp, lastXpRaid };

  const before = characterProgress(save, id);
  const progress = progressFromXp(before.totalXp + extractionScoreXp(result.score));
  return {
    characterXp: { ...characterXp, [id]: progress.totalXp },
    lastXpRaid: raids,
    receipt: {
      gained: progress.totalXp - before.totalXp,
      previousLevel: before.level, previousBonusHp: before.bonusHp, progress,
    },
  };
}
