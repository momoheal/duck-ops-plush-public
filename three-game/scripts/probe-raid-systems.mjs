import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const { outputFiles } = await build({
  stdin: { resolveDir: root, sourcefile: 'raid-systems-probe.ts', contents: `
import assert from 'node:assert/strict';
import { Game } from './src/game/game';
import { ARMORS, CHARACTERS, ENEMIES, ITEM_BANDAGE, ITEM_GRENADE, LOOT, NO_UPGRADES,
  TALENTS, UPGRADE_KEYS, UPGRADE_MAX, WEAPON_MASTERY_RANKS, WEAPONS, upgradePrice, weaponItem } from './src/game/data';
import { defaultSave, loadSave } from './src/game/storage';
import { purchaseTalent } from './src/game/talent-purchases';
import { bossLootPlan, raidStage } from './src/game/raid-loot';
import { getRaidMap, F_SIGHT } from './src/game/map';
import { CAMPAIGN_MAPS } from './src/game/origin-progress';
import { armorModsOf, changeStock, gearMods, gearDef, modSlots, modWeapon, tunesForWeapon, tuningPrice, WAREHOUSE_KIT } from './src/game/warehouse';
import { weaponIconDataUrl } from './src/game/gear-icons';
import { traceSightShadows } from './src/game/fog3d';

let seed=7159;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let save={...defaultSave(),stash:50_000_000,unlockedCharacters:CHARACTERS.map(c=>c.id)};
const problems=[];
const results={};
function check(name,run) {
  try { results[name]=run(); } catch(error) { problems.push(name+': '+error.message); }
}
check('talentPurchases',()=>{
  let personal=0, signature=0, shared=0;
  assert.equal(purchaseTalent({...save,unlockedCharacters:['duck']},{type:'talent',character:'rabbit',id:'rabbit_hop'}),undefined);
  for (const {id} of CHARACTERS) {
    const starter=TALENTS[id].find(n=>n.requires) ?? TALENTS[id].find(n=>n.tier===1);
    assert.equal(purchaseTalent(save,{type:'talent',character:id,id:starter.id}),undefined);
    for(const node of TALENTS[id]) {
      const prev=save;
      const action={type:'talent',character:id,id:node.id};
      save=purchaseTalent(save,action);
      assert.equal(prev.stash-save.stash,node.cost);
      assert.equal(purchaseTalent(save,action),undefined);
      personal++; signature+=Number(!!node.requires);
    }
    for (const route of [0,1,2]) {
      const prices=TALENTS[id].filter(n=>n.branch===route).map(n=>n.cost);
      assert.ok(prices.every((price,i)=>!i||price>prices[i-1]));
    }
  }
  for (const key of UPGRADE_KEYS) {
    for(let level=0;level<UPGRADE_MAX;level++) {
      const prev=save;
      save=purchaseTalent(save,{type:'upgrade',key});
      assert.equal(prev.stash-save.stash,upgradePrice(key,level));
      shared++;
    }
    assert.equal(purchaseTalent(save,{type:'upgrade',key}),undefined);
  }
  let saved=JSON.stringify(save);
  globalThis.localStorage={getItem:()=>saved};
  assert.deepEqual(loadSave().talents,save.talents);
  saved=JSON.stringify({stash:29999,upgrades:{capacity:3,rollCd:2,speed:1},talents:{duck:['duck_field','duck_bags']}});
  assert.deepEqual(loadSave().upgrades,{...NO_UPGRADES,capacity:3,rollCd:2,speed:1});
  assert.deepEqual(loadSave().talents.duck,['duck_field','duck_bags']);
  assert.deepEqual(loadSave().weaponMasteries,{});
  return {personal,signature,shared,legacySave:true};
});
const input={touchMode:false,held:new Set(),consume:()=>false};
const sfx={play(){},beep(){}};
const raid=(id='duck',kit='assault',upgrades=NO_UPGRADES,gear)=> {
  const g=new Game(sfx,input);
  g.startRaid(kit,false,'island',id,gear,upgrades,save.talents[id],save.unlockedCharacters);
  g.enemies=[];
  // Controlled combat arena. Navigation itself is covered by the map probes.
  g.grid.los=()=>true;
  return g;
};
const nearby=(g,x=45,y=0,kind='bandit')=>{
  const p=g.player;
  const e=g.spawnEnemy(kind,p.x+x,p.y+y);
  Object.assign(e,{x:p.x+x,y:p.y+y});
  return e;
};
const hit=(g,e,bullet,damage=2)=>g.damageEnemy(e,damage,1,0,false,e.x,e.y,false,0,'weapon',bullet);
const pack=def=>({def,at:0,taken:true,revealed:true});
const ready=(g,id)=>{const w=g.makeWeapon(id);g.player.weapons[0]=w;g.player.cur=0;return w;};
const fire=(g,w)=>{g.playerFire(w);return g.bullets.at(-1);};

check('weaponMastery',()=>{
  const action={type:'weaponMastery',id:'rifle'};
  let trainingSave={...defaultSave(),stash:1_000_000};
  for (let rank=1;rank<WEAPON_MASTERY_RANKS.length;rank++) {
    const next=purchaseTalent(trainingSave,action);
    assert.equal(next.weaponMasteries.rifle,rank);
    assert.equal(trainingSave.stash-next.stash,WEAPON_MASTERY_RANKS[rank].price);
    trainingSave=next;
  }
  assert.equal(purchaseTalent(trainingSave,action),undefined);
  assert.equal(purchaseTalent(trainingSave,{type:'weaponMastery',id:'__proto__'}),undefined);
  assert.equal(purchaseTalent({...trainingSave,stash:0},{type:'weaponMastery',id:'smg'}),undefined);
  globalThis.localStorage={getItem:()=>JSON.stringify({...trainingSave,weaponMasteries:{...trainingSave.weaponMasteries,smg:9}})};
  assert.deepEqual(loadSave().weaponMasteries,{rifle:3});

  const takeShot=(masteries,id,training=false)=>{
    const g=new Game(sfx,input);
    g.startRaid('assault',training,'island','rabbit',undefined,NO_UPGRADES,[],[],undefined,{masteries});
    const w=ready(g,id);
    g.player.aim=0;
    g.player.vx=g.player.vy=g.player.bloom=0;
    const random=Math.random;
    Math.random=()=>.75;
    let bullet;
    try { bullet=fire(g,w); } finally { Math.random=random; }
    g.startReload(w);
    return { b:bullet, angle:Math.atan2(bullet.vy,bullet.vx), reload:w.reloadT };
  };
  const base=takeShot({},'rifle'), ranked=takeShot(trainingSave.weaponMasteries,'rifle');
  assert.ok(Math.abs(ranked.reload/base.reload-.88)<1e-8);
  assert.ok(Math.abs(ranked.angle/base.angle-.92)<1e-8);
  assert.equal(ranked.b.dmg,base.b.dmg);
  assert.deepEqual(takeShot(trainingSave.weaponMasteries,'pistol').reload,takeShot({},'pistol').reload);
  assert.equal(takeShot(trainingSave.weaponMasteries,'rifle',true).reload,takeShot({},'rifle',true).reload);
  return {rank:3,reloadScale:.88,spreadScale:.92};
});
check('tuningDamageBounds',()=>{
  const icons=new Set();
  let combinations=0;
  for (const base of Object.values(WEAPONS)) {
    const icon=weaponIconDataUrl(base.id);
    assert.ok(icon.startsWith('data:image/svg+xml,'),base.id);
    icons.add(icon);
    const available=tunesForWeapon(base.id);
    for (let mask=0;mask<2**available.length;mask++) {
      const list=available.filter((_,i)=>mask&(1<<i));
      if (list.length>modSlots(base.id)) continue;
      const tuned=modWeapon(base,list);
      assert.ok(tuned.dmg <= base.dmg*1.12+1e-8,base.id+' direct: '+list);
      if (base.blast) assert.ok(tuned.blast.dmg <= base.blast.dmg*1.18+1e-8,base.id+' blast: '+list);
      combinations++;
    }
  }
  assert.equal(icons.size,Object.keys(WEAPONS).length);
  const match=modWeapon(WEAPONS.sniper,['damage','match']);
  assert.equal(match.dmg,WEAPONS.sniper.dmg*1.12);
  assert.equal(match.spread,WEAPONS.sniper.spread*.8);
  assert.equal(gearMods({id:'w_sniper',tuned:true,mods:['damage','match']}).length,2);
  const launcher=modWeapon(WEAPONS.rpg,['damage','blast','heavy']);
  assert.equal(launcher.blast.dmg,WEAPONS.rpg.blast.dmg*1.18);
  assert.equal(launcher.antiArmor,.3);
  return {guns:icons.size,combinations};
});

check('duckPerks',()=>{
  const g=raid();
  g.perksOnRoll();g.perksOnRoll();
  assert.equal(g.smokes.length,1);
  assert.equal(g.smokes[0].dur,2);
  const w=ready(g,'smg'); w.ammo=1;
  // Full-health attempts never consume medicine or activate the healing perk.
  g.player.bandages=1;g.player.hp=g.player.maxHp;
  g.player.healType='bandage';g.finishHeal();
  assert.equal(w.ammo,1);assert.equal(g.player.bandages,1);
  g.player.hp-=20;g.player.healType='bandage';g.finishHeal();
  assert.equal(w.ammo,w.def.mag);assert.equal(g.player.bandages,0);assert.equal(g.player.hp,g.player.maxHp);
  return ['duck_decoy','duck_field_reload'];
});
check('tankPerks',()=>{
  const g=raid('tank');
  const target=nearby(g);
  g.damagePlayer(2,target.x,target.y);
  assert.ok(target.stunT>=.65);
  const shove=nearby(g,55,15);
  g.perksOnRoll();
  assert.ok(shove.kvx>0 && shove.stunT>.2);
  return ['tank_counter','tank_shove'];
});
check('scoutPerks',()=>{
  const g=raid('scout');
  const w=ready(g,'pistol'), target=nearby(g);
  hit(g,target,fire(g,w));
  assert.ok(target.stunT>.4);
  g.player.weapons[1]=g.makeWeapon('m1911');g.player.weapons[1].cd=.7;
  g.swapWeapon(1);assert.ok(g.player.weapons[1].cd<=0);
  return ['scout_first_round','scout_quickdraw'];
});
check('hamsterPerks',()=>{
  const g=raid('hamster');
  const box={type:'crate',x:g.player.x,y:g.player.y,body:false,items:[pack(LOOT[0])],revealed:0,open:0};
  g.openSearch(box); assert.equal(box.items.length,2);assert.equal(box.revealed,1);
  g.openSearch(box); assert.equal(box.items.length,2);
  return ['hamster_hidden','hamster_sort'];
});
check('rabbitPerks',()=>{
  const g=raid('rabbit'), p=g.player;
  g.perksOnRoll();p.rollT=.2;p.rollCd=.35;
  g.damagePlayer(10,p.x+30,p.y);
  assert.equal(p.rollCd,0);
  const w=ready(g,'s12k'), target=nearby(g);
  hit(g,target,fire(g,w));
  assert.ok(target.stunT>.4);
  assert.equal(fire(g,w).talentHit,undefined);
  return ['rabbit_reset','rabbit_buckshot'];
});
check('gullPerks',()=>{
  const g=raid('gull'), w=ready(g,'sniper');
  const target=nearby(g,370), adjacent=nearby(g,380,25);
  const bullet=fire(g,w);hit(g,target,bullet);
  assert.ok(adjacent.suppressT>1.5);assert.ok(w.cd>0);
  hit(g,target,bullet,1000);
  assert.equal(w.cd,0);
  return ['gull_cover','gull_rechamber'];
});
check('chickPerks',()=>{
  const g=raid('chick'), w=ready(g,'lmg');
  for(let i=0;i<5;i++) assert.equal(fire(g,w).talentHit,undefined);
  const sixth=fire(g,w);
  assert.equal(sixth.talentHit,'cover');
  const target=nearby(g), adjacent=nearby(g,70,20);
  hit(g,target,sixth);assert.ok(adjacent.suppressT>1.5);
  w.ammo=3;
  hit(g,target,sixth,1000);
  assert.equal(w.ammo,w.def.mag);
  return ['chick_pin','chick_reserve'];
});
check('sharedEffects',()=>{
  const g=raid('duck','assault',{...NO_UPGRADES,breakRush:1,insurance:2,fieldAid:1});
  const w=g.player.weapons[0],target=nearby(g);
  target.armor=10; target.armorMax=10;
  hit(g,target,fire(g,w),90);
  fire(g,w);assert.ok(w.cd<1/w.def.rate);
  g.t+=3.1; fire(g,w);assert.equal(w.cd,1/w.def.rate);
  g.player.hp=4;g.player.armor=0;
  g.damagePlayer(30,target.x,target.y);assert.equal(g.player.hp,20);assert.equal(g.player.armorInvuln,0);
  g.player.backpack.push(pack(ITEM_GRENADE));
  g.damagePlayer(30,target.x,target.y);assert.equal(g.outcome,'dead');assert.equal(g.buildResult().insuranceValue,640);
  return {breakRush:true,fieldAidHp:20,insurance:640};
});
check('pricing',()=>{
  const mods=['match','damage','mag','belt','drum','rapid','trigger','bolt','overload'];
  // Existing accepted tuning price table and 10k floor, as independent anchors.
  const expected=[4200,5400,3600,5400,7500,3300,4500,6000,6900];
  const prices=Object.fromEntries(mods.map((mod,index)=>{
    const item=weaponItem('pistol');
    const actual=tuningPrice(item,mod);
    assert.equal(actual,expected[index]);
    return [mod,[expected[index],actual]];
  }));
  for (const descending of [mods.slice(0,2),mods.slice(2,5),mods.slice(5)])
    assert.ok(descending.every((mod,i)=>!i||prices[mod][1]>prices[descending[i-1]][1]));
  return {pistol:prices,firstShared:upgradePrice('capacity',0),firstPersonal:TALENTS.duck[0].cost};
});
check('lootCurve',()=>{
  const g=raid();
  // Independent exact chapter total anchors, not a duplicate call to the curve under test.
  const expected=[180000,226500,290000,370500,468000,582500,714000,862500,1028000,1210500,1410000,1876500];
  const order=['bedroom','spool','island','skerries','harbor','foundry','playland','hatchery','desert','outpost','airbase','mausoleum'];
  assert.deepEqual(CAMPAIGN_MAPS,order);
  const rows=CAMPAIGN_MAPS.map((id,index)=>{
    const map=getRaidMap(id),stage=raidStage(id), bosses=map.bosses??[map.boss];
    assert.equal(stage,index+1,id);
    g.mapId=id;g.difficulty='normal';
    const entries=bosses.map(type=>{
      const boss=ENEMIES[type],plan=bossLootPlan(boss,stage);
      assert.equal(plan.count,6);assert.ok(plan.trophy.value>=35000);
      const samples=1200;let value=0,rare=0;
      for(let i=0;i<samples;i++){
        const drops=g.rollBody({type,def:boss});
        assert.equal(drops.length,6,id+'/'+type);
        assert.equal(drops.filter(item=>item.def.id===plan.trophy.id).length,1);
        assert.ok(drops.every(item=>Number.isFinite(item.def.value)&&item.def.value>=0));
        value+=drops.reduce((total,item)=>total+item.def.value,0);
        rare+=drops.filter(item=>item.def.rarity>=4).length;
      }
      return {type,count:6,expectedValue:plan.expectedValue,sampleValue:value/samples,highRarityMean:+(rare/samples).toFixed(2)};
    });
    const actual=entries.reduce((total,row)=>total+row.expectedValue,0), sampled=entries.reduce((total,row)=>total+row.sampleValue,0);
    // Each rounded crest permits <= half coin rounding error; check complete chapter totals.
    assert.ok(Math.abs(actual-expected[index])<=bosses.length*.5+1,id+' expected reward');
    assert.ok(Math.abs(sampled-actual)/actual<=.12,id+' sampled reward');
    return {stage,map:id,count:6*bosses.length,expectedValue:Math.round(actual),sampleValue:Math.round(sampled),bosses:entries};
  });
  for(let i=1;i<rows.length;i++)assert.ok(rows[i].expectedValue>rows[i-1].expectedValue&&rows[i].sampleValue>rows[i-1].sampleValue,rows[i].map+' chapter reward monotonicity');
  return rows;
});
check('equipmentAndArmor',()=>{
  const g=raid('duck',WAREHOUSE_KIT,NO_UPGRADES,{
    weapon:{id:'w_smg',tuned:true,mods:['mag']},
    armor:{id:'armor2',tuned:true,armorMods:['aegis']},
  });
  const p=g.player;
  assert.deepEqual(p.weapons[0].mods,['mag']);
  assert.equal(p.wornArmor.id,'armor2');
  const spare={id:'armor4',tuned:true,armorMods:['plate']};
  p.backpack.push(pack(ARMORS[0]),{...pack(gearDef(spare.id)),storedArmor:{gear:spare,durability:100}});
  p.armor=2;
  const hpBefore=p.hp;
  g.damagePlayer(10,p.x+45,p.y);
  assert.equal(p.wornArmor.id,'armor4');assert.equal(p.armor,100);
  assert.equal(p.hp,hpBefore-8);assert.equal(p.armorInvuln,0);
  assert.ok(p.backpack.some(item=>item.def.id==='armor1'));
  const rifle=g.makeWeapon('rifle');
  rifle.mods=['damage'];
  p.backpack.push({...pack(weaponItem('rifle')),storedWeapon:rifle},pack(ITEM_BANDAGE));
  p.bandages=1;p.throwables.grenade=1;
  g.outcome='extract';
  const r=g.buildResult();
  const stock=r.foundGear.reduce((items,gear)=>changeStock(items,gear,1),[]);
  assert.deepEqual(armorModsOf(stock.find(gear=>gear.id==='armor4')),['plate']);
  assert.deepEqual(gearMods(stock.find(gear=>gear.id==='w_smg')),['mag']);
  assert.deepEqual(gearMods(stock.find(gear=>gear.id==='w_rifle')),['damage']);
  assert.ok(!stock.some(gear=>gear.id==='armor2'));
  // Found and surviving paid supplies return as real stock, never as duplicate cash.
  assert.equal(r.cashValue,0);
  assert.equal(r.foundSupplies.bandages,2);
  assert.equal(r.foundSupplies.medkits,0);
  assert.equal(r.foundSupplies.throwables.grenade,1);
  g.outcome='dead';
  const failed=g.buildResult();
  assert.equal(failed.foundGear.length,0);
  assert.deepEqual(failed.foundSupplies,{bandages:0,medkits:0,throwables:{}});
  const lastArmor=raid();
  lastArmor.player.armor=1;
  lastArmor.damagePlayer(10,lastArmor.player.x+45,lastArmor.player.y);
  assert.equal(lastArmor.player.armorMax,0);
  return {worn:p.wornArmor.id,healthLoss:hpBefore-p.hp,invulnerability:p.armorInvuln,stock,cash:r.cashValue};
});
check('fogGeometry',()=>{
  let polygons=[];
  const ctx={beginPath(){polygons=[];},moveTo(x,y){polygons.push([[x,y]]);},lineTo(x,y){polygons.at(-1).push([x,y]);},closePath(){}};
  const wall={x:10,y:20,w:118,h:15,t:0,dead:false,kind:'wall',f:F_SIGHT};
  const bounds={x:-80,y:-80,w:300,h:300};
  const count=traceSightShadows(ctx,[wall],65,97,bounds);
  assert.ok(count>0);
  const contains=(x,y)=>polygons.some(p=>p.reduce((inside,[x0,y0],i)=>{
    const [x1,y1]=p[(i+1)%p.length];
    return (y0>y)!==(y1>y) && x<(x1-x0)*(y-y0)/(y1-y0)+x0 ? !inside : inside;
  },false));
  assert.equal(contains(65,1),true);
  assert.equal(contains(65,75),false);
  assert.equal(traceSightShadows(ctx,[{...wall,dead:true},{...wall,f:0}],65,97,bounds),0);
  return {shadowFaces:count,behind:true,litSide:false};
});
export { results,problems };
` },
  platform: 'node', format: 'esm', bundle: true, write: false, logLevel: 'error',
  loader: { '.webp': 'dataurl' },
});
const result = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
console.log(JSON.stringify(result, null, 2));
assert.deepEqual(result.problems, []);
