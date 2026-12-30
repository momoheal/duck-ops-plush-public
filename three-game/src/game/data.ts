// ---------- Core static data for 鸭鸭鸭行动 ----------

import type { ProjectileShape } from './projectiles';
import { TOYS, isToy } from './plush-toys';

export type Rarity = 0 | 1 | 2 | 3 | 4 | 5;

export const RARITY_COLORS = ['#c9cdd3', '#5fd36a', '#4aa8ff', '#b56cff', '#ffb93b', '#ff4f4f'];
export const RARITY_RGB = ['201,205,211', '95,211,106', '74,168,255', '181,108,255', '255,185,59', '255,79,79'];
export const RARITY_NAMES = ['普通', '优秀', '精良', '史诗', '传说', '至臻'];
export const SEARCH_TIME = [0.32, 0.45, 0.65, 0.9, 1.25, 1.8];

export const RAID_TIME = 360; // seconds
export const EXTRACT_TIME = 6;
export const MAP_W = 3200;
export const MAP_H = 2400;

export type ItemKind = 'loot' | 'bandage' | 'medkit' | 'grenade' | 'armor' | 'weapon';

export interface ItemDef {
  id: string;
  name: string;
  icon: string;
  rarity: Rarity;
  value: number;
  kind: ItemKind;
  armor?: number;
  weapon?: string;
  throwable?: ThrowableId;
}

const L = (id: string, name: string, icon: string, rarity: Rarity, value: number): ItemDef => ({
  id, name, icon, rarity, value, kind: 'loot',
});

export const AIRMAIL = {
  mail:L('lost_airmail','失散的空邮信','lost_airmail',2,4200),
  chart:L('pirate_chart','海盗藏宝图','pirate_chart',3,18000),
  key:L('black_key','黑帆宝箱钥匙','black_key',3,6500),
  pearl:L('sunset_pearl','落日珍珠','sunset_pearl',5,280000),
};
export const LOOT: ItemDef[] = [
  L('crumb', '面包屑', '🍞', 0, 800),
  L('news', '旧报纸', '📰', 0, 1100),
  L('corn', '玉米棒', '🌽', 0, 900),
  L('bolt', '螺丝钉', '🔩', 0, 1400),
  L('tissue', '卷纸', '🧻', 0, 1000),
  L('sock', '星星袜', 'snug:sock', 0, 600),
  L('can', '午餐肉罐头', '🥫', 1, 3200),
  L('battery', '电池', '🔋', 1, 4200),
  L('torch', '手电筒', '🔦', 1, 3800),
  L('wrench', '扳手', '🔧', 1, 4800),
  L('coffee', '速溶咖啡', '☕', 1, 2900),
  L('magnet', '强力磁铁', '🧲', 1, 3500),
  L('radio', '鸭掌邮票', 'snug:radio', 2, 12500),
  L('hdd', '风车八音盒', 'snug:hdd', 2, 14800),
  L('watch', '白兔怀表', 'snug:watch', 2, 16500),
  L('scope', '望远镜', '🔭', 2, 13200),
  L('pad', '游戏手柄', '🎮', 2, 11000),
  L('chem', '瓶中灯塔', 'snug:chem', 2, 15500),
  L('tablet', '月牙弯针', 'snug:tablet', 3, 36000),
  L('drone', '双座糖果轮', 'snug:drone', 3, 48000),
  L('camera', '草莓相机', 'snug:camera', 3, 32000),
  L('chip', '窗格地址牌', 'snug:chip', 3, 42000),
  L('micro', '蝴蝶放大镜', 'snug:micro', 3, 38000),
  L('vase', '鲸鱼花瓶', 'snug:vase', 4, 118000),
  L('gold', '巧克力金币', 'snug:gold', 4, 135000),
  L('laptop', '围巾小夜灯', 'snug:laptop', 4, 108000),
  L('crown', '鸭王王冠', '👑', 4, 168000),
  L('statue', '晚安蛋', 'snug:statue', 4, 125000),
  L('heart', '熊熊对讲机', 'snug:heart', 5, 980000),
  L('tear', '红结驼铃', 'snug:tear', 5, 720000),
  L('brain', '枕边星绣章', 'snug:brain', 5, 650000),
  L('trophy', '胡萝卜奖杯', 'snug:trophy', 5, 540000),
  L('rocket', '萝卜火箭', 'snug:rocket', 5, 480000),
  // 空军基地专属战利品
  L('rivet', '航空铆钉', '🔩', 0, 1200),
  L('pilot_badge', '飞行员徽章', '🎖️', 2, 14000),
  L('flight_log', '纸飞机地图', 'snug:flight_log', 3, 38000),
  L('jet_part', '彩虹风车', 'snug:jet_part', 4, 130000),
  L('ace_helmet', '飞行鸭玩偶', 'snug:ace_helmet', 5, 520000),
];

export const LOOT_BY_RARITY: ItemDef[][] = [0, 1, 2, 3, 4, 5].map((r) => LOOT.filter((i) => i.rarity === r));

/** Special everyday items sold by the searchable vending machines. */
export const VENDING_LOOT: ItemDef[] = [
  L('duck_soda', '鸭力汽水', '🥤', 1, 2600),
  L('orange_soda', '柑橘汽水', '🧃', 1, 2400),
  L('water_bottle', '瓶装水', '💧', 0, 1200),
  L('chips', '盐味薯片', '🍟', 0, 900),
  L('coffee_can', '罐装咖啡', '☕', 1, 3200),
  L('battery_pack', '备用电池组', '🔋', 1, 4200),
];

export type ThrowableId = 'grenade' | 'smoke' | 'flash' | 'fire';

export const ITEM_BANDAGE: ItemDef = { id: 'bandage', name: '绷带', icon: '🩹', rarity: 0, value: 1500, kind: 'bandage' };
export const ITEM_MEDKIT: ItemDef = { id: 'medkit', name: '急救针', icon: '💉', rarity: 2, value: 9000, kind: 'medkit' };
export const ITEM_GRENADE: ItemDef = { id: 'grenade', name: '破片手雷', icon: '💣', rarity: 1, value: 4000, kind: 'grenade', throwable: 'grenade' };
export const ITEM_SMOKE: ItemDef = { id: 'smoke', name: '烟雾弹', icon: '🌫️', rarity: 1, value: 6000, kind: 'grenade', throwable: 'smoke' };
export const ITEM_FLASH: ItemDef = { id: 'flash', name: '闪光弹', icon: '✨', rarity: 2, value: 7500, kind: 'grenade', throwable: 'flash' };
export const ITEM_FIRE: ItemDef = { id: 'fire', name: '燃烧瓶', icon: '🔥', rarity: 2, value: 8500, kind: 'grenade', throwable: 'fire' };

export const THROWABLE_IDS: ThrowableId[] = ['grenade', 'smoke', 'flash', 'fire'];
export const THROWABLE_ITEMS: ItemDef[] = [ITEM_GRENADE, ITEM_SMOKE, ITEM_FLASH, ITEM_FIRE];

export interface ThrowableDef {
  id: ThrowableId; name: string; icon: string; color: string;
  radius: number; fuse: number; value: number; damage: number; desc: string;
}

/** Shared tuning for both the thrown projectile and the warehouse loadout UI. */
export const THROWABLES: Record<ThrowableId, ThrowableDef> = {
  grenade: { id: 'grenade', name: '破片手雷', icon: '💣', color: '#ff8a3c', radius: 150, fuse: 1.3, value: 4000, damage: 135, desc: '范围爆发伤害，可引爆油桶' },
  smoke: { id: 'smoke', name: '烟雾弹', icon: '🌫️', color: '#b9c6cc', radius: 190, fuse: 1.1, value: 6000, damage: 0, desc: '烟雾持续 9 秒，阻断敌人视线' },
  flash: { id: 'flash', name: '闪光弹', icon: '✨', color: '#fff3b0', radius: 260, fuse: 1.0, value: 7500, damage: 0, desc: '范围内敌人目眩 2.6 秒，停止射击' },
  fire: { id: 'fire', name: '燃烧瓶', icon: '🔥', color: '#ff5a2a', radius: 135, fuse: 1.2, value: 8500, damage: 18, desc: '地面燃烧 6 秒，持续灼烧范围内目标' },
};
/** Six regular armour tiers plus the seven-day Mythic reward. */
export const ARMORS: ItemDef[] = [
  { id: 'armor1', name: '一级护甲', icon: 'gear:armor1', rarity: 0, value: 4000, kind: 'armor', armor: 25 },
  { id: 'armor2', name: '二级护甲', icon: 'gear:armor2', rarity: 1, value: 12000, kind: 'armor', armor: 60 },
  { id: 'armor3', name: '三级护甲', icon: 'gear:armor3', rarity: 2, value: 26000, kind: 'armor', armor: 90 },
  { id: 'armor4', name: '四级护甲', icon: 'gear:armor4', rarity: 3, value: 45000, kind: 'armor', armor: 120 },
  { id: 'armor5', name: '五级护甲', icon: 'gear:armor5', rarity: 3, value: 78000, kind: 'armor', armor: 150 },
  { id: 'armor6', name: '六级护甲', icon: 'gear:armor6', rarity: 4, value: 120000, kind: 'armor', armor: 180 },
  // Unique seven-day reward: same protection as armor6, distinct red/Mythic rarity.
  { id: 'armor7', name: '赤绒至臻护甲', icon: 'gear:armor7', rarity: 5, value: 120000, kind: 'armor', armor: 180 },
];

export function armorById(id: string): ItemDef | undefined {
  return ARMORS.find((armor) => armor.id === id);
}

/** The three-cell armour atlas is reused across regular tiers and the check-in reward. */
export const ARMOR_ART_CELL: Record<string, number> = {
  armor1: 0, armor2: 0, armor3: 1, armor4: 1, armor5: 2, armor6: 2, armor7: 2,
};

export interface WeaponDef {
  id: string;
  name: string;
  short: string;
  tier: number;
  dmg: number;
  rate: number;
  mag: number;
  reload: number;
  spread: number;
  pellets: number;
  speed: number;
  range: number;
  shake: number;
  kick: number;
  noise: number;
  sound: string;
  value: number;
  len: number;
  color: string;
  pierce: number;
  rarity: Rarity;
  /** Rocket-style splash applied on impact; scaled by damage mods. */
  blast?: { radius: number; dmg: number };
  /** Fraction of armour ignored on every hit (signature trait of the iron breaker). */
  antiArmor?: number;
  /** Per-trigger chance to jam and skip a shot (trade-off of the overload bolt). */
  jamChance?: number;
  /** Active mod-combo id resolved at tuning time (e.g. 'barrage'). */
  combo?: string;
  /** Fires one carried loot item instead of a normal round. */
  lootAmmo?: boolean;
  /** Signature trait of the warm-up guns: each consecutive round deals `gain` more damage,
   * capped at `max`, and the heat resets on reload. */
  warmup?: { gain: number; max: number };
}

export const NPC_LOADOUTS: Record<string, WeaponDef> = {
  pistol: { id: 'pistol', name: 'M9 鸭牌手枪', short: 'M9', tier: 0, dmg: 26, rate: 4.6, mag: 12, reload: 1.0, spread: 0.035, pellets: 1, speed: 1350, range: 720, shake: 0.1, kick: 3, noise: 520, sound: 'pistol', value: 3000, len: 12, color: '#2b2b2e', pierce: 0, rarity: 0 },
  chicago: { id: 'chicago', name: '汤普森冲锋枪', short: '汤普森', tier: 4, dmg: 24, rate: 12, mag: 48, reload: 2.4, spread: .075, pellets: 1, speed: 1450, range: 770, shake: .093, kick: 2.7, noise: 630, sound: 'smg', value: 76000, len: 24, color: '#343551', pierce: 0, rarity: 3 },
  smg: { id: 'smg', name: 'MP5 冲锋枪', short: 'MP5', tier: 1, dmg: 17, rate: 11, mag: 30, reload: 1.5, spread: 0.075, pellets: 1, speed: 1400, range: 680, shake: 0.085, kick: 2.5, noise: 600, sound: 'smg', value: 18000, len: 18, color: '#303338', pierce: 0, rarity: 1 },
  shotgun: { id: 'shotgun', name: 'M870 霰弹枪', short: 'M870', tier: 2, dmg: 19, rate: 1.7, mag: 8, reload: 1.9, spread: 0.26, pellets: 9, speed: 1150, range: 450, shake: 0.34, kick: 9, noise: 750, sound: 'shotgun', value: 32000, len: 24, color: '#5a3d26', pierce: 0, rarity: 2 },
  rifle: { id: 'rifle', name: 'M4A1 突击步枪', short: 'M4A1', tier: 3, dmg: 28, rate: 8.5, mag: 30, reload: 1.9, spread: 0.04, pellets: 1, speed: 1650, range: 950, shake: 0.13, kick: 3.5, noise: 800, sound: 'rifle', value: 42000, len: 25, color: '#3a3f36', pierce: 0, rarity: 2 },
  sniper: { id: 'sniper', name: 'AWM 狙击步枪', short: 'AWM', tier: 4, dmg: 157, rate: 1.15, mag: 6, reload: 2.3, spread: 0.004, pellets: 1, speed: 2800, range: 1500, shake: 0.45, kick: 12, noise: 1100, sound: 'sniper', value: 88000, len: 33, color: '#4a5a3a', pierce: 2, rarity: 3 },
  lmg: { id: 'lmg', name: 'M249 轻机枪', short: 'M249', tier: 4, dmg: 24, rate: 12, mag: 80, reload: 3.4, spread: 0.085, pellets: 1, speed: 1550, range: 900, shake: 0.15, kick: 3.5, noise: 900, sound: 'lmg', value: 76000, len: 29, color: '#2f3230', pierce: 0, rarity: 3 },
  // --- extra weapons: finer tiers plus three legendaries ---
  mp9: { id: 'mp9', name: 'MP9 冲锋枪', short: 'MP9', tier: 1, dmg: 20, rate: 13, mag: 26, reload: 1.35, spread: 0.065, pellets: 1, speed: 1450, range: 640, shake: 0.08, kick: 2.2, noise: 580, sound: 'smg', value: 21000, len: 17, color: '#33373d', pierce: 0, rarity: 1 },
  ak: { id: 'ak', name: 'AK47 突击步枪', short: 'AK47', tier: 3, dmg: 36, rate: 7.2, mag: 30, reload: 2.0, spread: 0.05, pellets: 1, speed: 1700, range: 980, shake: 0.16, kick: 5, noise: 850, sound: 'rifle', value: 52000, len: 27, color: '#4a3324', pierce: 1, rarity: 2 },
  dmr: { id: 'dmr', name: 'SVD 精确射手步枪', short: 'SVD', tier: 4, dmg: 69, rate: 3.1, mag: 15, reload: 2.0, spread: 0.012, pellets: 1, speed: 2300, range: 1250, shake: 0.22, kick: 7, noise: 1000, sound: 'sniper', value: 84000, len: 31, color: '#3c4631', pierce: 1, rarity: 3 },
  // Legendary (rarity 5, tier 5)
  m4legend: { id: 'm4legend', name: '渐变之影 M4A1', short: 'M4·影', tier: 5, dmg: 42, rate: 9.2, mag: 35, reload: 1.7, spread: 0.028, pellets: 1, speed: 1750, range: 1050, shake: 0.12, kick: 3, noise: 810, sound: 'rifle', value: 560000, len: 26, color: '#8e5bd6', pierce: 2, rarity: 5 },
  awmlegend: { id: 'awmlegend', name: '龙纹 AWM', short: 'AWM·龙', tier: 5, dmg: 162, rate: 1.0, mag: 6, reload: 2.4, spread: 0.002, pellets: 1, speed: 3000, range: 1600, shake: 0.42, kick: 11, noise: 1150, sound: 'sniper', value: 880000, len: 34, color: '#c0392b', pierce: 3, rarity: 5 },
  minigun: { id: 'minigun', name: 'M134 火神炮', short: 'M134', tier: 5, dmg: 30, rate: 16, mag: 150, reload: 4.2, spread: 0.1, pellets: 1, speed: 1600, range: 950, shake: 0.18, kick: 3, noise: 1100, sound: 'lmg', value: 720000, len: 36, color: '#6b4a1e', pierce: 1, rarity: 5 },
  rpg: { id: 'rpg', name: 'RPG 火箭筒', short: 'RPG', tier: 5, dmg: 110, rate: 0.9, mag: 3, reload: 2.5, spread: 0.008, pellets: 1, speed: 820, range: 1100, shake: 0.5, kick: 11, noise: 1300, sound: 'explosion', value: 1400000, len: 40, color: '#4d5238', pierce: 0, rarity: 5, blast: { radius: 260, dmg: 340 } },
  frostmp9: { id: 'frostmp9', name: '冰风 MP9', short: '冰MP9', tier: 5, dmg: 22, rate: 13, mag: 32, reload: 1.4, spread: 0.045, pellets: 1, speed: 1500, range: 700, shake: 0.08, kick: 2, noise: 560, sound: 'smg', value: 980000, len: 18, color: '#7fd8ef', pierce: 0, rarity: 5 },
  // Guaranteed drop from the iron warden: heavy, armour-shredding belt-fed gun.
  ironbreaker: { id: 'ironbreaker', name: '玄铁破壁者', short: '破壁者', tier: 5, dmg: 48, rate: 8.5, mag: 90, reload: 2.6, spread: 0.055, pellets: 1, speed: 1700, range: 1050, shake: 0.15, kick: 4, noise: 950, sound: 'lmg', value: 1400000, len: 30, color: '#8f1d1d', pierce: 3, rarity: 5, antiArmor: 0.5 },
  // --- boss-exclusive tier-5 fillers: high-damage shotgun, high-ROF assault, heavy sniper ---
  // Keep the boss-grade shotgun dominant up close without eclipsing the other legendary guns.
  aa12: { id: 'aa12', name: 'AA12 雷霆霰弹', short: 'AA12', tier: 5, dmg: 17, rate: 2.4, mag: 12, reload: 2.4, spread: 0.2, pellets: 9, speed: 1200, range: 500, shake: 0.36, kick: 10, noise: 950, sound: 'shotgun', value: 1600000, len: 30, color: '#2d5a52', pierce: 0, rarity: 5 },
  hk416: { id: 'hk416', name: 'HK416 疾风突击', short: 'HK416', tier: 5, dmg: 29, rate: 12.5, mag: 45, reload: 1.8, spread: 0.03, pellets: 1, speed: 1750, range: 1050, shake: 0.13, kick: 3, noise: 860, sound: 'rifle', value: 1800000, len: 28, color: '#2f3d4a', pierce: 1, rarity: 5 },
  // --- bullpup assault rifles: AUG stable / FAMAS fast / QBZ balanced ---
  aug: { id: 'aug', name: 'AUG 突击步枪', short: 'AUG', tier: 3, dmg: 30, rate: 8.2, mag: 30, reload: 2.0, spread: 0.022, pellets: 1, speed: 1680, range: 1020, shake: 0.11, kick: 2.6, noise: 790, sound: 'rifle', value: 68000, len: 27, color: '#4a5a46', pierce: 0, rarity: 2 },
  famas: { id: 'famas', name: '法玛斯突击步枪', short: 'FAMAS', tier: 3, dmg: 25, rate: 11.5, mag: 30, reload: 2.1, spread: 0.045, pellets: 1, speed: 1660, range: 920, shake: 0.14, kick: 3.2, noise: 830, sound: 'rifle', value: 74000, len: 27, color: '#3b3f4a', pierce: 0, rarity: 2 },
  qbz: { id: 'qbz', name: 'QBZ95 式突击步枪', short: 'QBZ95', tier: 4, dmg: 33, rate: 9.0, mag: 30, reload: 1.95, spread: 0.03, pellets: 1, speed: 1720, range: 1060, shake: 0.13, kick: 3.4, noise: 820, sound: 'rifle', value: 128000, len: 28, color: '#4d5540', pierce: 1, rarity: 3 },
  barrett: { id: 'barrett', name: '巴雷特 M82 重狙', short: 'M82', tier: 5, dmg: 286, rate: 0.65, mag: 5, reload: 2.8, spread: 0.001, pellets: 1, speed: 3200, range: 1900, shake: 0.6, kick: 16, noise: 1400, sound: 'sniper', value: 2200000, len: 42, color: '#5a5f45', pierce: 4, rarity: 5 },
  m1911: { id: 'm1911', name: 'M1911 铁脊手枪', short: 'M1911', tier: 0, dmg: 33, rate: 3.9, mag: 8, reload: 1.15, spread: 0.037, pellets: 1, speed: 1320, range: 700, shake: 0.12, kick: 3.8, noise: 565, sound: 'pistol', value: 6500, len: 13, color: '#5e6262', pierce: 0, rarity: 0 },
  revolver: { id: 'revolver', name: '响尾蛇左轮', short: '响尾蛇', tier: 1, dmg: 49, rate: 2.8, mag: 6, reload: 1.7, spread: 0.03, pellets: 1, speed: 1430, range: 760, shake: 0.16, kick: 5.2, noise: 640, sound: 'pistol', value: 9500, len: 15, color: '#706557', pierce: 0, rarity: 1 },
  glock: { id: 'glock', name: 'Glock 星火手枪', short: 'Glock', tier: 3, dmg: 44, rate: 4.2, mag: 15, reload: 1.25, spread: .032, pellets: 1, speed: 1400, range: 700, shake: .12, kick: 4, noise: 620, sound: 'pistol', value: 62000, len: 15, color: RARITY_COLORS[3], pierce: 0, rarity: 3 },
  magnum: { id: 'magnum', name: '马格南 烈日左轮', short: '马格南', tier: 4, dmg: 78, rate: 2.6, mag: 6, reload: 1.7, spread: .028, pellets: 1, speed: 1520, range: 780, shake: .2, kick: 7, noise: 720, sound: 'pistol', value: 145000, len: 17, color: RARITY_COLORS[4], pierce: 1, rarity: 4 },
  blackstar: { id: 'blackstar', name: '大黑星 赤焰手枪', short: '大黑星', tier: 5, dmg: 62, rate: 5.0, mag: 16, reload: 1.35, spread: .029, pellets: 1, speed: 1500, range: 760, shake: .16, kick: 5, noise: 700, sound: 'pistol', value: 520000, len: 17, color: RARITY_COLORS[5], pierce: 1, rarity: 5 },
  s12k: { id: 's12k', name: 'S12K 战术霰弹', short: 'S12K', tier: 3, dmg: 17, rate: 2.3, mag: 9, reload: 2.0, spread: 0.225, pellets: 8, speed: 1190, range: 482, shake: 0.32, kick: 8.2, noise: 795, sound: 'shotgun', value: 49000, len: 26, color: '#56604d', pierce: 0, rarity: 2 },
  mini14: { id: 'mini14', name: 'Mini14 白桦精确步枪', short: 'Mini14', tier: 3, dmg: 48, rate: 3.8, mag: 18, reload: 1.75, spread: 0.023, pellets: 1, speed: 1950, range: 1100, shake: 0.17, kick: 5.8, noise: 845, sound: 'sniper', value: 57000, len: 27, color: '#71674c', pierce: 1, rarity: 2 },
  sr25: { id: 'sr25', name: 'SR25 灰隼精确步枪', short: 'SR25', tier: 4, dmg: 74, rate: 3.0, mag: 16, reload: 2.1, spread: 0.011, pellets: 1, speed: 2410, range: 1320, shake: 0.23, kick: 7.8, noise: 960, sound: 'sniper', value: 96000, len: 32, color: '#505a63', pierce: 1, rarity: 3 },
  m79: { id: 'm79', name: 'M79 短管榴弹', short: 'M79', tier: 3, dmg: 30, rate: 1.0, mag: 1, reload: 2.25, spread: 0.026, pellets: 1, speed: 730, range: 740, shake: 0.24, kick: 6, noise: 845, sound: 'explosion', value: 73000, len: 22, color: '#65503a', pierce: 0, rarity: 3, blast: { radius: 105, dmg: 112 } },
  m32: { id: 'm32', name: 'M32 转轮榴弹', short: 'M32', tier: 4, dmg: 38, rate: 1.35, mag: 4, reload: 3.4, spread: 0.035, pellets: 1, speed: 785, range: 830, shake: 0.28, kick: 7.5, noise: 930, sound: 'explosion', value: 119000, len: 28, color: '#5c654e', pierce: 0, rarity: 4, blast: { radius: 125, dmg: 108 } },
  scraplauncher: { id: 'scraplauncher', name: '垃圾发射器', short: '垃圾炮', tier: 3, dmg: 30, rate: 1.2, mag: 3, reload: 1.9, spread: .048, pellets: 1, speed: 820, range: 680, shake: .24, kick: 6.5, noise: 800, sound: 'shotgun', value: 48000, len: 25, color: '#946943', pierce: 0, rarity: 3, lootAmmo: true },
  // --- 金砂绿洲（沙漠）专属：连续命中越打越烫的「预热」系武器 ---
  dusthowl: { id: 'dusthowl', name: '沙嚎 S2 沙地霰弹', short: '沙嚎', tier: 4, dmg: 18, rate: 2.0, mag: 8, reload: 1.85, spread: 0.24, pellets: 9, speed: 1180, range: 470, shake: 0.3, kick: 8.5, noise: 780, sound: 'shotgun', value: 115000, len: 27, color: '#c99a4e', pierce: 0, rarity: 3, warmup: { gain: 2, max: 12 } },
  sphinxshot: { id: 'sphinxshot', name: '狮吼弩', short: '狮吼', tier: 4, dmg: 52, rate: 1.6, mag: 6, reload: 2.4, spread: 0.006, pellets: 1, speed: 2100, range: 1350, shake: 0.34, kick: 8.5, noise: 920, sound: 'sniper', value: 135000, len: 34, color: '#8a6b3a', pierce: 2, rarity: 3, warmup: { gain: 3, max: 18 } },
  // --- 绒云乐园（游乐场）专属：棉花弹命中减速，游乐炮弹更软更黏 ---
  teddy: { id: 'teddy', name: '泰迪波波枪', short: '泰迪', tier: 4, dmg: 24, rate: 14, mag: 40, reload: 1.7, spread: 0.05, pellets: 1, speed: 1500, range: 720, shake: 0.08, kick: 2, noise: 560, sound: 'smg', value: 150000, len: 19, color: '#e8a7b8', pierce: 0, rarity: 4 },
  carnage: { id: 'carnage', name: '游乐炮', short: '游乐炮', tier: 5, dmg: 26, rate: 1.1, mag: 4, reload: 2.6, spread: 0.04, pellets: 1, speed: 840, range: 780, shake: 0.3, kick: 6, noise: 820, sound: 'explosion', value: 980000, len: 30, color: '#7fc4d8', pierce: 0, rarity: 5, blast: { radius: 110, dmg: 95 } },
  // --- 各首领专属定制涂装武器（普通模式概率掉落，英雄模式必定掉落） ---
  cookie_smg: { id: 'cookie_smg', name: '焦糖饼干冲锋枪', short: '焦糖MP5', tier: 4, dmg: 21, rate: 12.6, mag: 36, reload: 1.45, spread: 0.058, pellets: 1, speed: 1480, range: 720, shake: 0.08, kick: 2.2, noise: 580, sound: 'smg', value: 148000, len: 20, color: '#c97b3e', pierce: 0, rarity: 4 },
  wheat_revolver: { id: 'wheat_revolver', name: '金穗左轮', short: '金穗', tier: 4, dmg: 68, rate: 3.0, mag: 6, reload: 1.55, spread: 0.024, pellets: 1, speed: 1540, range: 810, shake: 0.17, kick: 5.5, noise: 660, sound: 'pistol', value: 156000, len: 16, color: '#d9a23b', pierce: 1, rarity: 4 },
  blacksail_shotgun: { id: 'blacksail_shotgun', name: '黑帆火铳霰弹', short: '黑帆铳', tier: 4, dmg: 21, rate: 1.95, mag: 8, reload: 1.85, spread: 0.23, pellets: 9, speed: 1210, range: 485, shake: 0.33, kick: 8.5, noise: 780, sound: 'shotgun', value: 175000, len: 26, color: '#1c273b', pierce: 0, rarity: 4 },
  ironhook_rifle: { id: 'ironhook_rifle', name: '铁钩海雾步枪', short: '海雾M4', tier: 4, dmg: 34, rate: 9.2, mag: 34, reload: 1.8, spread: 0.032, pellets: 1, speed: 1720, range: 1020, shake: 0.12, kick: 3.1, noise: 800, sound: 'rifle', value: 192000, len: 27, color: '#29687c', pierce: 1, rarity: 4 },
  furnace_rifle: { id: 'furnace_rifle', name: '熔炉灼心步枪', short: '熔炉AK', tier: 5, dmg: 38, rate: 8.4, mag: 36, reload: 1.85, spread: 0.038, pellets: 1, speed: 1760, range: 1040, shake: 0.15, kick: 4.0, noise: 860, sound: 'rifle', value: 780000, len: 28, color: '#2d292a', pierce: 1, rarity: 5 },
  brood_carbine: { id: 'brood_carbine', name: '花冠绒翼突击', short: '花冠416', tier: 5, dmg: 33, rate: 11.4, mag: 42, reload: 1.7, spread: 0.026, pellets: 1, speed: 1780, range: 1080, shake: 0.11, kick: 2.7, noise: 820, sound: 'rifle', value: 860000, len: 28, color: '#2e755c', pierce: 2, rarity: 5 },
  ace_vulcan: { id: 'ace_vulcan', name: '赤焰王牌火神', short: '赤焰火神', tier: 5, dmg: 26, rate: 17.0, mag: 160, reload: 3.9, spread: 0.088, pellets: 1, speed: 1660, range: 980, shake: 0.17, kick: 2.9, noise: 1120, sound: 'lmg', value: 1150000, len: 36, color: '#b82924', pierce: 1, rarity: 5 },
  radar_sniper: { id: 'radar_sniper', name: '极光雷达重狙', short: '极光M82', tier: 5, dmg: 242, rate: 0.74, mag: 6, reload: 2.6, spread: 0.001, pellets: 1, speed: 3300, range: 1950, shake: 0.54, kick: 14, noise: 1320, sound: 'sniper', value: 1450000, len: 42, color: '#dce8ee', pierce: 4, rarity: 5 },
  king_scepter: { id: 'king_scepter', name: '鸭王御权步枪', short: '御权步枪', tier: 5, dmg: 40, rate: 10.2, mag: 40, reload: 1.65, spread: 0.022, pellets: 1, speed: 1840, range: 1120, shake: 0.11, kick: 2.8, noise: 840, sound: 'rifle', value: 1850000, len: 29, color: '#52287a', pierce: 3, rarity: 5 },
};

// Calibrated against fixed-seed NPC encounters. The existing NPC profiles,
// tutorial kit, skill multipliers and player item IDs stay intact.
const powerScale: Record<string, number> = {
  minigun: .75, m4legend: .78, aa12: .8, rpg: .79, hk416: .81, ironbreaker: .8,
  teddy: .86, qbz: .88, dusthowl: .88, s12k: .89, blackstar: .9,
  sr25: .89, dmr: .9, ak: .92, shotgun: .94, aug: .93, lmg: .92, chicago: .92,
  sniper: .91, awmlegend: .93, barrett: .82,
};
export const WEAPONS: Record<string, WeaponDef> = { ...NPC_LOADOUTS, ...TOYS };
for (const [id, factor] of Object.entries(powerScale)) {
  const w = NPC_LOADOUTS[id];
  WEAPONS[id] = {
    ...w, dmg: Math.round(w.dmg * factor),
    ...(w.blast && {blast: {...w.blast, dmg: Math.round(w.blast.dmg * factor)}}),
    ...(w.warmup && {warmup: {gain: w.warmup.gain * factor, max: w.warmup.max * factor}}),
  };
}

/** Weapons whose rounds are stuffed with cotton: they chill the target on hit, like the frost SMG. */
export const COTTON_WEAPONS = new Set(['teddy', 'carnage']);

export const LOOT_DAMAGE_CAP = 180;
export function lootShotDamage(value: number, multiplier = 1) {
  return Math.min(LOOT_DAMAGE_CAP, Math.floor((WEAPONS.scraplauncher.dmg + Math.floor(1.4 * Math.sqrt(value))) * multiplier));
}

/** Short category label used by warehouse filters and mod eligibility. */
export function weaponCategory(id: string): string {
  const w = WEAPONS[id];
  if (!w) return '其他';
  if (isToy(id)) return '毛绒玩具';
  if (w.blast || w.lootAmmo) return '发射器';
  if (w.sound === 'pistol') return '手枪';
  if (w.pellets > 1) return '霰弹枪';
  if (id === 'dmr' || id === 'mini14' || id === 'sr25') return '精确射手';
  if (w.sound === 'sniper') return '狙击枪';
  if (w.sound === 'lmg') return '机枪';
  if (w.sound === 'smg') return '冲锋枪';
  return '突击步枪';
}

export type WeaponMasteries = Partial<Record<string, number>>;

export const WEAPON_MASTERY_RANKS = [
  { price: 0, reload: 0, spread: 0 },
  { price: 18000, reload: .04, spread: 0 },
  { price: 42000, reload: .08, spread: .05 },
  { price: 78000, reload: .12, spread: .08 },
] as const;

export function weaponMastery(id: string, masteries: WeaponMasteries) {
  return WEAPON_MASTERY_RANKS[masteries[id] ?? 0] ?? WEAPON_MASTERY_RANKS[0];
}

const LAUNCHER_PROJECTILES: Partial<Record<string, ProjectileShape>> = {
  m79: 'grenade', m32: 'drumGrenade', rpg: 'rocket', scraplauncher: 'grenade', carnage: 'drumGrenade',
};

export function weaponProjectile(id: string): ProjectileShape {
  if (isToy(id)) return TOYS[id].shape;
  switch (weaponCategory(id)) {
    case '狙击枪': return 'star';
    case '手枪': return 'oval';
    case '霰弹枪': return 'sphere';
    case '冲锋枪': return 'needle';
    case '发射器': return LAUNCHER_PROJECTILES[id] ?? 'shell';
    default: return 'spindle';
  }
}

/** One-line signature trait shown next to the gun in the armory. */
export function weaponTrait(id: string): string {
  if (isToy(id)) return TOYS[id].trait;
  const w = WEAPONS[id];
  if (!w) return '';
  if (w.lootAmmo) return `发射背包中价值最低的垃圾，价值越高伤害越高，上限 ${LOOT_DAMAGE_CAP}。无垃圾时停火`;
  const effects = WEAPON_HIT_EFFECTS[id];
  if (effects) return [
    effects.burn && `灼烧 ${effects.burn.duration} 秒 · 每秒 ${effects.burn.dps}`,
    effects.rad && `辐射 ${effects.rad.duration} 秒 · 每秒 ${effects.rad.dps} · 目标射击伤害 −${Math.round((1 - RAD_SHOT_MULT) * 100)}%`,
  ].filter(Boolean).join('；');
  if (COTTON_WEAPONS.has(id)) return id === 'carnage' ? '直击与溅射使敌人减速' : '棉花弹命中使敌人减速';
  if (w.blast) return `爆炸 ${w.blast.dmg} · 半径 ${w.blast.radius}`;
  if (w.antiArmor) return `无视 ${Math.round(w.antiArmor * 100)}% 护甲`;
  if (WEAPONS[id]?.warmup) return '连续开火预热，停火或换弹后重置';
  if (CHILL_WEAPONS.has(id)) return '命中冰缓';
  if (w.pellets > 1) return `${w.pellets} 弹丸 · 收束改造专属`;
  if (w.pierce) return `穿透 ${w.pierce}`;
  switch (weaponCategory(id)) {
    case '手枪': return `轻便副武器 · 装填 ${w.reload} 秒`;
    case '冲锋枪': return `近距连射 · 射速 ${Math.round(w.rate * 60)} RPM`;
    case '突击步枪': return `中距连射 · 射程 ${w.range}`;
    default: return weaponPassiveLabel(id);
  }
}

/** Weapons whose bullets slow enemies on hit. */
export const CHILL_WEAPONS = new Set(['frostmp9', ...COTTON_WEAPONS]);
export interface TimedWeaponEffect { duration: number; dps: number }
export interface WeaponHitEffects { burn?: TimedWeaponEffect; rad?: TimedWeaponEffect }
export const WEAPON_HIT_EFFECTS: Partial<Record<string, WeaponHitEffects>> = {
  glock: { burn: { duration: 2.5, dps: 8 } },
  magnum: { rad: { duration: 3, dps: 6 } },
  blackstar: { burn: { duration: 3, dps: 10 }, rad: { duration: 3, dps: 8 } },
  furnace_rifle: { burn: { duration: 3, dps: 9 } },
  ace_vulcan: { burn: { duration: 2.5, dps: 7 } },
};
export const BURN_COLOR = '#ff853d';
export const RAD_COLOR = '#b9e34d';
export const RAD_SHOT_MULT = .8;
export const BOSS_STATUS_MULT = .5;
/** Weapons whose bullets explode on impact. */
export const EXPLOSIVE_WEAPONS = new Set(Object.values(WEAPONS).filter((weapon) => weapon.blast).map((weapon) => weapon.id));

/**
 * Innate family perks that exist outside the mod system, so each gun class
 * feels different before the player ever tunes it.
 * - shotgun: bonus damage at point-blank, falloff past mid range
 * - sniper: a higher critical chance and multiplier
 * - mg: hits slow the target (suppression)
 */
export type WeaponPassive = 'shotgun' | 'sniper' | 'marksman' | 'mg' | null;

export function weaponPassive(id: string): WeaponPassive {
  const category = weaponCategory(id);
  if (category === '霰弹枪') return 'shotgun';
  if (category === '狙击枪') return 'sniper';
  if (category === '精确射手') return 'marksman';
  if (category === '机枪') return 'mg';
  return null;
}

/** Damage multipliers for the shotgun's range-based passive. */
export const SHOTGUN_CLOSE_RANGE = 260;
export const SHOTGUN_CLOSE_BONUS = 1.35;
export const SHOTGUN_FAR_RANGE = 430;
export const SHOTGUN_FAR_FALLOFF = 0.8;
export const SNIPER_CRIT_RATE = 0.24;
export const SNIPER_CRIT_MULT = 2.2;
export const MARKSMAN_CRIT_RATE = .15;
export const MARKSMAN_CRIT_MULT = 3;
export const BOSS_CRIT_CAP = .4;

export function weaponCritical(passive: WeaponPassive): { rate: number; mult: number } {
  if (passive === 'sniper') return { rate: SNIPER_CRIT_RATE, mult: SNIPER_CRIT_MULT };
  if (passive === 'marksman') return { rate: MARKSMAN_CRIT_RATE, mult: MARKSMAN_CRIT_MULT };
  return { rate: .10, mult: 1.8 };
}

/** Short label for the innate family perk, shown in the armory next to the weapon trait. */
export function weaponPassiveLabel(id: string): string {
  const p = weaponPassive(id);
  if (p === 'shotgun') return `近距 +${Math.round((SHOTGUN_CLOSE_BONUS - 1) * 100)}%`;
  if (p === 'sniper' || p === 'marksman') {
    const { rate, mult } = weaponCritical(p);
    return `暴击率 ${Math.round(rate * 100)}% · ×${mult}`;
  }
  if (p === 'mg') return '命中压制';
  if (WEAPON_HIT_EFFECTS[id] || WEAPONS[id]?.lootAmmo) return weaponTrait(id);
  return '';
}

export function weaponItem(id: string): ItemDef {
  const w = WEAPONS[id];
  return { id: 'w_' + id, name: w.name, icon: `gear:w_${id}`, rarity: w.rarity, value: w.value, kind: 'weapon', weapon: id };
}

export type EnemyType = 'tideCrab' | 'bellFinch' | 'springHare' | 'crumbMouse' | 'blackSail' | 'harvest' | 'fuseDuck' | 'aegisDuck' | 'gelDuck' | 'chicken' | 'bandit' | 'elite' | 'armored' | 'lookout' | 'shield' | 'hen' | 'goose' | 'harborBoss' | 'foundryBoss'
  | 'broodQueen' | 'frostMarshal' | 'ironGuard' | 'duckKing' | 'flameAce' | 'radarWarden'
  | 'pharaohFalcon' | 'teddyBear' | 'svdSharpshooter' | 'smokeRunner' | 'plushRoach' | 'cookieCat';

export type BossSkillKind = 'cookieSwipe' | 'cookiePounce' | 'cookieVolley' | 'cookieBox' | 'cookieToy' | 'cookieTreat' | 'surf' | 'dropAnchor' | 'highTide' | 'reap' | 'charge' | 'pulse' | 'slam' | 'summon'
  | 'strafe' | 'napalm' | 'scan' | 'icewall' | 'mines'
  // H1：六只 BOSS 的专属新招。都复用一个现有招式的结算（伤害路径与单次伤害不变），只改布局/次数。
  | 'quake' | 'anchorRing' | 'slagRain' | 'sporeSplit' | 'iceBox' | 'gunRun'
  | 'sunScorch' | 'scarabRush' | 'fissure' | 'royalBind' | 'royalShieldRing' | 'frostLances' | 'ironBarrage' | 'emberDrop' | 'radarTripwire';
/** H1：新招对应的基础结算招式。 */
export const SKILL_BASE: Partial<Record<BossSkillKind, BossSkillKind>> = {
  reap:'slam', quake: 'slam', anchorRing: 'mines', slagRain: 'napalm', sporeSplit: 'napalm', iceBox: 'icewall', gunRun: 'strafe',
  sunScorch:'napalm', emberDrop:'napalm', scarabRush:'strafe', frostLances:'strafe', ironBarrage:'strafe',
  fissure:'slam', royalBind:'pulse', radarTripwire:'mines',
};
export const BOSS_SIGNATURE_COLORS: Partial<Record<BossSkillKind,string>> = {
  reap:'#d6ed57', sunScorch:'#ffc454', scarabRush:'#e5ba57', fissure:'#ef4770', royalBind:'#e5acff', royalShieldRing:'#ffd878',
  frostLances:'#91defc', ironBarrage:'#ff6255', emberDrop:'#ff8050', radarTripwire:'#5cdaeb',
};

/** H1：三段震地每一段的范围系数（不超过原 range）。 */
export const QUAKE_STEPS = [.55, .78, 1];

export interface BossPhase {
  windup: number;
  cooldown: number;
  damage: number;
  range: number;
}

export interface BossEncounter {
  skill: BossSkillKind;
  /** Bosses with several attacks cycle through these instead of a single skill. */
  skillCycle?: BossSkillKind[];
  /** 可选：按阶段分别轮换（[一阶段, 二阶段]）；有它时优先于 skillCycle。只改选哪一招，伤害仍取 phases。 */
  phaseCycles?: [BossSkillKind[], BossSkillKind[]];
  /** HUD label override for the signature skill. */
  skillName?: string;
  /** Current attack name shown in the boss HUD for each skill-cycle entry. */
  skillLabels?: Partial<Record<BossSkillKind, string>>;
  /** Text shown on cast; defaults to a per-skill message. */
  hitText?: string;
  /** Telegraph / ring tint as a CSS colour. */
  ringColor?: string;
  /** Minions hatched by the 'summon' skill: [phase 1 count, phase 2 count]. */
  summon?: { types: EnemyType[]; counts: [number, number] };
  warning: string;
  phaseWarning: string;
  phaseAt: number;
  phases: [BossPhase, BossPhase];
  trophy: ItemDef;
  /** Signature pool. Defaults to the encounter's own equipment. */
  weaponDrops?: string[];
  /** Reserve one of the six slots for a signature item on every victory. */
  guaranteedWeapon?: boolean;
}

// Felt colors shared by the overhead and 3D desert enemy silhouettes.
export const RAPTOR_ART = {
  hood: '#244f70', inset: '#317d83', gold: '#d8a34c', goldLight: '#f1cd79',
  feather: '#966447', featherDark: '#634535', featherLight: '#b98155',
  throat: '#eacb9d', cheek: '#56392c', eye: '#372728', jewel: '#2b9986',
} as const;

export interface EnemyDef {
  id: EnemyType;
  name: string;
  hp: number;
  armor: number;
  r: number;
  speed: number;
  vision: number;
  reaction: number;
  accuracy: number;
  score: number;
  weapons: string[];
  dmgMul: number;
  bulletSpeed: number;
  prefMin: number;
  prefMax: number;
  burst: [number, number];
  melee: number;
  boss: boolean;
  /** Front-only armour: bullets hitting the facing side are absorbed, the back is soft. */
  frontArmor?: boolean;
  /** Throws egg grenades at the player on a timer. */
  thrower?: boolean;
  encounter?: BossEncounter;
}

export const LASER_WEAPONS: ReadonlySet<string> = new Set(['dmr', 'sr25', 'sniper', 'awmlegend', 'radar_sniper']);

export const ENEMIES: Record<EnemyType, EnemyDef> = {
  plushRoach: { id:'plushRoach', name:'饼屑绒蟑螂', hp:37, armor:0, r:12, speed:205, vision:370, reaction:.18, accuracy:0, score:340, weapons:[], dmgMul:0, bulletSpeed:0, prefMin:0, prefMax:0, burst:[0,0], melee:7, boss:false },
  cookieCat: {
    id:'cookieCat', name:'饼干大王·胖团', hp:2160, armor:80, r:34, speed:222, vision:690, reaction:.28,
    accuracy:0, score:36500, weapons:[], dmgMul:0, bulletSpeed:0, prefMin:0, prefMax:68, burst:[0,0], melee:24, boss:true,
    encounter:{
      skill:'cookiePounce', phaseCycles:[
        ['cookiePounce','cookieSwipe','cookieBox','cookieVolley','cookiePounce','cookieSwipe','cookieToy','cookieTreat'],
        ['cookiePounce','cookieSwipe','cookieBox','cookiePounce','cookieVolley','cookieSwipe','cookieToy','cookiePounce','cookieTreat']
      ], skillLabels:{cookieSwipe:'闪电爪',cookiePounce:'飞扑',cookieVolley:'饼干齐射',cookieBox:'礼盒捉迷藏',cookieToy:'拨礼物',cookieTreat:'饼香诱饵'}, ringColor:'#ffd499',
      warning:'横跳躲飞扑，穿过饼干间隙；踩亮饼干盘能引胖团开小差。', phaseWarning:'肚子饿了！胖团越扑越快，饼干也更多了。', phaseAt:.50,
      phases:[{windup:.5,cooldown:.84,damage:33,range:294},{windup:.42,cooldown:.64,damage:39,range:350}],
      trophy:L('cookie_cat_bell','胖团的饼干铃铛','🔔',5,580000), weaponDrops:['cookie_smg'],
    }
  },
  svdSharpshooter: { id:'svdSharpshooter', name:'SVD 神射手', hp:105, armor:38, r:15, speed:123, vision:860,
    reaction:.55, accuracy:.025, score:2400, weapons:['dmr'], dmgMul:.44, bulletSpeed:960,
    prefMin:430, prefMax:680, burst:[1,1], melee:0, boss:false },
  smokeRunner: { id:'smokeRunner', name:'烟幕突击手', hp:92, armor:22, r:15, speed:185, vision:550,
    reaction:.64, accuracy:.16, score:1800, weapons:['mp9'], dmgMul:.24, bulletSpeed:760,
    prefMin:160,prefMax:320,burst:[4,6],melee:0,boss:false },
  fuseDuck: { id: 'fuseDuck', name: '自爆鸭', hp: 55, armor: 0, r: 15, speed: 184, vision: 430, reaction: 0.12, accuracy: 0, score: 720, weapons: [], dmgMul: 0, bulletSpeed: 0, prefMin: 150, prefMax: 265, burst: [0, 0], melee: 6, boss: false },
  aegisDuck: { id: 'aegisDuck', name: '护盾鸭', hp: 92, armor: 115, r: 17, speed: 87, vision: 480, reaction: 0.7, accuracy: 0.18, score: 2400, weapons: ['smg'], dmgMul: 0.22, bulletSpeed: 700, prefMin: 110, prefMax: 240, burst: [3, 5], melee: 0, boss: false, frontArmor: true },
  gelDuck: { id: 'gelDuck', name: '粘液鸭', hp: 71, armor: 0, r: 16, speed: 131, vision: 430, reaction: 0.12, accuracy: 0, score: 720, weapons: [], dmgMul: 0, bulletSpeed: 0, prefMin: 150, prefMax: 265, burst: [0, 0], melee: 6, boss: false },
  tideCrab: { id: 'tideCrab', name: '红绒招潮蟹', hp: 34, armor: 0, r: 13, speed: 174, vision: 282, reaction: .26, accuracy: 0, score: 270, weapons: [], dmgMul: 0, bulletSpeed: 0, prefMin: 0, prefMax: 0, burst: [0, 0], melee: 8, boss: false },
  bellFinch: { id: 'bellFinch', name: '铃铛雀', hp: 22, armor: 0, r: 10, speed: 168, vision: 532, reaction: .24, accuracy: 0, score: 230, weapons: [], dmgMul: 0, bulletSpeed: 0, prefMin: 0, prefMax: 0, burst: [0, 0], melee: 0, boss: false },
  springHare: { id: 'springHare', name: '弹簧绒兔', hp: 32, armor: 0, r: 12, speed: 197, vision: 355, reaction: .2, accuracy: 0, score: 300, weapons: [], dmgMul: 0, bulletSpeed: 0, prefMin: 0, prefMax: 0, burst: [0, 0], melee: 7, boss: false },
  crumbMouse: { id: 'crumbMouse', name: '面包屑鼠', hp: 24, armor: 0, r: 10, speed: 231, vision: 345, reaction: .27, accuracy: 0, score: 240, weapons: [], dmgMul: 0, bulletSpeed: 0, prefMin: 0, prefMax: 0, burst: [0, 0], melee: 3, boss: false },
  chicken: { id: 'chicken', name: '暴走鸡', hp: 28, armor: 0, r: 11, speed: 250, vision: 430, reaction: 0.12, accuracy: 0, score: 200, weapons: [], dmgMul: 0, bulletSpeed: 0, prefMin: 0, prefMax: 0, burst: [0, 0], melee: 6, boss: false },
  bandit: { id: 'bandit', name: '鸭匪', hp: 78, armor: 0, r: 15, speed: 150, vision: 480, reaction: 0.75, accuracy: 0.17, score: 600, weapons: ['pistol', 'smg', 'smg', 'shotgun'], dmgMul: 0.24, bulletSpeed: 680, prefMin: 190, prefMax: 370, burst: [3, 5], melee: 0, boss: false },
  elite: { id: 'elite', name: '精英鸭匪', hp: 110, armor: 50, r: 16, speed: 165, vision: 520, reaction: 0.5, accuracy: 0.12, score: 1500, weapons: ['rifle', 'smg', 'shotgun', 'rifle'], dmgMul: 0.26, bulletSpeed: 760, prefMin: 220, prefMax: 420, burst: [4, 7], melee: 0, boss: false },
  armored: { id: 'armored', name: '护甲鸭', hp: 94, armor: 80, r: 17, speed: 122, vision: 475, reaction: 0.72, accuracy: 0.19, score: 1300, weapons: ['shotgun'], dmgMul: 0.23, bulletSpeed: 630, prefMin: 90, prefMax: 200, burst: [1, 1], melee: 0, boss: false },
  lookout: { id: 'lookout', name: '哨戒鸭', hp: 66, armor: 0, r: 14, speed: 175, vision: 600, reaction: 0.68, accuracy: 0.16, score: 1000, weapons: ['rifle'], dmgMul: 0.2, bulletSpeed: 820, prefMin: 370, prefMax: 570, burst: [2, 3], melee: 0, boss: false },
  shield: { id: 'shield', name: '盾卫鸭', hp: 126, armor: 200, r: 18, speed: 92, vision: 480, reaction: 0.7, accuracy: 0.18, score: 2400, weapons: ['smg'], dmgMul: 0.22, bulletSpeed: 700, prefMin: 110, prefMax: 240, burst: [3, 5], melee: 0, boss: false, frontArmor: true },
  hen: { id: 'hen', name: '投弹母鸡', hp: 78, armor: 0, r: 15, speed: 130, vision: 560, reaction: 0.6, accuracy: 0, score: 2100, weapons: [], dmgMul: 0, bulletSpeed: 0, prefMin: 240, prefMax: 420, burst: [0, 0], melee: 5, boss: false, thrower: true },
  harvest: {
    id:'harvest',name:'麦穗稻草鸭',hp:720,armor:45,r:26,speed:85,vision:545,reaction:.6,
    accuracy:.26,score:9000,weapons:['pistol'],dmgMul:.16,bulletSpeed:560,
    prefMin:130,prefMax:240,burst:[2,3],melee:0,boss:true,
    encounter:{skill:'reap',skillName:'隔垄收割',skillCycle:['reap'],skillLabels:{reap:'隔垄收割'},
      warning:'离开亮起的麦垄，站到两垄之间。',phaseWarning:'多收一垄，注意脚下。',phaseAt:.45,
      phases:[{windup:1.38,cooldown:8,damage:21,range:400},{windup:1.12,cooldown:6.5,damage:26,range:440}],
      trophy:L('gold_wheat','丰收金麦穗','🌾',4,48000), weaponDrops:['wheat_revolver']},
  },
  goose: {
    id: 'goose', name: '鹅老大', hp: 1144, armor: 120, r: 26, speed: 130, vision: 650, reaction: 0.4,
    accuracy: 0.15, score: 15000, weapons: ['chicago'], dmgMul: 0.2, bulletSpeed: 700,
    prefMin: 150, prefMax: 380, burst: [10, 16], melee: 0, boss: true,
    encounter: {
      skill:'quake', skillCycle:['quake'], skillName:'三段震地', skillLabels:{quake:'三段震地'},
      warning:'杏色三重环出现时，向外跑，踩点翻滚，墙挡不住。', phaseWarning:'震圈扩大。', phaseAt: 0.5,
      phases: [
        { windup: 1.25, cooldown: 7.2, damage: 14, range: 300 },
        { windup: 1.0, cooldown: 5.5, damage: 19, range: 400 },
      ],
      weaponDrops: ['chicago'],
      trophy: L('goose_crest', '鹅老大羽冠', '🪶', 4, 120000),
    },
  },
  blackSail: {
    id:'blackSail', name:'黑帆船长', hp:720, armor:45, r:24, speed:112, vision:680, reaction:.62,
    accuracy:.19, score:9200, weapons:['shotgun'], dmgMul:.17, bulletSpeed:550,
    prefMin:85,prefMax:240,burst:[1,1],melee:0,boss:true,
    encounter:{
      skill:'surf',skillName:'海浪冲击',phaseAt:.45,
      phaseCycles:[['surf','summon','dropAnchor'],['highTide','dropAnchor','surf','summon']],
      skillLabels:{surf:'海浪冲击',summon:'船长号令',dropAnchor:'抛锚重击',highTide:'狂暴潮汐'},
      warning:'横移躲开扇形浪，离开锚印。搜船长拿钥匙，开北灯岛宝箱。',phaseWarning:'三重潮汐向外推进，侧移或翻滚！',
      phases:[{windup:1.08,cooldown:5.6,damage:19,range:350},{windup:.86,cooldown:4.8,damage:23,range:390}],
      summon:{types:['bandit'],counts:[2,2]},trophy:L('gold_captain_hat','金色船长帽','gold_captain_hat',4,96000),
      weaponDrops:['blacksail_shotgun'],
    },
  },
  harborBoss: {
    id: 'harborBoss', name: '铁钩船长', hp: 915, armor: 75, r: 24, speed: 140, vision: 620, reaction: 0.5,
    accuracy: 0.22, score: 11000, weapons: ['shotgun'], dmgMul: 0.22, bulletSpeed: 620,
    prefMin: 90, prefMax: 240, burst: [1, 1], melee: 0, boss: true,
    encounter: {
      skill:'charge', skillCycle:['charge'], skillName:'铁钩冲撞', skillLabels:{charge:'铁钩冲撞'},
      warning:'双箭头出现时，横移引它撞墙，趁晕眩反击。', phaseWarning:'冲得更远。', phaseAt: 0.5,
      phases: [
        { windup: .72, cooldown: 7.5, damage: 24, range: 360 },
        { windup: .58, cooldown: 5.8, damage: 31, range: 470 },
      ],
      trophy: L('captain_log', '船长航海日志', '📕', 4, 96000),
      weaponDrops: ['ironhook_rifle'],
    },
  },
  foundryBoss: {
    id: 'foundryBoss', name: '炉心监工', hp: 1430, armor: 180, r: 27, speed: 112, vision: 690, reaction: 0.42,
    accuracy: 0.16, score: 22000, weapons: ['rifle'], dmgMul: 0.26, bulletSpeed: 760,
    prefMin: 180, prefMax: 300, burst: [5, 8], melee: 0, boss: true,
    encounter: {
      skill:'pulse', skillCycle:['pulse'], skillName:'炉心热浪', skillLabels:{pulse:'炉心热浪'},
      warning:'迎着橙色热浪翻滚，或躲到实墙后。', phaseWarning:'热浪范围扩大。', phaseAt: 0.45,
      phases: [
        { windup: 1.25, cooldown: 8, damage: 38, range: 250 },
        { windup: 1.05, cooldown: 6.5, damage: 48, range: 340 },
      ],
      trophy: L('furnace_core', '封存炉芯', '🧿', 5, 260000),
      weaponDrops: ['furnace_rifle'],
    },
  },
  // --- 追加战区首领：难度按 孵化场 → 哨站双首领 → 王陵 递增 ---
  broodQueen: {
    id: 'broodQueen', name: '孵巢鸭后', hp: 2145, armor: 150, r: 30, speed: 100, vision: 720, reaction: 0.36,
    accuracy: 0.16, score: 32000, weapons: ['smg'], dmgMul: 0.24, bulletSpeed: 700,
    prefMin: 180, prefMax: 360, burst: [5, 8], melee: 0, boss: true,
    encounter: {
      skill:'summon', skillCycle:['summon'], skillName:'孵巢爆发', skillLabels:{summon:'孵巢爆发'},
      summon: { types: ['chicken', 'hen', 'bandit'], counts: [4, 6] },
      warning:'青绿蛋巢出现时，清掉刚孵出的小鸡，别让它们围住你。', phaseWarning:'每窝数量增加。', phaseAt: 0.5,
      phases: [
        { windup: 1.4, cooldown: 10, damage: 0, range: 620 },
        { windup: 1.1, cooldown: 6.5, damage: 0, range: 760 },
      ],
      trophy: L('queen_egg', '鸭后金蛋', '🥚', 5, 620000),
      weaponDrops: ['brood_carbine'],
    },
  },
  frostMarshal: {
    id: 'frostMarshal', name: '霜羽元帅', hp: 1859, armor: 160, r: 28, speed: 140, vision: 720, reaction: 0.35,
    accuracy: 0.14, score: 30000, weapons: ['frostmp9'], dmgMul: 0.26, bulletSpeed: 800,
    prefMin: 260, prefMax: 460, burst: [6, 10], melee: 0, boss: true,
    encounter: {
      skill:'iceBox', skillCycle:['iceBox'], skillName:'冰墙围合', skillLabels:{iceBox:'冰墙围合'},
      warning:'冰蓝三面棱墙出现时，朝元帅方向的缺口走，受困就打碎冰墙。', phaseWarning:'冰墙延长。', phaseAt: 0.45,
      phases: [
        { windup: 1.2, cooldown: 8.5, damage: 20, range: 300 },
        { windup: 0.95, cooldown: 6, damage: 27, range: 390 },
      ],
      trophy: L('frost_insignia', '霜羽元帅徽记', '❄️', 5, 580000),
      weaponDrops: ['frostmp9'],
    },
  },
  ironGuard: {
    id: 'ironGuard', name: '铁壁统领', hp: 2717, armor: 280, r: 31, speed: 88, vision: 620, reaction: 0.45,
    accuracy: 0.2, score: 34000, weapons: ['lmg'], dmgMul: 0.26, bulletSpeed: 720,
    prefMin: 120, prefMax: 280, burst: [8, 12], melee: 0, boss: true, frontArmor: true,
    encounter: {
      skill:'ironBarrage', skillCycle:['ironBarrage'], skillName:'铁幕齐射', skillLabels:{ironBarrage:'铁幕齐射'},
      warning:'绯红并排弹道出现时，绕到侧后方避开正面齐射。', phaseWarning:'三列增至五列。', phaseAt: 0.5,
      phases: [
        { windup: .72, cooldown: 7.2, damage: 24, range: 380 },
        { windup: .58, cooldown: 5.6, damage: 31, range: 480 },
      ],
      trophy: L('iron_badge', '铁壁统领勋章', '🛡️', 5, 540000),
      weaponDrops: ['ironbreaker'],
    },
  },
  // --- 冰火空军基地双首领：与霜锋哨站同为噩梦级，但攻击范围更大、节奏更快 ---
  flameAce: {
    id: 'flameAce', name: '烈焰王牌', hp: 2002, armor: 150, r: 28, speed: 150, vision: 740, reaction: 0.32,
    accuracy: 0.15, score: 32000, weapons: ['smg'], dmgMul: 0.26, bulletSpeed: 820,
    prefMin: 260, prefMax: 480, burst: [6, 9], melee: 0, boss: true,
    encounter: {
      skill:'strafe', skillCycle:['strafe'], skillName:'低空扫射', skillLabels:{strafe:'低空扫射'},
      warning:'朱红贯穿航线出现时，横穿航线，别顺着飞机跑。', phaseWarning:'双机交叉扫射。', phaseAt: 0.5,
      phases: [
        { windup: 1.3, cooldown: 8, damage: 22, range: 900 },
        { windup: 1.05, cooldown: 6, damage: 28, range: 1100 },
      ],
      trophy: L('ace_wings', '王牌飞行徽章', '🎖️', 5, 560000),
      weaponDrops: ['ace_vulcan'],
    },
  },
  radarWarden: {
    id: 'radarWarden', name: '冰霜雷达官', hp: 1788, armor: 200, r: 27, speed: 105, vision: 900, reaction: 0.3,
    accuracy: 0.12, score: 30000, weapons: ['dmr'], dmgMul: 0.28, bulletSpeed: 1100,
    prefMin: 420, prefMax: 700, burst: [1, 2], melee: 0, boss: true,
    encounter: {
      skill:'scan', skillCycle:['scan'], skillName:'雷达锁定', skillLabels:{scan:'雷达锁定'},
      warning:'青色扫描扇出现时，扫描结束前躲到墙后，别让它看见你。', phaseWarning:'锁定后连发三弹。', phaseAt: 0.45,
      phases: [
        { windup: 1.2, cooldown: 8.5, damage: 26, range: 900 },
        { windup: 0.95, cooldown: 6, damage: 34, range: 1000 },
      ],
      trophy: L('radar_core', '极地雷达核心', '📡', 5, 540000),
      weaponDrops: ['radar_sniper'],
    },
  },
  // --- 金砂绿洲（沙漠）首领：法老金雕，围绕金字塔的灼热法阵与沙尘召唤 ---
  pharaohFalcon: {
    id: 'pharaohFalcon', name: '法老金雕', hp: 2236, armor: 170, r: 29, speed: 128, vision: 700, reaction: 0.38,
    accuracy: 0.16, score: 34000, weapons: ['dmr'], dmgMul: 0.25, bulletSpeed: 900,
    prefMin: 260, prefMax: 520, burst: [3, 5], melee: 0, boss: true,
    encounter: {
      skill:'sunScorch', skillCycle:['sunScorch'], skillName:'日光灼烧', skillLabels:{sunScorch:'日光灼烧'},
      warning:'金色日轮出现时，走出光斑，等余热散去。', phaseWarning:'再添两处日斑。', phaseAt: 0.5,
      phases: [
        { windup: 1.25, cooldown: 7.5, damage: 32, range: 300 },
        { windup: 1.0, cooldown: 6, damage: 39, range: 375 },
      ],
      trophy: L('pharaoh_scarab', '法老圣甲虫', '🪲', 5, 600000),
      weaponDrops: ['dusthowl', 'sphinxshot'],
    },
  },
  // --- 绒云乐园（游乐场）首领：毛绒熊王，把整个乐园当成自己的毛绒箱 ---
  teddyBear: {
    id: 'teddyBear', name: '毛绒熊王', hp: 2028, armor: 130, r: 30, speed: 153, vision: 680, reaction: 0.4,
    accuracy: 0.15, score: 30000, weapons: ['smg'], dmgMul: 0.24, bulletSpeed: 720,
    prefMin: 180, prefMax: 400, burst: [5, 8], melee: 0, boss: true,
    encounter: {
      skill:'fissure', skillCycle:['fissure'], skillName:'指向裂地', skillLabels:{fissure:'指向裂地'},
      warning:'熊掌锁定后横移，避开扑击和裂地。', phaseWarning:'红眼狂暴，裂地分三道。', phaseAt: 0.5,
      phases: [
        { windup: 1.14, cooldown: 7.2, damage: 34, range: 320 },
        { windup: .95, cooldown: 5.5, damage: 42, range: 410 },
      ],
      trophy: L('teddy_crown', '熊王纽扣冠', '🧸', 5, 560000),
      weaponDrops: ['teddy', 'carnage'],
    },
  },
  duckKing: {
    id: 'duckKing', name: '鸭王', hp: 3718, armor: 240, r: 35, speed: 120, vision: 760, reaction: 0.3,
    accuracy: 0.15, score: 55000, weapons: ['ak'], dmgMul: 0.28, bulletSpeed: 820,
    prefMin: 200, prefMax: 400, burst: [6, 10], melee: 0, boss: true,
    encounter: {
      skill:'royalBind', skillCycle:['royalBind'], skillName:'王权定身', skillLabels:{royalBind:'王权定身'},
      warning:'紫色锁链印出现时，离开王印，已定身就翻滚解开。', phaseWarning:'定身更久。', phaseAt: 0.45,
      phases: [
        { windup: 1.15, cooldown: 7.5, damage: 22, range: 340 },
        { windup: 0.9, cooldown: 5, damage: 30, range: 430 },
      ],
      trophy: L('duck_throne', '鸭王御座', '👑', 5, 1800000),
      weaponDrops: ['king_scepter'],
    },
  },
};

export interface ContainerDef {
  name: string;
  min: number;
  max: number;
  w: number;
  h: number;
  weights: number[];
  special?: 'med' | 'weapon' | 'vending' | 'treasure' | 'coins';
}

export const CONTAINER_DEFS: Record<string, ContainerDef> = {
  crate: { name: '木箱', min: 2, max: 4, w: 34, h: 30, weights: [46, 32, 15, 5.5, 1.3, 0.2] },
  toolbox: { name: '工具箱', min: 2, max: 3, w: 34, h: 22, weights: [28, 40, 22, 8, 1.6, 0.25] },
  medbox: { name: '医疗箱', min: 2, max: 3, w: 30, h: 26, weights: [40, 40, 15, 5, 0, 0], special: 'med' },
  weaponcase: { name: '武器箱', min: 1, max: 2, w: 46, h: 22, weights: [0, 0, 0, 0, 0, 0], special: 'weapon' },
  pc: { name: '电脑机箱', min: 1, max: 3, w: 24, h: 32, weights: [8, 22, 40, 22, 6, 0.6] },
  desktop: { name: '台式电脑', min: 1, max: 3, w: 44, h: 34, weights: [4, 16, 38, 28, 12, 2] },
  laptop: { name: '笔记本电脑', min: 1, max: 2, w: 36, h: 26, weights: [3, 14, 36, 31, 14, 2] },
  safe: { name: '保险箱', min: 2, max: 3, w: 32, h: 32, weights: [0, 8, 28, 36, 22, 6] },
  duffel: { name: '旅行包', min: 2, max: 4, w: 36, h: 24, weights: [34, 34, 20, 9, 2.5, 0.35] },
  vending: { name: '贩卖机', min: 2, max: 3, w: 48, h: 58, weights: [0, 0, 0, 0, 0, 0], special: 'vending' },
  treasure_chest: { name: '宝箱', min: 2, max: 3, w: 42, h: 32, weights: [0, 8, 28, 34, 22, 8], special: 'treasure' },
  coin_pile: { name: '金币堆', min: 1, max: 2, w: 36, h: 28, weights: [0, 0, 0, 0, 0, 0], special: 'coins' },
};

export type CharacterId = 'pilot' | 'duck' | 'tank' | 'scout' | 'hamster' | 'rabbit' | 'gull' | 'chick';

export type CharacterTraitType =
  | 'explosionResistance' | 'reloadSpeed' | 'moveSpeed' | 'lootSpeed' | 'hpBonus'
  | 'luck' | 'rollDistance' | 'firstShotDamage' | 'armoredDamageResistance'
  | 'gunshotNoiseReduction' | 'extraContainerLoot' | 'lowHealthMoveSpeed' | 'vehicleTurn';

interface CharacterTraitEffect {
  type: CharacterTraitType;
  value: number;
}

export const OPERATOR_EQUIPMENT_COLORS: Partial<Record<CharacterId, { helmet: string; brim: string; stitch: string; vest: string }>> = {
  hamster: { helmet: '#d47b39', brim: '#a9552b', stitch: '#f9d190', vest: '#995836' },
  rabbit: { helmet: '#cc809a', brim: '#a55d77', stitch: '#ffe5ce', vest: '#a5617f' },
  gull: { helmet: '#27679d', brim: '#1d506e', stitch: '#b9dcdd', vest: '#307889' },
  chick: { helmet: '#9cac42', brim: '#6f852c', stitch: '#f2dfa0', vest: '#7c883b' },
};

export const GULL_FEATHERS = ['#fff9ed', '#f4eee2', '#ffffff', '#d8d7d3'];
export const GULL_BEAK = '#efa12b';

export interface CharacterDef {
  id: CharacterId;
  name: string;
  role: string;
  speed: number;
  armorScale: number;
  armorBonus: number;
  minArmor: number;
  feathers: string[];
  specialty: { categories: string[]; damageBonus: number; blastRadiusBonus?: number; description: string };
  trait: CharacterTraitEffect & { description: string };
  secondaryTrait?: CharacterTraitEffect;
}

export const CHARACTERS: readonly CharacterDef[] = [
  { id: 'duck', name: '小黄', role: '均衡', speed: 240, armorScale: 1, armorBonus: 0, minArmor: 25, feathers: ['#ffd43b', '#fff1a8', '#ffffff', '#f2c12e'],
    specialty: { categories: ['突击步枪', '冲锋枪'], damageBonus: 0.12, description: '突击步枪与冲锋枪伤害 +12%' },
    trait: { type: 'reloadSpeed', value: 0.08, description: '换弹时间 −8% · 换弹完成后首发伤害 +20%' },
    secondaryTrait: { type: 'firstShotDamage', value: 0.20 } },
  { id:'pilot', name:'小翼', role:'飞行员', speed:254, armorScale:.9, armorBonus:0, minArmor:12, feathers:['#ffe0a1','#a37843','#fff3d1','#ce3728'],
    specialty:{categories:['手枪','冲锋枪'],damageBonus:.1,description:'手枪与冲锋枪伤害 +10%'},
    trait:{type:'vehicleTurn',value:.2,description:'民用汽车与邮机转向 +20% · 搜索快 12%'},
    secondaryTrait:{type:'lootSpeed',value:.12} },
  { id: 'tank', name: '铁头', role: '重甲', speed: 192, armorScale: 1, armorBonus: 45, minArmor: 0, feathers: ['#b0bca1', '#728573', '#d8dbb9'],
    specialty: { categories: ['霰弹枪', '发射器'], damageBonus: 0.12, blastRadiusBonus: 0.10, description: '霰弹近距伤害 +12% · 发射器爆炸半径 +10%' },
    trait: { type: 'explosionResistance', value: 0.12, description: '受到爆炸伤害 −12% · 有护甲时受到的伤害 −8%' },
    secondaryTrait: { type: 'armoredDamageResistance', value: 0.08 } },
  { id: 'scout', name: '快羽', role: '侦察', speed: 288, armorScale: 0.55, armorBonus: 0, minArmor: 15, feathers: ['#a2e1ea', '#63aec1', '#d8f3f3'],
    specialty: { categories: ['手枪', '狙击枪'], damageBonus: 0.12, description: '手枪与狙击枪伤害 +12%' },
    trait: { type: 'moveSpeed', value: 0.04, description: '移动速度 +4% · 枪声惊动敌人的范围 −25%' },
    secondaryTrait: { type: 'gunshotNoiseReduction', value: 0.25 } },
  { id: 'hamster', name: '栗栗', role: '囤货', speed: 252, armorScale: 0.9, armorBonus: 0, minArmor: 10, feathers: ['#d9a066', '#f2d3a7', '#8a5f34', '#ffe3b8'],
    specialty: { categories: ['冲锋枪', '发射器'], damageBonus: 0.12, description: '冲锋枪与发射器伤害 +12%' },
    trait: { type: 'lootSpeed', value: 0.3, description: '容器搜索速度 +30% · 每个容器额外一件普通物资' },
    secondaryTrait: { type: 'extraContainerLoot', value: 1 } },
  { id: 'rabbit', name: '跳跳', role: '闪避', speed: 258, armorScale: 0.8, armorBonus: 10, minArmor: 5, feathers: ['#f2f0ea', '#c9c4b8', '#ffffff', '#e8dcd0'],
    specialty: { categories: ['霰弹枪', '手枪'], damageBonus: 0.12, description: '近距霰弹与手枪伤害 +12%' },
    trait: { type: 'rollDistance', value: 0.40, description: '翻滚距离 +40%' } },
  { id: 'gull', name: '浪条', role: '尖兵', speed: 234, armorScale: 1.15, armorBonus: 20, minArmor: 30, feathers: GULL_FEATHERS,
    specialty: { categories: ['狙击枪', '精确射手'], damageBonus: 0.12, description: '狙击枪与精确射手伤害 +12%' },
    trait: { type: 'luck', value: 0.05, description: '搜刮幸运 +5% · 容器与遗体的随机宝藏有 5% 概率升一档' } },
  { id: 'chick', name: '叽叽', role: '突击', speed: 246, armorScale: 0.75, armorBonus: 15, minArmor: 15, feathers: ['#ffe066', '#f7c948', '#fff6d8', '#e8b93a'],
    specialty: { categories: ['机枪', '突击步枪'], damageBonus: 0.12, description: '机枪与突击步枪伤害 +12%' },
    trait: { type: 'hpBonus', value: 30, description: '生命上限 +30 · 生命不高于 35% 时移速 +15%' },
    secondaryTrait: { type: 'lowHealthMoveSpeed', value: 0.15 } },
];

export function getCharacter(id?: string): CharacterDef {
  return CHARACTERS.find((character) => character.id === id) ?? CHARACTERS[0];
}

// ---------- per-character talent trees (角色养成) ----------
export type TalentStat = 'moveSpeed' | 'damage' | 'armor' | 'hp' | 'reload' | 'lootSpeed' | 'rollCd' | 'capacity'
  | 'vehicleTurn' | 'vehicleAcceleration';

export interface TalentNode {
  id: string;
  name: string;
  desc: string;
  icon: string;
  cost: number;
  /** 0–2 列：三条天赋分支。 */
  branch: 0 | 1 | 2;
  /** 0–2 层：每层依赖同分支低一层。 */
  tier: 0 | 1 | 2;
  effects: Partial<Record<TalentStat, number>>;
  requires?: string;
}

export type TalentMap = Partial<Record<CharacterId, string[]>>;

const T = (id: string, name: string, desc: string, icon: string, cost: number,
  branch: 0 | 1 | 2, tier: 0 | 1 | 2, effects: Partial<Record<TalentStat, number>>): TalentNode =>
  ({ id, name, desc, icon, cost: Math.round(cost * 1.8 / 1000) * 1000, branch, tier, effects });

const signature = (id: string, name: string, desc: string, icon: string, cost: number, branch: 0 | 1 | 2, requires: string): TalentNode =>
  ({ ...T(id, name, desc, icon, cost, branch, 2, {}), requires });

/** 每个角色 3 条分支 × 3 层；同分支内必须自下而上点亮。 */
export const TALENTS: Record<CharacterId, TalentNode[]> = {
  duck: [
    T('duck_field', '战场直觉', '背包 +2 格', '🎒', 12000, 0, 0, { capacity: 2 }),
    T('duck_bags', '后勤背包', '背包再 +4 格', '🧳', 30000, 0, 1, { capacity: 4 }),
    T('duck_stock', '满载而归', '背包再 +4 格 · 生命 +10', '📦', 65000, 0, 2, { capacity: 4, hp: 10 }),
    T('duck_sight', '战术视野', '全武器伤害 +4%', '🎯', 14000, 1, 0, { damage: 0.04 }),
    T('duck_gun', '枪法练习', '全武器伤害再 +6%', '🔫', 32000, 1, 1, { damage: 0.06 }),
    T('duck_ace', '王牌射手', '伤害再 +8% · 护甲 +10', '🏅', 70000, 1, 2, { damage: 0.08, armor: 10 }),
    T('duck_roll', '闪身步伐', '翻滚冷却 −10%', '💨', 12000, 2, 0, { rollCd: 0.1 }),
    T('duck_legs', '弹射腿部', '翻滚冷却再 −10% · 移速 +4%', '🦵', 30000, 2, 1, { rollCd: 0.1, moveSpeed: 0.04 }),
    T('duck_ghost', '战场幽灵', '翻滚冷却再 −15% · 移速 +6%', '👻', 68000, 2, 2, { rollCd: 0.15, moveSpeed: 0.06 }),
    signature('duck_decoy', '布影突围', '翻滚留下 2 秒烟幕，冷却 10 秒', '💨', 92000, 2, 'duck_ghost'),
    signature('duck_field_reload', '双手备战', '成功治疗后装满当前弹匣', '🩹', 91000, 0, 'duck_stock'),
  ],
  tank: [
    T('tank_plate', '钢胸甲', '护甲 +15', '🛡️', 14000, 0, 0, { armor: 15 }),
    T('tank_ribs', '肋下护板', '护甲再 +20', '⛓️', 34000, 0, 1, { armor: 20 }),
    T('tank_bulwark', '移动堡垒', '护甲再 +25 · 生命 +15', '🏰', 72000, 0, 2, { armor: 25, hp: 15 }),
    T('tank_cal', '重弹装药', '全武器伤害 +5%', '💥', 16000, 1, 0, { damage: 0.05 }),
    T('tank_heavy', '穿甲弹芯', '全武器伤害再 +7%', '🔩', 36000, 1, 1, { damage: 0.07 }),
    T('tank_siege', '攻城专家', '伤害再 +9% · 护甲 +10', '🏯', 75000, 1, 2, { damage: 0.09, armor: 10 }),
    T('tank_steady', '稳固步伐', '移速 +3%（不拖慢装弹）', '🥾', 13000, 2, 0, { moveSpeed: 0.03 }),
    T('tank_supply', '车载军需', '背包 +4 格 · 换弹 −10%', '🚚', 32000, 2, 1, { capacity: 4, reload: 0.1 }),
    T('tank_logistics', '重装后勤', '背包再 +4 格 · 换弹 −15%', '🧰', 70000, 2, 2, { capacity: 4, reload: 0.15 }),
    signature('tank_counter', '铁壁反击', '穿甲受击时使近身攻击者眩晕，冷却 5 秒', '🛡️', 94000, 0, 'tank_bulwark'),
    signature('tank_shove', '重甲撞开', '有护甲时翻滚推开近处普通敌人', '💥', 93000, 2, 'tank_logistics'),
  ],
  scout: [
    T('scout_lung', '深呼吸', '生命 +15', '🫁', 12000, 0, 0, { hp: 15 }),
    T('scout_heart', '强心针', '生命再 +20', '💉', 30000, 0, 1, { hp: 20 }),
    T('scout_vital', '野战体能', '生命再 +25 · 护甲 +10', '🧬', 66000, 0, 2, { hp: 25, armor: 10 }),
    T('scout_eye', '鹰眼', '全武器伤害 +4%', '👁️', 14000, 1, 0, { damage: 0.04 }),
    T('scout_range', '千里镜', '全武器伤害再 +6%', '🔭', 32000, 1, 1, { damage: 0.06 }),
    T('scout_marks', '神射手', '伤害再 +8% · 换弹 −10%', '🎖️', 70000, 1, 2, { damage: 0.08, reload: 0.1 }),
    T('scout_wind', '疾风步', '移速 +5%', '🌪️', 13000, 2, 0, { moveSpeed: 0.05 }),
    T('scout_dash', '侧向冲刺', '移速再 +5% · 翻滚冷却 −10%', '⚡', 31000, 2, 1, { moveSpeed: 0.05, rollCd: 0.1 }),
    T('scout_phantom', '掠影', '移速再 +7% · 翻滚冷却 −15%', '🌀', 69000, 2, 2, { moveSpeed: 0.07, rollCd: 0.15 }),
    signature('scout_first_round', '冷枪定身', '手枪或精确武器的满弹匣首发可定住普通敌人', '🎯', 94000, 1, 'scout_marks'),
    signature('scout_quickdraw', '秒拔副枪', '切到手枪时立即可射击，冷却 5 秒', '⚡', 91000, 2, 'scout_phantom'),
  ],
  hamster: [
    T('hamster_pouch', '颊囊囤货', '搜索快 10%', '🐹', 12000, 0, 0, { lootSpeed: 0.1 }),
    T('hamster_cache', '地下粮仓', '搜索快再 +15%', '🥜', 30000, 0, 1, { lootSpeed: 0.15 }),
    T('hamster_vault', '松鼠金库', '搜索快再 +15% · 背包 +4 格', '🏦', 66000, 0, 2, { lootSpeed: 0.15, capacity: 4 }),
    T('hamster_fury', '小牙利齿', '全武器伤害 +4%', '🦷', 14000, 1, 0, { damage: 0.04 }),
    T('hamster_grind', '磨牙打磨', '全武器伤害再 +6%', '⚙️', 32000, 1, 1, { damage: 0.06 }),
    T('hamster_snipe', '谷仓急射', '伤害再 +8% · 换弹 −10%', '🌾', 70000, 1, 2, { damage: 0.08, reload: 0.1 }),
    T('hamster_wheel', '跑轮训练', '移速 +4%', '🎡', 13000, 2, 0, { moveSpeed: 0.04 }),
    T('hamster_mile', '百谷马拉松', '移速再 +5% · 生命 +10', '🏃', 31000, 2, 1, { moveSpeed: 0.05, hp: 10 }),
    T('hamster_blitz', '谷仓闪电', '移速再 +6% · 背包 +2 格', '⚡', 69000, 2, 2, { moveSpeed: 0.06, capacity: 2 }),
    signature('hamster_hidden', '暗格搜刮', '每个普通物资箱可额外搜出一件物资', '🔎', 93000, 0, 'hamster_vault'),
    signature('hamster_sort', '开箱先手', '开始搜索立即看见首件物品，冷却 8 秒', '📦', 92000, 2, 'hamster_blitz'),
  ],
  rabbit: [
    T('rabbit_hop', '兔跳', '翻滚冷却 −10%', '🐇', 12000, 0, 0, { rollCd: 0.1 }),
    T('rabbit_bounce', '弹跳垫', '翻滚冷却再 −15%', '🪶', 30000, 0, 1, { rollCd: 0.15 }),
    T('rabbit_zephyr', '疾风兔步', '翻滚冷却再 −15% · 移速 +4%', '🌬️', 66000, 0, 2, { rollCd: 0.15, moveSpeed: 0.04 }),
    T('rabbit_dodge', '闪避直觉', '生命 +15', '🛡️', 14000, 1, 0, { hp: 15 }),
    T('rabbit_nerve', '神经末梢', '生命再 +20', '🧠', 32000, 1, 1, { hp: 20 }),
    T('rabbit_survivor', '游击老兵', '生命再 +20 · 护甲 +10', '🎗️', 70000, 1, 2, { hp: 20, armor: 10 }),
    T('rabbit_ears', '顺风双耳', '搜索快 10%', '👂', 13000, 2, 0, { lootSpeed: 0.1 }),
    T('rabbit_scent', '循迹鼻法', '搜索快再 +15% · 换弹 −10%', '🌿', 31000, 2, 1, { lootSpeed: 0.15, reload: 0.1 }),
    T('rabbit_tracker', '荒野追踪者', '搜索快再 +15% · 背包 +2 格', '🐾', 69000, 2, 2, { lootSpeed: 0.15, capacity: 2 }),
    signature('rabbit_reset', '连环闪身', '翻滚躲掉伤害时重置翻滚冷却，每 6 秒一次', '🐇', 93000, 0, 'rabbit_zephyr'),
    signature('rabbit_buckshot', '回身霰弹', '翻滚后 2 秒内首发霰弹短暂停住普通敌人', '💨', 92000, 2, 'rabbit_tracker'),
  ],
  gull: [
    T('gull_skin', '硬喙硬皮', '护甲 +15', '🪶', 14000, 0, 0, { armor: 15 }),
    T('gull_scale', '覆羽鳞甲', '护甲再 +20', '🐚', 34000, 0, 1, { armor: 20 }),
    T('gull_cliff', '悬崖壁垒', '护甲再 +25 · 生命 +15', '⛰️', 72000, 0, 2, { armor: 25, hp: 15 }),
    T('gull_bolt', '尖喙弹射', '全武器伤害 +5%', '⚡', 16000, 1, 0, { damage: 0.05 }),
    T('gull_storm', '风暴击落', '全武器伤害再 +7%', '🌩️', 36000, 1, 1, { damage: 0.07 }),
    T('gull_harpoon', '海神鱼叉', '伤害再 +9% · 护甲 +10', '🔱', 75000, 1, 2, { damage: 0.09, armor: 10 }),
    T('gull_glide', '滑翔姿态', '移速 +4%', '🪽', 13000, 2, 0, { moveSpeed: 0.04 }),
    T('gull_tailwind', '顺风尾流', '移速再 +5% · 背包 +2 格', '🌊', 31000, 2, 1, { moveSpeed: 0.05, capacity: 2 }),
    T('gull_jetstream', '急流飞行', '移速再 +6% · 换弹 −10%', '🚀', 69000, 2, 2, { moveSpeed: 0.06, reload: 0.1 }),
    signature('gull_cover', '远程掩护', '远距离精确射击压制目标附近的普通敌人', '🔭', 94000, 1, 'gull_harpoon'),
    signature('gull_rechamber', '顺风上膛', '远距离精确击倒后立即可射击，冷却 6 秒', '🪽', 93000, 2, 'gull_jetstream'),
  ],
  pilot: [
    T('pilot_mail','快递袋','背包 +2 格','✉',12000,0,0,{capacity:2}),
    T('pilot_scan','空中侦察','搜索快 15%','🔍',28000,0,1,{lootSpeed:.15}),
    T('pilot_cargo','加急空邮','背包再 +3 格','📦',69000,0,2,{capacity:3}),
    T('pilot_pad','羊绒内衬','护甲 +12','🧥',13000,1,0,{armor:12}),
    T('pilot_belt','安全带','生命 +12','🧵',32000,1,1,{hp:12}),
    T('pilot_shell','防风夹克','护甲再 +20','🛡',65000,1,2,{armor:20}),
    T('pilot_wind','顺风','移速 +4%','🍃',13000,2,0,{moveSpeed:.04}),
    T('pilot_dive','轻踏油门','移速再 +4% · 民用汽车与邮机加速响应 +12%','🪶',31000,2,1,{moveSpeed:.04,vehicleAcceleration:.12}),
    T('pilot_return','稳稳返航','移速再 +5% · 生命 +8 · 民用汽车与邮机转向 +8%','🛩',71000,2,2,{moveSpeed:.05,hp:8,vehicleTurn:.08}),
  ],
  chick: [
    T('chick_peck', '啄食搜索', '搜索快 10%', '🐣', 12000, 0, 0, { lootSpeed: 0.1 }),
    T('chick_crumb', '碎屑雷达', '搜索快再 +15%', '🍖', 30000, 0, 1, { lootSpeed: 0.15 }),
    T('chick_feast', '盛宴时刻', '搜索快再 +15% · 背包 +4 格', '🍗', 66000, 0, 2, { lootSpeed: 0.15, capacity: 4 }),
    T('chick_peckfire', '连啄火力', '全武器伤害 +4%', '🔥', 14000, 1, 0, { damage: 0.04 }),
    T('chick_barrage', '机枪雏鹰', '全武器伤害再 +6%', '🗯️', 32000, 1, 1, { damage: 0.06 }),
    T('chick_ranger', '雏鹰突击', '伤害再 +8% · 换弹 −10%', '🎖️', 70000, 1, 2, { damage: 0.08, reload: 0.1 }),
    T('chick_sprint', '扑翅冲刺', '移速 +5%', '🏃', 13000, 2, 0, { moveSpeed: 0.05 }),
    T('chick_flock', '雏鸟群行', '移速再 +5% · 生命 +10', '🐦', 31000, 2, 1, { moveSpeed: 0.05, hp: 10 }),
    T('chick_squad', '突击雏军', '移速再 +6% · 护甲 +10', '🎯', 69000, 2, 2, { moveSpeed: 0.06, armor: 10 }),
    signature('chick_pin', '成排弹雨', '机枪或步枪连射的每第六发压制附近普通敌人', '🔥', 94000, 1, 'chick_ranger'),
    signature('chick_reserve', '备用弹链', '机枪低于四分之一弹量时击倒敌人会自动装满，冷却 12 秒', '📦', 93000, 2, 'chick_squad'),
  ],
};

export function talentById(characterId: CharacterId, id: string): TalentNode | undefined {
  return TALENTS[characterId].find((node) => node.id === id);
}

/** 某角色已点天赋的聚合效果。 */
export function talentEffects(characterId: CharacterId, owned: readonly string[]): Record<TalentStat, number> {
  const out: Record<TalentStat, number> = { moveSpeed: 0, damage: 0, armor: 0, hp: 0, reload: 0, lootSpeed: 0, rollCd: 0, capacity: 0, vehicleTurn: 0, vehicleAcceleration: 0 };
  for (const node of TALENTS[characterId]) {
    if (!owned.includes(node.id)) continue;
    for (const [stat, value] of Object.entries(node.effects)) out[stat as TalentStat] += value;
  }
  return out;
}

/** 下一层要求：同分支低一层已点。 */
export function talentUnlocked(characterId: CharacterId, owned: readonly string[], node: TalentNode): boolean {
  if (node.requires) return owned.includes(node.requires);
  if (node.tier === 0) return true;
  const prev = TALENTS[characterId].find((candidate) => candidate.branch === node.branch && candidate.tier === node.tier - 1);
  return !!prev && owned.includes(prev.id);
}

export function characterTraitValue(character: CharacterDef, type: CharacterTraitType): number {
  if (character.trait.type === type) return character.trait.value;
  return character.secondaryTrait?.type === type ? character.secondaryTrait.value : 0;
}

export function characterArmor(character: CharacterDef, armor: number) {
  return Math.max(character.minArmor, Math.round(armor * character.armorScale) + character.armorBonus);
}

export function characterWeaponBonus(character: CharacterDef, weaponId: string) {
  const specialty = character.specialty;
  const category = weaponCategory(weaponId);
  const base = { damage: 1, blastRadius: 1, closeDamage: 1 };
  if (!specialty.categories.includes(category)) return base;
  if (category === '发射器') return { ...base, damage: specialty.blastRadiusBonus ? 1 : 1 + specialty.damageBonus, blastRadius: 1 + (specialty.blastRadiusBonus ?? 0) };
  if (category === '霰弹枪') return { ...base, closeDamage: 1 + specialty.damageBonus };
  return { ...base, damage: 1 + specialty.damageBonus };
}

export function characterMoveSpeed(character: CharacterDef) {
  return character.speed * (1 + characterTraitValue(character, 'moveSpeed'));
}

export interface Loadout {
  id: string;
  name: string;
  tag: string;
  desc: string;
  cost: number;
  primary: string | null;
  armor: number;
  bandages: number;
  medkits: number;
  throwables: Partial<Record<ThrowableId, number>>;
}

export const EMPTY_LOADOUT: Loadout = {
  id: 'empty', name: '零装备', tag: '零成本', desc: '无武器、护甲或补给', cost: 0,
  primary: null, armor: 0, bandages: 0, medkits: 0, throwables: {},
};

export const LOADOUTS: Loadout[] = [
  { id: 'knife', name: '跑刀', tag: '零成本', desc: 'M9 手枪 · 1 绷带', cost: 0, primary: null, armor: 0, bandages: 1, medkits: 0, throwables: {} },
  { id: 'assault', name: '突击', tag: '均衡', desc: 'MP5 · 二级甲 · 绷带×2 · 急救针 · 手雷', cost: 60000, primary: 'smg', armor: 60, bandages: 2, medkits: 1, throwables: { grenade: 1 } },
  { id: 'heavy', name: '重装', tag: '火力压制', desc: 'M4A1 · 四级甲 · 绷带×3 · 急救针×2 · 手雷×2', cost: 180000, primary: 'rifle', armor: 120, bandages: 3, medkits: 2, throwables: { grenade: 2 } },
];

export const KIT_STYLES = [
  { id: 'armor', name: '跑刀', note: 'M9 手枪 · 无护甲 · 1 绷带', pack: 1,
    tiers: [[null, 0, 1, 0, {}]] },
  { id: 'balanced', name: '均衡', note: '火力、护甲与补给均衡', pack: 2,
    tiers: [['m1911', 1, 1, 0, {}], ['smg', 2, 2, 0, { grenade: 1 }], ['rifle', 3, 2, 1, { grenade: 1, smoke: 1 }], ['mini14', 4, 3, 1, { grenade: 2, smoke: 1 }], ['sr25', 5, 3, 2, { grenade: 2, smoke: 2 }]] },
  { id: 'breach', name: '强攻', note: '优先武器与投掷物', pack: 3,
    tiers: [['revolver', 0, 1, 0, { grenade: 1 }], ['mp9', 1, 1, 0, { grenade: 2, flash: 1 }], ['s12k', 1, 2, 0, { grenade: 2, flash: 2, fire: 1 }], ['m79', 2, 2, 1, { grenade: 3, flash: 2, fire: 1 }], ['m32', 2, 3, 1, { grenade: 3, flash: 1, fire: 2 }],
      ['m32', 4, 3, 1, { grenade: 3, flash: 1, fire: 2, smoke: 1 }]] },
] satisfies { id: string; name: string; note: string; pack: number; tiers: [string | null, number, number, number, Partial<Record<ThrowableId, number>>][] }[];

const budgetKits = KIT_STYLES.flatMap((style) => style.tiers.map(([primary, grade, bandages, medkits, items], i): Loadout => {
  const armor = ARMORS[grade - 1];
  const throwables: Partial<Record<ThrowableId, number>> = items;
  const cost = (primary ? WEAPONS[primary].value : 0) + (armor?.value ?? 0)
    + bandages * ITEM_BANDAGE.value + medkits * ITEM_MEDKIT.value
    + THROWABLE_IDS.reduce((sum, id) => sum + (throwables[id] ?? 0) * THROWABLES[id].value, 0);
  return { id: `budget-${style.id}-${i}`, name: style.name, tag: style.note,
    desc: `${WEAPONS[primary ?? 'pistol'].name} · ${armor?.name ?? '无护甲'}`, cost, primary: primary === 'pistol' ? null : primary, armor: armor?.armor ?? 0, bandages, medkits, throwables };
}));

export function findLoadout(id: string) {
  return LOADOUTS.find((kit) => kit.id === id) ?? budgetKits.find((kit) => kit.id === id);
}

export function budgetLoadout(style: string, budget: number) {
  return budgetKits.filter((kit) => kit.id.startsWith(`budget-${style}-`) && kit.cost <= budget).at(-1) ?? LOADOUTS[0];
}

export const STARTING_STASH = 100000;

// ---------- permanent character upgrades ----------
export const UPGRADE_KEYS = ['capacity', 'rollCd', 'speed', 'breakRush', 'insurance', 'fieldAid'] as const;
export type UpgradeKey = (typeof UPGRADE_KEYS)[number];
export type CharacterUpgrades = Record<UpgradeKey, number>;

export const NO_UPGRADES: Readonly<CharacterUpgrades> = {
  capacity: 0, rollCd: 0, speed: 0, breakRush: 0, insurance: 0, fieldAid: 0,
};
export const UPGRADE_MAX = 5;

export const UPGRADE_INFO: Record<UpgradeKey, { name: string; desc: string }> = {
  capacity: { name: '扩容背包', desc: '每级 +4 格' },
  rollCd: { name: '翻滚训练', desc: '每级翻滚冷却 −0.07 秒' },
  speed: { name: '轻装疾行', desc: '每级移速 +6%' },
  breakRush: { name: '破甲快手', desc: '打破敌甲后，3 秒内提高射速' },
  insurance: { name: '撤离保险', desc: '撤离失败时按比例折现背包物资' },
  fieldAid: { name: '战地急救', desc: '每局第一次受到致命伤时恢复生命' },
};

export function upgradePrice(key: UpgradeKey, level: number): number {
  const base = key === 'breakRush' || key === 'insurance' || key === 'fieldAid' ? 18000 : 12000;
  return Math.round((base + level * 18000) * 1.8 / 1000) * 1000;
}

export const breakRushBonus = (level: number) => level > 0 ? .12 + level * .04 : 0;
export const insuranceRate = (level: number) => level * .08;
export const fieldAidHealth = (level: number) => level > 0 ? 15 + level * 5 : 0;

export function upgradeValue(key: UpgradeKey, level: number): string {
  if (key === 'capacity') return `${20 + level * 4} 格`;
  if (key === 'rollCd') return `${Math.max(0.37, 0.72 - level * 0.07).toFixed(2)} 秒`;
  if (key === 'speed') return `${100 + level * 6}%`;
  if (key === 'breakRush') return `+${Math.round(breakRushBonus(level) * 100)}%`;
  if (key === 'insurance') return `${Math.round(insuranceRate(level) * 100)}%`;
  return `+${fieldAidHealth(level)} HP`;
}

export function fmtMoney(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m.toString().padStart(2, '0')}:${r.toString().padStart(2, '0')}`;
}
