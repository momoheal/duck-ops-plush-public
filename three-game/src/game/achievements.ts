import type { RaidResult } from './game';

export const SPEEDRUN_SECONDS = 3 * 60;
export const LOW_HEALTH_PERCENT = 10;

// Check type coverage, not the raw boss count: a repeated enemy must not substitute for another.
function defeatedAll(r: RaidResult, ids: readonly string[]): boolean {
  return ids.every(id => (r.killsBy[id] ?? 0) > 0);
}

// A rescued operator stops spawning after their first unlock. Returning as that
// operator keeps the award attainable for existing saves without retroactive grants.
function homecoming(r: RaidResult, map: RaidResult['mapId'], who: NonNullable<RaidResult['rescuedCharacter']>): boolean {
  return r.mapId === map && (r.rescuedCharacter === who || r.characterId === who);
}

export const ACHIEVEMENTS = [
  { id: 'first-extract', name: '第一次回家', description: '首次从正式战区成功撤离。', enName: 'Home at Last', enDescription: 'Extract from a standard raid for the first time.', qualifies: () => true },
  { id: 'quick-extract', name: '速战速撤', description: `在 ${SPEEDRUN_SECONDS / 60} 分钟内成功撤离。`, enName: 'In and Out', enDescription: `Extract within ${SPEEDRUN_SECONDS / 60} minutes.`, qualifies: (r: RaidResult) => r.time <= SPEEDRUN_SECONDS },
  { id: 'single-item', name: '只此一件', description: '结算时恰好带出 1 件战利品。', enName: 'Just the One', enDescription: 'Extract with exactly one piece of loot on the results screen.', qualifies: (r: RaidResult) => r.items.length === 1 },
  { id: 'low-health', name: '命悬一线', description: `以 ${LOW_HEALTH_PERCENT}% 或更低的生命值成功撤离。`, enName: 'By a Feather', enDescription: `Extract with ${LOW_HEALTH_PERCENT}% health or less.`, qualifies: (r: RaidResult) => !!r.extraction && r.extraction.healthRatio > 0 && r.extraction.healthRatio <= LOW_HEALTH_PERCENT / 100 },
  { id: 'empty-loadout', name: '空手起家', description: '选择零装备出击并成功撤离，途中可以拾取装备。', enName: 'Empty-Handed', enDescription: 'Deploy with no equipment and extract. You may pick up gear during the raid.', qualifies: (r: RaidResult) => r.startedWithoutGear },
  { id: 'no-kills', name: '和平撤离', description: '在击杀数为 0 的情况下成功撤离。', enName: 'No Feathers Ruffled', enDescription: 'Extract with zero kills.', qualifies: (r: RaidResult) => r.extraction?.kills === 0 },
  { id: 'red-loot', name: '大红到手', description: '至少带出 1 件最高稀有度的红色战利品。', enName: 'Seeing Red', enDescription: 'Extract with at least one top-rarity red item.', qualifies: (r: RaidResult) => r.items.some((item) => item.rarity === 5) },
  { id: 'boss-extract', name: '首领猎手', description: '击败至少一名首领，并从同一局成功撤离。', enName: 'Boss Hunter', enDescription: 'Defeat a boss and extract in the same raid.', qualifies: (r: RaidResult) => (r.extraction?.bossKills ?? 0) > 0 },
  { id: 'island-duet', name: '小岛二重唱', description: '在鸭鸭岛救出叽叽并撤离，或使用叽叽在该岛撤离。', enName: 'Island Duet', enDescription: 'Extract from Duckling Isle after rescuing Peep or playing as Peep.', qualifies: (r: RaidResult) => homecoming(r, 'island', 'chick') },
  { id: 'harbor-home', name: '归港的羽毛', description: '在盐雾货港救出浪条并撤离，或使用浪条在该港撤离。', enName: 'Home Port', enDescription: 'Extract from Saltmist Harbor after rescuing Ripple or playing as Ripple.', qualifies: (r: RaidResult) => homecoming(r, 'harbor', 'gull') },
  { id: 'forge-friend', name: '炉火有伴', description: '在赤炉工厂救出铁头并撤离，或使用铁头在该厂撤离。', enName: 'Hearthmates', enDescription: 'Extract from Redforge Works after rescuing Ironhead or playing as Ironhead.', qualifies: (r: RaidResult) => homecoming(r, 'foundry', 'tank') },
  { id: 'park-pass', name: '双人票', description: '在绒云乐园救出栗栗并撤离，或使用栗栗在乐园撤离。', enName: 'Admit Two', enDescription: 'Extract from Cloudstitch Park after rescuing Chestnut or playing as Chestnut.', qualifies: (r: RaidResult) => homecoming(r, 'playland', 'hamster') },
  { id: 'hatchery-trail', name: '穿过芦苇', description: '在腐叶孵化场救出快羽并撤离，或使用快羽在该地撤离。', enName: 'Through the Reeds', enDescription: 'Extract from Rotleaf Hatchery after rescuing Swiftwing or playing as Swiftwing.', qualifies: (r: RaidResult) => homecoming(r, 'hatchery', 'scout') },
  { id: 'oasis-hop', name: '沙海兔印', description: '在金砂绿洲救出跳跳并撤离，或使用跳跳在该地撤离。', enName: 'Oasis Hop', enDescription: 'Extract from Golden Sands Oasis after rescuing Hopper or playing as Hopper.', qualifies: (r: RaidResult) => homecoming(r, 'desert', 'rabbit') },
  { id: 'full-seams', name: '针脚撑满', description: '单局撤离时，结算清单至少有 8 件战利品。', enName: 'Bursting at the Seams', enDescription: 'Extract with at least 8 items on the loot list.', qualifies: (r: RaidResult) => r.items.length >= 8 },
  { id: 'patchwork-palette', name: '四色拼布', description: '单局撤离时，带出的战利品至少有 4 种稀有度。', enName: 'Patchwork Palette', enDescription: 'Extract with loot spanning 4 or more different rarity tiers.', qualifies: (r: RaidResult) => new Set(r.items.map(item => item.rarity)).size >= 4 },
  { id: 'quiet-courier', name: '悄悄送达', description: '零击杀撤离，且结算清单至少有 3 件战利品。', enName: 'Quiet Courier', enDescription: 'Extract with zero kills and at least 3 items on the loot list.', qualifies: (r: RaidResult) => r.extraction?.kills === 0 && r.items.length >= 3 },
  { id: 'outpost-pair', name: '雪线双星', description: '在霜锋哨站同一局击败两位不同的首领并撤离。', enName: 'Twin Stars', enDescription: 'Defeat both distinct bosses in one Frostedge Outpost raid and extract.', qualifies: (r: RaidResult) => r.mapId === 'outpost' && defeatedAll(r, ['frostMarshal', 'ironGuard']) },
  { id: 'airbase-duo', name: '冰火合章', description: '在冰火空军基地同一局击败两位不同的首领并撤离。', enName: 'Fire and Frost', enDescription: 'Defeat both distinct bosses in one Fire & Ice Airbase raid and extract.', qualifies: (r: RaidResult) => r.mapId === 'airbase' && defeatedAll(r, ['flameAce', 'radarWarden']) },
  { id: 'palace-six', name: '六枚王印', description: '在鸭王王宫同一局击败全部 6 位不同的首领并撤离。', enName: 'Six Royal Seals', enDescription: 'Defeat all 6 distinct bosses in one Duck King Palace raid and extract.', qualifies: (r: RaidResult) => r.mapId === 'mausoleum' && defeatedAll(r, ['frostMarshal', 'ironGuard', 'flameAce', 'radarWarden', 'broodQueen', 'duckKing']) },
  { id: 'tidy-trove', name: '小而珍贵', description: '仅带出 1 件战利品，且其稀有度为金色或红色。', enName: 'Small but Precious', enDescription: 'Extract with just one item, of gold or red rarity.', qualifies: (r: RaidResult) => r.items.length === 1 && r.items[0].rarity >= 4 },
  { id: 'million-haul', name: '百万拼图', description: '单局带出的战利品总价值达到 100 万。', enName: 'Million-Piece Puzzle', enDescription: 'Extract with loot worth at least 1,000,000 in one raid.', qualifies: (r: RaidResult) => r.value >= 1_000_000 },
  { id: 'rainbow-run', name: '全色线轴', description: '单局带出全部 6 种稀有度的战利品。', enName: 'Rainbow Spool', enDescription: 'Extract with all 6 rarity tiers in one haul.', qualifies: (r: RaidResult) => [0, 1, 2, 3, 4, 5].every(tier => r.items.some(item => item.rarity === tier)) },
  { id: 'matchbox', name: '平凡收藏家', description: '单局带出至少 3 件最低稀有度的战利品。', enName: 'Everyday Treasures', enDescription: 'Extract with 3 or more common, lowest-tier items.', qualifies: (r: RaidResult) => r.items.filter(item => item.rarity === 0).length >= 3 },
  { id: 'charged-home', name: '满格归队', description: '撤离时生命值为满值，且带出至少 1 件战利品。', enName: 'Back at Full Charge', enDescription: 'Extract at full health with at least one piece of loot.', qualifies: (r: RaidResult) => (r.extraction?.healthRatio ?? 0) >= 1 && r.items.length > 0 },
  { id: 'early-post', name: '早班邮差', description: '在 2 分钟内带出至少 3 件战利品。', enName: 'Early Post', enDescription: 'Extract in 2 minutes or less with at least 3 items.', qualifies: (r: RaidResult) => r.time <= 120 && r.items.length >= 3 },
  { id: 'late-bell', name: '五分钟铃响', description: '在行动开始至少 5 分钟后成功撤离。', enName: 'Five-Minute Bell', enDescription: 'Extract after spending at least 5 minutes in a raid.', qualifies: (r: RaidResult) => r.time >= 300 },
  { id: 'threadbare', name: '轻装满载', description: '零装备出击，带出价值至少 10 万的战利品。', enName: 'From Scraps to Riches', enDescription: 'Start empty and extract with loot worth at least 100,000.', qualifies: (r: RaidResult) => r.startedWithoutGear && r.value >= 100_000 },
  { id: 'thin-thread', name: '攥紧宝贝', description: '以不超过 25% 的剩余生命值带出红色战利品。', enName: 'Hold On Tight', enDescription: 'Extract alive at 25% health or less with a red item.', qualifies: (r: RaidResult) => !!r.extraction && r.extraction.healthRatio > 0 && r.extraction.healthRatio <= .25 && r.items.some(item => item.rarity === 5) },
  { id: 'swiftwing-express', name: '风的回信', description: '使用快羽，在 150 秒内带出至少 2 件战利品。', enName: 'Wind Mail', enDescription: 'As Swiftwing, extract within 150 seconds with 2 or more items.', qualifies: (r: RaidResult) => r.characterId === 'scout' && r.time <= 150 && r.items.length >= 2 },
  { id: 'chestnut-stores', name: '栗栗的冬储', description: '使用栗栗，单局带出至少 6 种不同名称的战利品。', enName: 'Winter Stores', enDescription: 'As Chestnut, extract with at least 6 differently named items.', qualifies: (r: RaidResult) => r.characterId === 'hamster' && new Set(r.items.map(item => item.name)).size >= 6 },
  { id: 'hopper-light', name: '兔脚轻轻', description: '使用跳跳，零击杀带出价值至少 5 万的战利品。', enName: 'Soft Steps', enDescription: 'As Hopper, extract with zero kills and loot worth at least 50,000.', qualifies: (r: RaidResult) => r.characterId === 'rabbit' && r.extraction?.kills === 0 && r.value >= 50_000 },
  { id: 'ironhead-steady', name: '稳稳接住', description: '使用铁头，击败首领后以至少 75% 生命值撤离。', enName: 'Steady as a Rock', enDescription: 'As Ironhead, defeat a boss and extract with at least 75% health.', qualifies: (r: RaidResult) => r.characterId === 'tank' && !!r.extraction && r.extraction.bossKills >= 1 && r.extraction.healthRatio >= .75 },
  { id: 'ripple-rare', name: '浪里淘金', description: '使用浪条，带出至少 2 件金色或红色战利品。', enName: 'Treasure Tide', enDescription: 'As Ripple, extract with at least 2 gold or red items.', qualifies: (r: RaidResult) => r.characterId === 'gull' && r.items.filter(item => item.rarity >= 4).length >= 2 },
  { id: 'peep-leads', name: '小个子领队', description: '使用叽叽，击败首领并在 3 分钟内撤离。', enName: 'Little Leader', enDescription: 'As Peep, defeat a boss and extract within 3 minutes.', qualifies: (r: RaidResult) => r.characterId === 'chick' && (r.extraction?.bossKills ?? 0) > 0 && r.time <= 180 },
  { id: 'sunny-crown', name: '小黄觐见', description: '使用小黄，在鸭王王宫击败鸭王并撤离。', enName: 'Royal Audience', enDescription: 'As Sunny, defeat the Duck King at Duck King Palace and extract.', qualifies: (r: RaidResult) => r.characterId === 'duck' && r.mapId === 'mausoleum' && (r.killsBy.duckKing ?? 0) > 0 },
  { id: 'bare-badge', name: '白手取章', description: '零装备出击，击败首领并成功撤离。', enName: 'Badge from Scratch', enDescription: 'Deploy empty, defeat a boss and extract.', qualifies: (r: RaidResult) => r.startedWithoutGear && (r.extraction?.bossKills ?? 0) > 0 },
  { id: 'silent-red', name: '静悄悄的大红', description: '零击杀带出至少 1 件红色战利品。', enName: 'Silent Ruby', enDescription: 'Extract with zero kills and at least one red item.', qualifies: (r: RaidResult) => r.extraction?.kills === 0 && r.items.some(item => item.rarity === 5) },
  { id: 'feather-kept', name: '岛风作签', description: '在鸭鸭岛击败该区首领，带出鹅老大羽冠。', enName: 'Wind Bookmark', enDescription: 'Defeat the boss in Duckling Isle and extract with the Goose Crest.', qualifies: (r: RaidResult) => r.mapId === 'island' && (r.killsBy.goose ?? 0) > 0 && r.items.some(item => item.icon === '🪶' && item.rarity === 4) },
  { id: 'ships-diary', name: '航海日记', description: '在盐雾货港击败该区首领，带出船长航海日志。', enName: 'Captain’s Pages', enDescription: 'Defeat the boss in Saltmist Harbor and extract with the Captain’s Log.', qualifies: (r: RaidResult) => r.mapId === 'harbor' && (r.killsBy.harborBoss ?? 0) > 0 && r.items.some(item => item.icon === '📕' && item.rarity === 4) },
  { id: 'warm-core', name: '熄灯以后', description: '在赤炉工厂击败该区首领，带出封存炉芯。', enName: 'After the Glow', enDescription: 'Defeat the boss in Redforge Works and extract with the Sealed Core.', qualifies: (r: RaidResult) => r.mapId === 'foundry' && (r.killsBy.foundryBoss ?? 0) > 0 && r.items.some(item => item.icon === '🧿' && item.rarity === 5) },
  { id: 'golden-nest', name: '金窝归客', description: '在腐叶孵化场击败该区首领，带出鸭后金蛋。', enName: 'Golden Nest', enDescription: 'Defeat the boss in Rotleaf Hatchery and extract with the Broodqueen’s Golden Egg.', qualifies: (r: RaidResult) => r.mapId === 'hatchery' && (r.killsBy.broodQueen ?? 0) > 0 && r.items.some(item => item.icon === '🥚' && item.rarity === 5) },
  { id: 'scarab-courier', name: '沙海信使', description: '在金砂绿洲击败该区首领，带出法老圣甲虫。', enName: 'Dune Courier', enDescription: 'Defeat the boss in Golden Sands Oasis and extract with the Pharaoh’s Scarab.', qualifies: (r: RaidResult) => r.mapId === 'desert' && (r.killsBy.pharaohFalcon ?? 0) > 0 && r.items.some(item => item.icon === '🪲' && item.rarity === 5) },
  { id: 'button-crown', name: '纽扣加冕', description: '在绒云乐园击败该区首领，带出熊王纽扣冠。', enName: 'Crowned in Buttons', enDescription: 'Defeat the boss in Cloudstitch Park and extract with the Teddy’s Button Crown.', qualifies: (r: RaidResult) => r.mapId === 'playland' && (r.killsBy.teddyBear ?? 0) > 0 && r.items.some(item => item.icon === '🧸' && item.rarity === 5) },
] as const;

export type AchievementId = (typeof ACHIEVEMENTS)[number]['id'];
export type AchievementUnlocks = Partial<Record<AchievementId, number>>;

export function normalizeAchievements(value: unknown): AchievementUnlocks {
  const unlocks: AchievementUnlocks = {};
  if (!value || typeof value !== 'object') return unlocks;
  const saved = value as Record<string, unknown>;
  for (const { id } of ACHIEVEMENTS) {
    const earnedAt = saved[id];
    if (typeof earnedAt === 'number' && Number.isFinite(earnedAt) && earnedAt > 0 && earnedAt <= 8.64e15) unlocks[id] = earnedAt;
  }
  return unlocks;
}

export function achievementsForRaid(result: RaidResult, existing: AchievementUnlocks, debugMode: boolean): AchievementId[] {
  if (debugMode || result.mode !== 'raid' || result.training || result.outcome !== 'extract') return [];
  return ACHIEVEMENTS.filter(({ id, qualifies }) => !existing[id] && qualifies(result)).map(({ id }) => id);
}

// Category order is presentation only; save IDs are stable and independent of row order.
export const ACHIEVEMENT_GROUPS: readonly {
  name: string; enName: string; ids: readonly AchievementId[];
}[] = [
  { name: '入门', enName: 'Basics', ids: ['first-extract', 'quick-extract', 'single-item', 'low-health', 'empty-loadout', 'no-kills', 'red-loot', 'boss-extract'] },
  { name: '家园重逢', enName: 'Homecomings', ids: ['island-duet', 'harbor-home', 'forge-friend', 'park-pass', 'hatchery-trail', 'oasis-hop'] },
  { name: '战利品', enName: 'Collections', ids: ['full-seams', 'patchwork-palette', 'tidy-trove', 'million-haul', 'rainbow-run', 'matchbox'] },
  { name: '撤离技巧', enName: 'Extraction', ids: ['quiet-courier', 'charged-home', 'early-post', 'late-bell', 'threadbare', 'thin-thread'] },
  { name: '干员试炼', enName: 'Operators', ids: ['swiftwing-express', 'chestnut-stores', 'hopper-light', 'ironhead-steady', 'ripple-rare', 'peep-leads'] },
  { name: '地图信物', enName: 'Souvenirs', ids: ['feather-kept', 'ships-diary', 'warm-core', 'golden-nest', 'scarab-courier', 'button-crown'] },
  { name: '极限挑战', enName: 'Challenges', ids: ['outpost-pair', 'airbase-duo', 'palace-six', 'sunny-crown', 'bare-badge', 'silent-red'] },
];
