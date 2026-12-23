import { LOOT_BY_RARITY, WEAPONS, weaponItem, type EnemyDef } from './data';
import { RAID_MAPS, type RaidMapId } from './map';

export function raidStage(id: RaidMapId) {
  if(id==='skerries')return 2;
  if(id==='spool')return 1;
  if(id==='bedroom')return 3;
  return Math.max(1, RAID_MAPS.findIndex(map => map.id === id) + 1);
}

export function stageLootWeights(weights: readonly number[], stage: number, strength = .09) {
  return weights.map((weight, rarity) => weight * Math.exp(strength * (stage - 1) * rarity));
}

export function stageLootCount(base: number, stage: number, random = Math.random) {
  const extra = (stage - 1) * .25;
  return base + Math.floor(extra) + Number(extra % 1 > 0 && random() < extra % 1);
}

const rarityValues=LOOT_BY_RARITY.map(pool=>pool.reduce((sum,item)=>sum+item.value,0)/pool.length);

export function bossLootPlan(def: EnemyDef, stage: number) {
  const encounter=def.encounter;
  if (!encounter) return;
  // Boss loot is capped at six items; stage scales value, not count.
  const count=6;
  const weights=stageLootWeights([0,32,37,24,6.5,.5],stage,.12);
  const ordinaryValue=weights.reduce((sum,weight,rarity)=>sum+weight*rarityValues[rarity],0) /
    weights.reduce((sum,weight)=>sum+weight,0);
  const trophies=encounter.weaponDrops ?? def.weapons;
  const weapons=[...new Set(trophies)].filter(id=>!!WEAPONS[id]).map(weaponItem);
  const signatureValue=weapons.length ? weapons.reduce((sum,weapon)=>sum+weapon.value,0)/weapons.length : ordinaryValue;
  const rewardBudget=25000+stage*16000;
  // Signatures replace a regular slot, never the trophy. Charge guaranteed
  // signatures to the same stage budget before calculating the crest value.
  const weaponChance=!weapons.length ? 0 : encounter.guaranteedWeapon ? 1 : signatureValue<=ordinaryValue ? 0 :
    Math.min(1,rewardBudget/(signatureValue-ordinaryValue));
  const ordinaryRewards=(count-1)*ordinaryValue + weaponChance*(signatureValue-ordinaryValue);
  const stageTarget=325000+(stage-1)*300000;
  const trophy={...encounter.trophy,value:Math.round(stageTarget-ordinaryRewards)};
  return {count,weights,weapons,weaponChance,trophy,expectedValue:trophy.value+ordinaryRewards};
}
