import type { EnemyDef } from './data';

/** Not the map's built-in threat description: this is the player's opt-in raid rule. */
export type RaidDifficulty = 'normal' | 'hero';

export function raidDifficulty(training: boolean, selected?: RaidDifficulty): RaidDifficulty {
  return !training && selected === 'hero' ? 'hero' : 'normal';
}

// Tilt the existing rarity distribution, without adding rolls or opening a tier
// that the current map, chest or encounter excludes. Stage and luck still apply.
const HERO_RARITY_WEIGHTS = [1, 1.12, 1.35, 1.75, 2.05, 2.30];
export function difficultyLoot(weights: number[], difficulty: RaidDifficulty): number[] {
  return difficulty === 'hero' ? weights.map((weight, rarity) =>
    weight * (HERO_RARITY_WEIGHTS[rarity] ?? 1)) : weights;
}

// Avoid mutating the shared templates. Keep health, damage, boss telegraphs,
// pursuit visibility and challenge-specific spawn restrictions intact.
export function difficultyEnemy(def: EnemyDef, difficulty: RaidDifficulty): EnemyDef {
  if (difficulty !== 'hero') return def;
  return { ...def, speed: def.speed * (def.boss ? 1.06 : 1.12) };
}
