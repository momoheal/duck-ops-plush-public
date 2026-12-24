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

// One tuning surface for the first chapter and the optional Heroic replay.
export const DIFFICULTY_BALANCE = {
  hero: { bossHp: 1.10, ordinaryHp: 1.06, bossSpeed: 1.06, ordinarySpeed: 1.12, catHp: 1420, catArmor: 65 },
  normalCat: { hp: 720, armor: 35, impactScale: .80,
    windup: [.72, .60], cooldown: [1.65, 1.30], swipeWindup: [.42, .34], followupFloor: [1.10, .86] },
} as const;

export const catImpact = (damage: number, difficulty: RaidDifficulty) =>
  difficulty === 'normal' ? Math.round(damage * DIFFICULTY_BALANCE.normalCat.impactScale) : damage;

export function catSwipeWindup(rank: 0 | 1, difficulty: RaidDifficulty) {
  return difficulty === 'normal' ? DIFFICULTY_BALANCE.normalCat.swipeWindup[rank] : rank ? .24 : .30;
}

export function catFollowupWait(wait: number, rank: 0 | 1, difficulty: RaidDifficulty) {
  return difficulty === 'normal' ? Math.max(wait, DIFFICULTY_BALANCE.normalCat.followupFloor[rank]) : wait;
}

// Clone only modified combat profiles; no mutation to shared templates, no
// changes to score, loot, skills, rescue gates, movement paths or armour mechanics.
export function difficultyEnemy(def: EnemyDef, difficulty: RaidDifficulty): EnemyDef {
  if (difficulty === 'normal') {
    if (def.id !== 'cookieCat' || !def.encounter) return def;
    const c = DIFFICULTY_BALANCE.normalCat;
    const phase = (rank: 0 | 1) => ({
      ...def.encounter!.phases[rank], windup: c.windup[rank], cooldown: c.cooldown[rank],
      damage: catImpact(def.encounter!.phases[rank].damage, difficulty),
    });
    return { ...def, hp: c.hp, armor: c.armor,
      encounter: { ...def.encounter, phases: [phase(0), phase(1)] } };
  }
  const h = DIFFICULTY_BALANCE.hero;
  // Heroic Chonk retains the original aggressive timings and receives a
  // bounded endurance premium rather than a triple-HP tutorial sponge.
  return { ...def,
    hp: def.id === 'cookieCat' ? h.catHp : Math.round(def.hp * (def.boss ? h.bossHp : h.ordinaryHp)),
    armor: def.id === 'cookieCat' ? h.catArmor : def.armor,
    speed: def.speed * (def.boss ? h.bossSpeed : h.ordinarySpeed),
  };
}
