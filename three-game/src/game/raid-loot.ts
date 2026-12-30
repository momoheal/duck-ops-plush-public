import { AIRMAIL, LOOT_BY_RARITY, WEAPONS, weaponItem, type EnemyDef } from './data';
import { bossExclusiveDropChance, bossExclusiveWeaponForBoss } from './boss-weapons';
import { getRaidMap, type RaidMapId } from './map';
import { CAMPAIGN_MAPS } from './origin-progress';
import type { RaidDifficulty } from './raid-difficulty';

/** Economy follows the actual story order, not legacy repeat-extraction gates. */
export const RAID_ECONOMY = {
  rarityBase: [1, 1, 1, .82, .45, .10] as const,
  rarityGrowth: .025,
  extraItemsPerStage: .15,
  maxExtraItems: 2,
  bossRarityWeights: [0, 36, 39, 20, 4.8, .2] as const,
  bossRarityGrowth: .04,
  bossChapterBase: 180000,
  bossChapterLinear: 38000,
  bossChapterQuadratic: 8500,
  finaleCapacityPremium: 250000,
  bossSignatureBase: 18000,
  bossSignaturePerStage: 6000,
  bossSignatureMaxChance: .35,
  bossTrophyFloor: 35000,
} as const;

export function raidStage(id: RaidMapId) {
  return Math.max(1, CAMPAIGN_MAPS.indexOf(id) + 1);
}

export function stageLootWeights(weights: readonly number[], stage: number, strength: number = RAID_ECONOMY.rarityGrowth) {
  const step = Math.max(0, Math.min(CAMPAIGN_MAPS.length - 1, stage - 1));
  return weights.map((weight, rarity) => weight * (RAID_ECONOMY.rarityBase[rarity] ?? 1) * Math.exp(strength * step * rarity));
}

export function stageWeaponWeight(base: number, rarity: number, stage: number) {
  const step = Math.max(0, Math.min(CAMPAIGN_MAPS.length - 1, stage - 1));
  return base * (RAID_ECONOMY.rarityBase[rarity] ?? 1) * Math.exp(RAID_ECONOMY.rarityGrowth * step * rarity);
}

export function stageLootCount(base: number, stage: number, random = Math.random) {
  const extra = Math.max(0, Math.min(RAID_ECONOMY.maxExtraItems, (stage - 1) * RAID_ECONOMY.extraItemsPerStage));
  return base + Math.floor(extra) + Number(extra % 1 > 0 && random() < extra % 1);
}

export function bossChapterBudget(stage: number) {
  const step = Math.max(0, Math.min(CAMPAIGN_MAPS.length - 1, stage - 1));
  // The final gauntlet produces 36 boss drops within a 20-slot starting bag.
  // Its small extra budget compensates the measured truncation without adding slots or six jackpots.
  const finale=step===CAMPAIGN_MAPS.length-1 ? RAID_ECONOMY.finaleCapacityPremium : 0;
  return RAID_ECONOMY.bossChapterBase + step * RAID_ECONOMY.bossChapterLinear + step * step * RAID_ECONOMY.bossChapterQuadratic + finale;
}

const rarityValues=LOOT_BY_RARITY.map(pool=>pool.reduce((sum,item)=>sum+item.value,0)/pool.length);

export function bossLootPlan(def: EnemyDef, stage: number, difficulty: RaidDifficulty = 'normal') {
  const encounter=def.encounter;
  if (!encounter) return;
  // Boss loot is capped at six items; stage scales value, not count.
  const count=6;
  const weights=stageLootWeights(RAID_ECONOMY.bossRarityWeights,stage,RAID_ECONOMY.bossRarityGrowth);
  const ordinaryValue=weights.reduce((sum,weight,rarity)=>sum+weight*rarityValues[rarity],0) /
    weights.reduce((sum,weight)=>sum+weight,0);
  const exclusive = bossExclusiveWeaponForBoss(def.id);
  const trophies = exclusive && WEAPONS[exclusive.weaponId]
    ? [exclusive.weaponId]
    : (encounter.weaponDrops ?? def.weapons);
  const weapons=[...new Set(trophies)].filter(id=>!!WEAPONS[id]).map(weaponItem);
  const signatureValue=weapons.length ? weapons.reduce((sum,weapon)=>sum+weapon.value,0)/weapons.length : ordinaryValue;
  // Black Sail always drops his map and key: charge both fixed slots to the exact same budget.
  const fixedCount=def.id==='blackSail' ? 2 : 0;
  const fixedValue=def.id==='blackSail' ? AIRMAIL.chart.value+AIRMAIL.key.value : 0;
  const regularCount=count-1-fixedCount;
  const chapter=CAMPAIGN_MAPS[Math.max(0,Math.min(CAMPAIGN_MAPS.length-1,stage-1))];
  const map=getRaidMap(chapter);
  const chapterBosses=map.bosses?.length || 1;
  // A double-boss chapter splits its total reward; the six-boss finale no longer hands out six complete chapter budgets.
  const stageTarget=bossChapterBudget(stage)/chapterBosses;
  const room=Math.max(0,stageTarget-fixedValue-regularCount*ordinaryValue-RAID_ECONOMY.bossTrophyFloor);
  const signatureBudget=Math.min(room,RAID_ECONOMY.bossSignatureBase+stage*RAID_ECONOMY.bossSignaturePerStage);
  const increment=signatureValue-ordinaryValue;
  const weaponChance = exclusive
    ? bossExclusiveDropChance(def.id, difficulty)
    : !weapons.length ? 0 : encounter.guaranteedWeapon ? 1 : increment<=0 ? RAID_ECONOMY.bossSignatureMaxChance :
      Math.min(RAID_ECONOMY.bossSignatureMaxChance,signatureBudget/increment);
  const ordinaryRewards=fixedValue+regularCount*ordinaryValue+weaponChance*increment;
  const trophy={...encounter.trophy,value:Math.round(Math.max(RAID_ECONOMY.bossTrophyFloor,stageTarget-ordinaryRewards))};
  return {count,weights,weapons,weaponChance,trophy,expectedValue:trophy.value+ordinaryRewards};
}
