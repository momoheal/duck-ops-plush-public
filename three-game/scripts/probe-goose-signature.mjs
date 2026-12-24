// From three-game: node scripts/probe-goose-signature.mjs
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
const {outputFiles}=await build({stdin:{resolveDir:root,sourcefile:'goose-signature.ts',contents:`
import assert from 'node:assert/strict';
import { ENEMIES, NPC_LOADOUTS, WEAPONS, weaponItem, weaponCategory } from './src/game/data';
import { Game } from './src/game/game';
import { buildGunModel,hasGunModel } from './src/game/gun-models';
import { Box3 } from 'three';
import { bossLootPlan, raidStage } from './src/game/raid-loot';
import { gearDef, readWarehouse, availableGear } from './src/game/warehouse';
import { plushBadge } from './src/game/plush-badges';
assert.equal(WEAPONS.chicago.name,'汤普森冲锋枪');
assert.equal(weaponCategory('chicago'),'冲锋枪');
assert.deepEqual(gearDef('w_chicago'),weaponItem('chicago'));
assert.equal(gearDef('w_lmg').weapon,'lmg');
assert.ok(hasGunModel('chicago'));
assert.ok(plushBadge('gear:w_chicago').includes('data-plush="chicago"'));
const {group,muzzle}=buildGunModel('chicago');
const bounds = new Box3().setFromObject(group);
const rim=group.getObjectByName('chicago-muzzle-rim');
assert.ok(rim && muzzle.position.x>rim.position.x && muzzle.position.y===rim.position.y);
const drum=group.getObjectByName('factory-drum');
assert.ok(drum.getObjectByName('thompson-drum-seat') && drum.getObjectByName('thompson-drum-body'));
const sockets=['boss-palm-rear','boss-palm-front'].map(s=>{
  const m=group.getObjectByName(s);
  assert.ok(m && bounds.containsPoint(m.position));
  assert.ok(group.children.some(mesh=>mesh.isMesh && new Box3().setFromObject(mesh).containsPoint(m.position)));
  return m.position.toArray();
});
for(const id of Object.keys(ENEMIES).filter(k=>k!=='goose')){
  const def=ENEMIES[id];
  assert.ok(!def.weapons.includes('chicago'));
  assert.ok(!def.encounter?.guaranteedWeapon);
  if(def.boss) assert.ok(!bossLootPlan(def,1).weapons.some(d=>d.weapon==='chicago'));
}
const legacy={id:'w_lmg',tuned:false,count:1};
const exclusive={id:'w_chicago',tuned:false,count:1};
for (const selected of [legacy,exclusive]) {
  const stash=readWarehouse({items:[legacy,exclusive],selected:{weapon:selected}});
  assert.equal(availableGear(stash).weapon.id,selected.id);
}
let rolls=0;
for (const difficulty of ['normal','hero']) {
  const game=new Game({play(){},beep(){}},{touchMode:false,held:new Set(),consume:()=>false});
  game.startRaid('assault',false,'island','duck',undefined,undefined,[],[],undefined,{difficulty});
  if(game.raidStarter)game.releaseRaidStarter(game.raidStarter);
  const goose=game.enemies.find(e=>e.type==='goose');
  assert.ok(goose);
  assert.equal(goose.weapon,NPC_LOADOUTS.chicago);
  assert.equal(goose.def.encounter.skill,'quake');
  assert.deepEqual(goose.def.encounter.skillCycle,['quake']);
  const stage=raidStage(game.mapId), plan=bossLootPlan(goose.def,stage);
  assert.equal(plan.weaponChance,1);
  // The third authored chapter has its own independently fixed reward anchor.
  assert.equal(stage,3);
  assert.ok(Math.abs(plan.expectedValue-290000)<=.5);
  assert.ok(plan.trophy.value>0);
  assert.equal(plan.trophy.id,'goose_crest');
  for(let i=0;i<500;i++){
    const items=game.rollBody(goose);
    assert.equal(items.length,6);
    assert.equal(items.filter(it=>it.def.id==='w_chicago' && it.def.weapon===goose.weapon.id).length,1);
    assert.equal(items.filter(it=>it.def.id==='goose_crest').length,1);
    assert.equal(items.filter(it=>it.def.kind==='weapon').length,1);
    rolls++;
  }
  console.log({difficulty,stage,chance:plan.weaponChance,crest:plan.trophy.value,expected:plan.expectedValue});
}
console.log('PASS: Goose Boss signature',JSON.stringify({rolls,bounds,sockets}));
`},bundle:true,write:false,platform:'node',format:'esm',define:{'import.meta.env':'{}'},loader:{'.webp':'dataurl'}});
try { await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64')); }
catch(err) { console.error(err.message,err.stack?.match(/:\d+:\d+\)/)?.[0]); process.exitCode=1; }
