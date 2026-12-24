import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { Game } from '../../src/game/game';
import { ARMORS, CHARACTERS, CONTAINER_DEFS, ENEMIES, LOADOUTS, LOOT, TALENTS, THROWABLE_IDS, UPGRADE_KEYS, UPGRADE_MAX, RAID_TIME, STARTING_STASH, getCharacter, upgradePrice } from '../../src/game/data';
import { CAMPAIGN_MAPS } from '../../src/game/origin-progress';
import { defaultSave, type SaveData } from '../../src/game/storage';
import { awardExtractionXp, progressFromXp, xpDeployment } from '../../src/game/character-xp';
import { claimCheckin, CHECKIN_REWARDS } from '../../src/game/daily-checkin';
import { purchaseTalent } from '../../src/game/talent-purchases';
import { CONSUMABLE_LIMITS, normalizeConsumables, starterSupplies, clampCarryToStock, moveSupplies, stockOf, supplyDef, supplySellPrice, gearSellPrice } from '../../src/game/warehouse';
import { raidStage, bossLootPlan } from '../../src/game/raid-loot';
import { difficultyEnemy, difficultyLoot } from '../../src/game/raid-difficulty';
import { bossTrophyValue, firstRaidWave, nextRaidWave } from '../../src/game/raid-balance';
import { getRaidMap } from '../../src/game/map';
import type { RaidResult } from '../../src/game/game';

// A fresh, independent seed for each scenario prevents changed branches from
// perturbing other scenarios. No renderer, input loop or external libraries.
export const SEEDS = [101, 4049, 20261224, 0x850d2e19];
function seed(tag: string, base: number) { let x = base >>> 0; for (const c of tag) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; return x || 1; }
function seeded(x: number) { return () => { x = (x + 0x6D2B79F5) | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function withSeed<T>(key: string, base: number, fn: () => T): T { const old = Math.random; try { Math.random = seeded(seed(key, base)); return fn(); } finally { Math.random = old; } }
function stable(value: any): any { if (typeof value === 'number' && !Number.isFinite(value)) return String(value); if (Array.isArray(value)) return value.map(stable); if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(k=>typeof value[k] !== 'function').map(k=>[k,stable(value[k])])); return value; }
const digest = (value: any) => createHash('sha256').update(JSON.stringify(stable(value))).digest('hex');
let assertions = 0;
function check(condition: unknown, msg: string) { assert.ok(condition, msg); assertions++; }
const quantile = (v:number[],p:number) => [...v].sort((a,b)=>a-b)[Math.floor((v.length-1)*p)];
function distribution(v: number[]) { return { n:v.length, mean:Math.round(v.reduce((s,x)=>s+x,0)/v.length*100)/100, p10:quantile(v,.1), p50:quantile(v,.5), p90:quantile(v,.9), max: Math.max(...v) }; }
function simulated() {
  const result: any[] = [];
  const character = getCharacter('duck');
  for (const mapId of CAMPAIGN_MAPS) for (const difficulty of ['normal','hero'] as const) {
    const row: any = {mapId, difficulty, stage: raidStage(mapId), containers:{}, bosses:{}};
    const g: any = Object.create(Game.prototype);
    Object.assign(g,{mapId,difficulty,player:{character},raidBossTrophies:new Set()});
    for (const kind of Object.keys(CONTAINER_DEFS)) {
      const cash:number[] = [], counts:number[] = [], rarities=[0,0,0,0,0,0];
      for (const base of SEEDS) withSeed(`${mapId}/${difficulty}/${kind}`,base,()=>{
        for(let i=0;i<24;i++) {
          const defs=g.rollItems(kind,character).map((l:any)=>l.def);
          check(defs.every((d:any)=>d && d.id && Number.isFinite(d.value) && d.value>=0 && d.rarity>=0 && d.rarity<=5),`invalid ${mapId}/${kind}`);
          cash.push(defs.reduce((s:number,d:any)=>s+d.value,0)); counts.push(defs.length);
          defs.forEach((d:any)=>rarities[d.rarity]++);
        }
      });
      row.containers[kind]={value:distribution(cash), count:distribution(counts),rarityCounts:rarities};
    }
    for(const type of getRaidMap(mapId).bosses ?? [getRaidMap(mapId).boss]) {
      const def = ENEMIES[type]; const plan=bossLootPlan(def,row.stage);
      if(!plan) continue;
      check(plan.trophy.value>=0 && Number.isFinite(plan.expectedValue),`invalid trophy ${type}/${mapId}`);
      const values:number[]=[], cashValues:number[]=[], counts:number[]=[];
      for (const base of SEEDS) withSeed(`${mapId}/${difficulty}/${type}`,base,()=>{
        for(let i=0;i<24;i++) {
          g.raidBossTrophies.clear();
          const defs=g.rollBody({type,def}).map((l:any)=>l.def);
          check(defs.every((d:any)=>d.id && Number.isFinite(d.value) && d.value>=0),`invalid boss loot ${mapId}/${type}`);
          check(defs.length===plan.count,`boss slot count ${mapId}/${type}`);
          check(g.raidBossTrophies.size===1,`trophy count ${mapId}/${type}`);
          values.push(defs.reduce((s:number,d:any)=>s+d.value,0));
          cashValues.push(defs.filter((d:any)=>d.kind!=='armor'&&d.kind!=='weapon').reduce((s:number,d:any)=>s+(g.raidBossTrophies.has(d)?bossTrophyValue(d.value,difficulty):d.value),0));
          counts.push(defs.length);
        }
      });
      row.bosses[type]={expectedValue: plan.expectedValue, value:distribution(values), extractCash:distribution(cashValues), slots:distribution(counts)};
    }
    const first=firstRaidWave(mapId,difficulty), next:number[]=[];
    if(Number.isFinite(first)) for (const base of SEEDS) withSeed(`${mapId}/${difficulty}/waves`,base,()=>{let at=first, n=0;while(at<RAID_TIME){check(n<100,`wave loop ${mapId}`);n++;at+=nextRaidWave(mapId,difficulty,at,RAID_TIME,Math.random());}next.push(n);});
    row.wave={first:Number.isFinite(first)?first:null, count:next}; result.push(row);
  }
  return result;
}
function pureChecks() {
  const progression=[]; for(const points of [0,1,10000,39999,40000,120000,250000,500000,1000000,2500000,5000000,10000000,Number.MAX_SAFE_INTEGER]) progression.push(progressFromXp(points));
  check(progression[0].level===1,'initial level');
  for(let i=1;i<progression.length;i++) check(progression[i].level>=progression[i-1].level,'monotone level');
  for(let i=0;i<progression.length;i++) check(progression[i].level<=progression[i].maxLevel && progression[i].currentXp>=0,'XP level bounds');
  // Actual settlement and duplicate rejection using a disposable controlled receipt.
  const s=defaultSave(); s.originPending=false; s.originWake=true; s.debugMode=false;
  const deployment=xpDeployment(s); s.raids=deployment.raid;
  const fixture={deployment, mode:'raid', training:false,mapId:'bedroom',characterId:s.characterId,outcome:'extract',score:10000} as RaidResult;
  const first=awardExtractionXp(s,fixture);
  check(first.receipt?.gained===10000,'extraction score receipt');
  const settled={...s,characterXp:first.characterXp,lastXpRaid:first.lastXpRaid};
  check(!awardExtractionXp(settled,fixture).receipt,'duplicate XP receipt');
  check(!awardExtractionXp(s,{...fixture,outcome:'dead'}).receipt,'defeat no XP receipt');
  const initial=defaultSave(), claimDates=['2026-01-01','2026-01-03','2026-01-06','2026-01-08','2026-01-11','2026-01-15','2026-01-25'];
  let current=initial; const rewards=[];
  for(const day of claimDates){const next=claimCheckin(current,day);check(!!next,`check-in ${day}`);current=next!;check(!claimCheckin(current,day),'check-in same day duplicate'); rewards.push({day,stash:current.stash,stock:current.warehouse.supplies,items:current.warehouse.items});}
  check(!claimCheckin(current,'2026-01-26'),'check-in complete duplicate');
  check(current.warehouse.items.filter(g=>g.id==='armor7').reduce((s,g)=>s+g.count,0)===1,'one exclusive red armor reward');
  check(ARMORS.find(a=>a.id==='armor7')?.rarity===5 && ARMORS.find(a=>a.id==='armor7')?.armor===180,'exclusive red armor unchanged');
  const supplied=starterSupplies(), want=normalizeConsumables({bandages:999,medkits:999,throwables:Object.fromEntries(THROWABLE_IDS.map(x=>[x,999]))}), carry=clampCarryToStock(want,supplied), reserved=moveSupplies(supplied,carry,-1), returned=moveSupplies(reserved,carry,1);
  check(digest(supplied)===digest(returned),'supply reserve return identity');
  for(const key of ['bandages','medkits',...THROWABLE_IDS] as const){check(stockOf(carry,key)<=stockOf(supplied,key),`stock cap ${key}`);check(supplySellPrice(key)<=supplyDef(key).value,`supply resell ${key}`);}
  for(const armor of ARMORS) check(gearSellPrice({id:armor.id,tuned:false})<=armor.value,`armor resale ${armor.id}`);
  const talent: any={};
  for(const char of CHARACTERS){let save={...defaultSave(),unlockedCharacters:CHARACTERS.map(c=>c.id),stash:1e9};let totalCost=0;for(const node of TALENTS[char.id]){const next=purchaseTalent(save,{type:'talent',character:char.id,id:node.id});if(!next) continue;totalCost+=save.stash-next.stash;save=next;check(!purchaseTalent(save,{type:'talent',character:char.id,id:node.id}),'duplicate talent '+node.id);}talent[char.id]={purchased:save.talents[char.id]?.length??0,totalCost};}
  const upgrades = Object.fromEntries(UPGRADE_KEYS.map(key=>[key,Array.from({length:UPGRADE_MAX},(_,level)=>upgradePrice(key,level))]));
  for(const values of Object.values(upgrades)) for (const value of values) check(Number.isFinite(value)&&value>=0,'upgrade price');
  return {progression,receipt:first.receipt,checkIn:rewards,talent,upgrades,supplyRoundtrip:{supplied,carry,reserved,returned}};
}
export function run() {
  assertions=0;
  const sourceConfig = {startingStash:STARTING_STASH,raidTime:RAID_TIME,armor:ARMORS.map(({id,rarity,armor,value})=>({id,rarity,armor,value})),characters:CHARACTERS,loot:LOOT.map(({id,kind,rarity,value})=>({id,kind,rarity,value})),containers:CONTAINER_DEFS,loadouts:LOADOUTS,talent:TALENTS,checkIn:CHECKIN_REWARDS,maps:CAMPAIGN_MAPS.map(id=>({id,boss:getRaidMap(id).boss,bosses:getRaidMap(id).bosses,stage:raidStage(id)})),enemy:Object.fromEntries(Object.entries(ENEMIES).map(([id,d])=>[id,{hp:d.hp,armor:d.armor,boss:d.boss,normal:difficultyEnemy(d,'normal').speed,hero:difficultyEnemy(d,'hero').speed}])),heroWeights:difficultyLoot([1,1,1,1,1,1],'hero'),carryLimits:CONSUMABLE_LIMITS};
  const realRules=pureChecks(); const scenarios=simulated();
  return {pass:true,schema:1,sourceConfig,configSha:digest(sourceConfig),seeds:SEEDS,samplesPerCase:SEEDS.length*24,assertions,ruleCoverage:{native:['Game.prototype.rollItems','Game.prototype.rollBody','raidStage','bossLootPlan','firstRaidWave','nextRaidWave','difficultyLoot','difficultyEnemy','awardExtractionXp','progressFromXp','xpDeployment','defaultSave','purchaseTalent','claimCheckin','warehouse normalization/reserve/return/resale'],fixture:'Direct prototype calls with only map, difficulty, character and trophy set; no world update, renderer, enemy combat, map movement or actual extraction policy. Cash estimate uses the runtime trophy premium and item types, not full settlement.'},realRules,scenarios};
}
