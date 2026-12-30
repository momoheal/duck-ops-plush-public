import { weaponItem, WEAPONS, type EnemyType, type ItemDef } from './data';
import type { RaidDifficulty } from './raid-difficulty';

export interface BossExclusiveWeaponMeta {
  /** Boss EnemyType that owns this exclusive weapon. */
  bossId: EnemyType;
  /** Weapon id in WEAPONS. */
  weaponId: string;
  /** Special custom paint / coating name (Chinese). */
  coatingZh: string;
  /** Special custom paint / coating name (English). */
  coatingEn: string;
  /** Three-swatch palette representing the special coating: [primary, secondary, accent]. */
  coatingPalette: readonly [string, string, string];
  /** Drop probability on Normal mode (0..1). */
  normalDropRate: number;
  /** Drop probability on Heroic mode (1 = 100% guaranteed). */
  heroDropRate: number;
}

/** Default Normal-mode boss exclusive weapon drop probability (35%). */
export const BOSS_EXCLUSIVE_NORMAL_DROP_RATE = 0.35;
/** Heroic-mode boss exclusive weapon drop probability (100% guaranteed). */
export const BOSS_EXCLUSIVE_HERO_DROP_RATE = 1;

/**
 * Every boss in the game owns a dedicated exclusive weapon with a special custom paint/coating.
 * - Normal mode (普通模式): probability drop (35%)
 * - Heroic mode (英雄模式): guaranteed drop (100%)
 */
export const BOSS_EXCLUSIVE_LIST: readonly BossExclusiveWeaponMeta[] = [
  {
    bossId: 'cookieCat',
    weaponId: 'cookie_smg',
    coatingZh: '焦糖糖霜涂装',
    coatingEn: 'Caramel Frosting Coat',
    coatingPalette: ['#c97b3e', '#fff0d6', '#4a2b1c'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'harvest',
    weaponId: 'wheat_revolver',
    coatingZh: '麦浪漆金涂装',
    coatingEn: 'Harvest Gold Lacquer',
    coatingPalette: ['#d9a23b', '#8d5b32', '#f7e29a'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'goose',
    weaponId: 'chicago',
    coatingZh: '午夜礼帽涂装',
    coatingEn: 'Midnight Fedora Coat',
    coatingPalette: ['#343551', '#c5733c', '#f6c064'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'blackSail',
    weaponId: 'blacksail_shotgun',
    coatingZh: '幽海黑帆铜铆',
    coatingEn: 'Obsidian Sail & Brass',
    coatingPalette: ['#1c273b', '#c6933d', '#a62a35'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'harborBoss',
    weaponId: 'ironhook_rifle',
    coatingZh: '港湾海蓝警示纹',
    coatingEn: 'Harbor Teal & Buoy Stripe',
    coatingPalette: ['#29687c', '#e86a2c', '#e6eff2'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'foundryBoss',
    weaponId: 'furnace_rifle',
    coatingZh: '熔岩黑铁红炽',
    coatingEn: 'Molten Slag & Cast Iron',
    coatingPalette: ['#2d292a', '#ff5d22', '#d48d3b'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'broodQueen',
    weaponId: 'brood_carbine',
    coatingZh: '翠玉花瓣鎏金',
    coatingEn: 'Jade Botanical & Gilded Petal',
    coatingPalette: ['#2e755c', '#e68aa2', '#f2c864'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'frostMarshal',
    weaponId: 'frostmp9',
    coatingZh: '极地冰晶覆雪',
    coatingEn: 'Arctic Frost Crystal',
    coatingPalette: ['#7fd8ef', '#ffffff', '#3e7ea6'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'ironGuard',
    weaponId: 'ironbreaker',
    coatingZh: '黑红玄铁重甲',
    coatingEn: 'Crimson Obsidian Iron',
    coatingPalette: ['#2b2b2f', '#8f1d1d', '#c8a24a'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'flameAce',
    weaponId: 'ace_vulcan',
    coatingZh: '王牌赤焰鲨鼻',
    coatingEn: 'Crimson Ace Shark-Nose',
    coatingPalette: ['#b82924', '#26282e', '#f5b638'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'radarWarden',
    weaponId: 'radar_sniper',
    coatingZh: '极光雪迷彩青光',
    coatingEn: 'Arctic Camo & Cyan Telemetry',
    coatingPalette: ['#dce8ee', '#384b59', '#38e6f5'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'pharaohFalcon',
    weaponId: 'sphinxshot',
    coatingZh: '法老沙金浮雕',
    coatingEn: 'Pharaoh Sand-Gold Relief',
    coatingPalette: ['#8a6b3a', '#e6bd64', '#2b9986'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'teddyBear',
    weaponId: 'teddy',
    coatingZh: '奶油粉绒糖霜',
    coatingEn: 'Cream-Pink Plush Coat',
    coatingPalette: ['#e8a7b8', '#fff1e0', '#d46b87'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
  {
    bossId: 'duckKing',
    weaponId: 'king_scepter',
    coatingZh: '帝王紫金绒纹',
    coatingEn: 'Imperial Purple & 24K Crown',
    coatingPalette: ['#52287a', '#f2c14e', '#a62639'],
    normalDropRate: BOSS_EXCLUSIVE_NORMAL_DROP_RATE,
    heroDropRate: BOSS_EXCLUSIVE_HERO_DROP_RATE,
  },
];

export const BOSS_EXCLUSIVE_WEAPONS: Partial<Record<EnemyType, BossExclusiveWeaponMeta>> =
  Object.fromEntries(BOSS_EXCLUSIVE_LIST.map((entry) => [entry.bossId, entry]));

export const BOSS_EXCLUSIVE_BY_WEAPON: Record<string, BossExclusiveWeaponMeta> =
  Object.fromEntries(BOSS_EXCLUSIVE_LIST.map((entry) => [entry.weaponId, entry]));

function normalizeWeaponId(id: string): string {
  return id.startsWith('w_') ? id.slice(2) : id;
}

/** True when the weapon id (or `w_<id>` inventory id) is a boss-exclusive weapon. */
export function isBossExclusiveWeapon(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(BOSS_EXCLUSIVE_BY_WEAPON, normalizeWeaponId(id));
}

/** Look up special coating & boss metadata for a weapon id (or `w_<id>`). */
export function bossExclusiveWeaponMeta(id: string): BossExclusiveWeaponMeta | undefined {
  return BOSS_EXCLUSIVE_BY_WEAPON[normalizeWeaponId(id)];
}

/** Look up the exclusive weapon metadata for a boss EnemyType. */
export function bossExclusiveWeaponForBoss(bossType: EnemyType): BossExclusiveWeaponMeta | undefined {
  return BOSS_EXCLUSIVE_WEAPONS[bossType];
}

/**
 * Exact drop probability for a boss's exclusive weapon under the selected raid difficulty.
 * - `'hero'` (英雄模式): 1.0 (100% guaranteed)
 * - `'normal'` (普通模式): `normalDropRate` (0.35 = 35%)
 */
export function bossExclusiveDropChance(bossType: EnemyType, difficulty: RaidDifficulty): number {
  const meta = BOSS_EXCLUSIVE_WEAPONS[bossType];
  if (!meta || !WEAPONS[meta.weaponId]) return 0;
  return difficulty === 'hero' ? meta.heroDropRate : meta.normalDropRate;
}

/**
 * Roll whether a defeated boss drops its exclusive coated weapon.
 * Returns the weapon id (e.g. `'king_scepter'`) on drop, or `undefined` if not rolled.
 */
export function rollBossExclusiveWeaponDrop(
  bossType: EnemyType,
  difficulty: RaidDifficulty,
  random: () => number = Math.random,
): string | undefined {
  const meta = BOSS_EXCLUSIVE_WEAPONS[bossType];
  if (!meta || !WEAPONS[meta.weaponId]) return undefined;
  const chance = bossExclusiveDropChance(bossType, difficulty);
  if (chance >= 1 || random() < chance) return meta.weaponId;
  return undefined;
}

/** Convenience wrapper returning the ready-to-loot `ItemDef` for a boss exclusive weapon drop. */
export function rollBossExclusiveWeaponItem(
  bossType: EnemyType,
  difficulty: RaidDifficulty,
  random: () => number = Math.random,
): ItemDef | undefined {
  const id = rollBossExclusiveWeaponDrop(bossType, difficulty, random);
  return id ? weaponItem(id) : undefined;
}
