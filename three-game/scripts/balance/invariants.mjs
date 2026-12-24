// Small controlled, renderer-free runtime smoke and storage boundary checks.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const {outputFiles}=await build({stdin:{resolveDir:root,contents:`
export {Game} from './src/game/game';
export {ARMORS,CHARACTERS,ENEMIES} from './src/game/data';
export {CAMPAIGN_MAPS} from './src/game/origin-progress';
export {getRaidMap} from './src/game/map';
export {raidDifficulty,difficultyLoot,difficultyEnemy} from './src/game/raid-difficulty';
export {claimCheckin} from './src/game/daily-checkin';
export {loadSave,writeSave,defaultSave} from './src/game/storage';
export {awardExtractionXp,characterProgress,staleDeployment,xpDeployment} from './src/game/character-xp';
export {availableGear,readWarehouse,WAREHOUSE_KIT} from './src/game/warehouse';
`},bundle:true,platform:'node',write:false,format:'esm',logLevel:'silent'});
const {Game,ARMORS,CHARACTERS,ENEMIES,CAMPAIGN_MAPS,getRaidMap,raidDifficulty,difficultyLoot,difficultyEnemy,claimCheckin,loadSave,writeSave,defaultSave,awardExtractionXp,characterProgress,staleDeployment,xpDeployment,availableGear,readWarehouse,WAREHOUSE_KIT}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
let count=0;const check=(condition,msg)=>{assert.ok(condition,msg);count++};
assert.deepEqual(CAMPAIGN_MAPS,['bedroom','spool','island','skerries','harbor','foundry','playland','hatchery','desert','outpost','airbase','mausoleum']);count++;
for(const id of CAMPAIGN_MAPS)check(getRaidMap(id).id===id,'map definition missing '+id);
check(raidDifficulty(true,'hero')==='normal','tutorial ignores hero');
check(raidDifficulty(false,'hero')==='hero'&&raidDifficulty(false)==='normal','normal/hero opt in');
const weights=[1,0,4,0,2,0], hero=difficultyLoot(weights,'hero');
check(weights.every((v,i)=>v!==0||hero[i]===0),'difficulty rarity gate');
for(const [id,def] of Object.entries(ENEMIES)){
 const old=JSON.stringify(def), adjusted=difficultyEnemy(def,'hero');check(adjusted.hp>0&&adjusted.armor>=0&&adjusted.speed>=0,'nonnegative actor stats '+id);check(JSON.stringify(def)===old,'template mutation '+id);
}
const portrait={originClears:['bedroom','spool','island'],linearClears:['bedroom','spool','island'],originWake:true,originPending:false,stash:87654,raids:11,extracts:7,characterId:'duck',unlockedCharacters:['duck','pilot'],squadIds:['pilot'],characterXp:{duck:119999,pilot:7600000},lastXpRaid:10,warehouse:{items:[{id:'armor7',tuned:false,count:1}],supplies:{bandages:1,medkits:0,throwables:{}},selected:{armor:{id:'armor7',tuned:false}}}};
let raw=JSON.stringify(portrait);globalThis.localStorage={getItem:()=>raw,setItem:(_,v)=>{raw=v}};
const old=loadSave();check(old.stash===portrait.stash&&old.raids===portrait.raids,'legacy cash + raids retained');check(old.linearClears.join()===portrait.linearClears.join(),'legacy campaign receipts retained');check(characterProgress(old,'duck').totalXp===119999&&characterProgress(old,'pilot').totalXp===7600000,'old XP retained exactly');check(old.checkin.dates.length===0,'old checkin migration empty');check(availableGear(old.warehouse).armor?.id==='armor7','red armor persists');
check(ARMORS.find(a=>a.id==='armor7').rarity===5&&ARMORS.find(a=>a.id==='armor7').armor===180,'red armor protection + rarity');
let s=defaultSave();const dates=['2026-01-01','2026-01-02','2026-01-03','2026-01-05','2026-01-08','2026-01-10','2026-01-12'];for(const day of dates){s=claimCheckin(s,day);check(!!s,'seven day claim');writeSave(s);s=loadSave();check(!claimCheckin(s,day),'repeat after reload refused');}
check(!claimCheckin(s,'2026-01-13'),'complete series refuses extra reward');check(s.warehouse.items.filter(x=>x.id==='armor7').reduce((n,x)=>n+x.count,0)===1,'single red item');
const fresh=defaultSave();fresh.originWake=true;const d=xpDeployment(fresh);const committed={...fresh,raids:d.raid};
const receipt={deployment:d,mode:'raid',training:false,mapId:'bedroom',characterId:'duck',outcome:'extract',score:10000};
check(!staleDeployment(committed,receipt),'valid deployment is current');check(staleDeployment({...committed,raids:d.raid+1},receipt),'stale receipt refused');
const xp=awardExtractionXp(committed,receipt);check(xp.receipt?.gained===10000,'early XP still 1:1');check(!awardExtractionXp({...committed,characterXp:xp.characterXp,lastXpRaid:xp.lastXpRaid},receipt).receipt,'XP only once');
let seed=271828;const oldRand=Math.random;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const rows=[];
try{
  for(const [map,difficulty,training] of [['bedroom','normal',false],['bedroom','hero',false],['bedroom','hero',true]]){
   const game=new Game({play(){},beep(){}},{held:new Set(),consume:()=>false,touchMode:false});
   game.startRaid('assault',training,map,'duck',undefined,undefined,[],['duck'],undefined,{difficulty,bedroomIntro:'en'});
   check(game.training===training,'actual training state');check(game.difficulty===(training?'normal':difficulty),'actual selected rule');
   if(training) check(game.mapId==='island','training stays in own map');else check(game.mapId===map,'normal/hero actual map');
   if(!training&&game.raidStarter)game.releaseRaidStarter(game.raidStarter);
   const bosses=game.enemies.filter(e=>e.def.boss).map(e=>({id:e.type,hp:e.hp,armor:e.armor}));
   if(!training)check(bosses.some(e=>e.id==='cookieCat'),'actual cat spawns after starter gate');
   rows.push({map:game.mapId,training,difficulty:game.difficulty,bosses,playerHp:game.player.maxHp});
  }
}finally{Math.random=oldRand;}
console.log(JSON.stringify({pass:true,checks:count,seed:271828,legacy:{cash:old.stash,raids:old.raids,clears:old.linearClears,xp:old.characterXp},checkinArmor:s.warehouse.items.filter(x=>x.id==='armor7'),actualStarts:rows,scope:'Real Game constructor and startRaid; staged saves in memory; no renderer, user profile, movement or campaign clear.'},null,2));
