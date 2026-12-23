import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
// Bundle the game engine so this probe exercises the production map and interaction code.
const { outputFiles } = await build({
  stdin: { resolveDir: root, contents: `
import { Game } from './src/game/game';
import { EXTRACT_TIME } from './src/game/data';
import { F_BULLET, F_MOVE, overlapsRoad, propBox } from './src/game/map';
import { Grid, Nav } from './src/game/physics';
import { VEHICLES } from './src/game/vehicles';
import { RESCUE_KITS, RESCUE_SECONDS } from './src/game/rescue';
import { loadSave } from './src/game/storage';

const expected = { island:'chick',harbor:'gull',foundry:'tank',desert:'rabbit',playland:'hamster',hatchery:'scout' };
const problems = [];
const results = [];
let interact = false;
const input = { consume: action => {
  if (action !== 'interact' || !interact) return false;
  interact = false;
  return true;
} };
const makeRaid = (id, unlocked) => {
  const raid = new Game({ play(){},beep(){} },input);
  raid.startRaid('assault',false,id,'duck',undefined,undefined,[],unlocked);
  return raid;
};
for (const [map, id] of Object.entries(expected)) {
  const raid = makeRaid(map);
  const buddy = raid.rescueBuddy;
  if (!buddy || buddy.characterId !== id) { problems.push(map+' missing '+id); continue; }
  const open = (x,y,r = raid.player.r) => raid.vehicleSpace(x,y,r,null,F_MOVE);
  const stands = Array.from({length:8},(_,i)=>i*Math.PI/4).map(a=>({
    x:buddy.x+Math.cos(a)*49, y:buddy.y+Math.sin(a)*49,
  })).filter(p=>open(p.x,p.y) && raid.grid.los(p.x,p.y,buddy.x,buddy.y,F_MOVE));
  const checkpoints = [buddy, ...stands];
  const vault = raid.map.floors.find(f=>f.name==='金字塔宝库');
  const vaultLoot = vault ? raid.containers.filter(c=>c.x>vault.x && c.x<vault.x+vault.w && c.y>vault.y && c.y<vault.y+vault.h) : [];
  const standsForLoot = c => [0,Math.PI/2,Math.PI,Math.PI*1.5].map(a=>({
    x:c.x+Math.cos(a)*(c.w/2+22), y:c.y+Math.sin(a)*(c.h/2+22),
  })).filter(p=>open(p.x,p.y));
  const lootStands = vaultLoot.map(standsForLoot);
  const inExpansion = p => map==='desert' && (p.x>2400 || p.y>1800);
  const expansionLoot = raid.containers.filter(inExpansion).map(standsForLoot);
  let landmarks;
  if (map==='desert') {
    const pyramid = raid.map.props.find(p=>p.kind==='pyramid_plush' && p.solid===false);
    const sphinxes = raid.map.props.filter(p=>p.kind==='sphinx_plush').sort((a,b)=>a.x-b.x);
    const dunes = raid.map.props.filter(p=>p.kind==='sand_dune_plush');
    const cacti = raid.map.props.filter(p=>p.kind==='cactus_plush');
    landmarks = {sphinxes:sphinxes.length,dunes:dunes.length,cacti:cacti.length,expansionLoot:expansionLoot.length};
    if (raid.map.w!==2900 || raid.map.h!==2000 || expansionLoot.length<3 ||
        !raid.map.vehicleSpots.some(inExpansion) || !raid.map.spawns.some(inExpansion) || !raid.extracts.some(inExpansion))
      problems.push('Desert expansion is missing its route, loot, spawn, extraction or vehicle');
    if (!pyramid || sphinxes.length!==2 || sphinxes[0].x+sphinxes[1].x!==2*pyramid.x ||
        sphinxes[0].y!==sphinxes[1].y || sphinxes.some(p=>
          (pyramid.x-p.x)*Math.cos(p.rot)+(pyramid.y-p.y)*Math.sin(p.rot)<=0))
      problems.push('Desert sphinxes must symmetrically face the pyramid');
    if (dunes.length!==10 || cacti.length!==17 || dunes.some(p=>p.solid!==false || !open(p.x,p.y)))
      problems.push('Desert scenery is missing or a dune blocks movement');
    const overlaps = (a,b) => Math.abs(a.x-b.x)<a.hw+b.hw && Math.abs(a.y-b.y)<a.hh+b.hh;
    const hitsCircle = (a,b,r) => Math.hypot(Math.max(0,Math.abs(a.x-b.x)-a.hw),Math.max(0,Math.abs(a.y-b.y)-a.hh))<r;
    for (const p of [...sphinxes,...dunes,...cacti]) {
      const box = propBox(p);
      if (box.x-box.hw<0 || box.x+box.hw>raid.map.w || box.y-box.hh<0 || box.y+box.hh>raid.map.h ||
          raid.map.props.some(other=>other!==p && overlaps(box,propBox(other))) ||
          raid.map.floors.some(f=>f.roofed && overlaps(box,{x:f.x+f.w/2,y:f.y+f.h/2,hw:f.w/2,hh:f.h/2})) ||
          raid.containers.some(c=>overlaps(box,{x:c.x,y:c.y,hw:c.w/2,hh:c.h/2})) ||
          raid.extracts.some(e=>hitsCircle(box,e,e.r)) ||
          raid.vehicles.some(v=>hitsCircle(box,v,VEHICLES[v.kind].radius)))
        problems.push(p.kind+' at '+p.x+','+p.y+' overlaps another map feature');
      if (p.kind!=='sphinx_plush' && overlapsRoad(raid.map,box.x,box.y,box.hw,box.hh))
        problems.push(p.kind+' at '+p.x+','+p.y+' blocks a clear desert road');
    }
    for (const exit of raid.extracts) {
      const check = makeRaid('desert');
      Object.assign(check.player,{x:exit.x,y:exit.y});
      check.exWaves.add(exit.id);
      check.updateExtraction(EXTRACT_TIME+1);
      if (check.outcome!=='extract') problems.push('Desert exit '+exit.id+' did not extract');
    }
  }
  if (!open(buddy.x,buddy.y,14) || !stands.length) problems.push(map+' blocked at shelter or no interaction stand');
  const routes = raid.map.extractions.map(exit=>{
    raid.nav.compute(exit.x,exit.y);
    const reachable = p=>raid.nav.dist[raid.nav.idx(p.x,p.y)] < 1e9;
    const spawnCount = raid.map.spawns.filter(reachable).length;
    const enemies = raid.enemies.filter(reachable).length;
    const linked = reachable(buddy) || checkpoints.slice(1).some(reachable);
    const expansionEnemies=raid.enemies.filter(e=> (map==='harbor' && e.x>2400) || (map==='foundry' && e.x>2560) || inExpansion(e));
    if (map==='desert' && (expansionEnemies.length<3 || expansionLoot.some(positions=>!positions.some(reachable))))
      problems.push('Desert expansion has unreachable loot or missing enemies on the route to '+exit.id);
    if (expansionEnemies.some(e=>!reachable(e))) problems.push(map+' expanded-yard enemy cannot reach '+exit.id);
    if (!linked || spawnCount!==raid.map.spawns.length) problems.push(map+' rescue/spawn route to exit '+exit.id+' unavailable');
    if (lootStands.some(positions=>!positions.some(reachable))) problems.push(map+' unreachable vault loot at exit '+exit.id);
    return {exit:exit.id,spawnCount,totalSpawns:raid.map.spawns.length,enemies,totalEnemies:raid.enemies.length,linked};
  });
  if (vault && (vaultLoot.length!==3 || [380,390,400,410,420,430].some(y=>!open(1200,y)))) problems.push(map+' vault approach or loot blocked');
  if (stands.length) {
    Object.assign(raid.player,stands[0]);
    interact = true; raid.updateRescueInteraction(.6);
    if (!raid.rescuing || buddy.progress < .59) problems.push(map+' failed to start rescue');
    raid.player.x = buddy.x+90;
    raid.updateRescueInteraction(.3);
    if (raid.rescuing || buddy.progress) problems.push(map+' did not cancel out of range');
    Object.assign(raid.player,stands[0]);
    interact = true; raid.updateRescueInteraction(RESCUE_SECONDS);
    if (!buddy.rescued) problems.push(map+' failed to free '+id);
    if (raid.buildResult().rescuedCharacter) problems.push(map+' unlocked before extraction');
    const exit = raid.extracts[0];
    Object.assign(raid.player,{x:exit.x,y:exit.y});
    Object.assign(buddy,{x:exit.x+exit.r+120,y:exit.y});
    raid.exWaves.add(exit.id);
    raid.updateExtraction(EXTRACT_TIME+1);
    if (raid.ended) problems.push(map+' did not wait for companion');
    Object.assign(buddy,{x:exit.x,y:exit.y});
    raid.updateExtraction(.1);
    if (raid.buildResult().rescuedCharacter!==id) problems.push(map+' successful extraction did not report rescue');
    const failed = makeRaid(map);
    failed.rescueBuddy.rescued=true; failed.finish('dead');
    if (failed.buildResult().rescuedCharacter) problems.push(map+' reported unlock on death');
  }
  if (makeRaid(map,['duck',id]).rescueBuddy?.characterId!==id) problems.push(map+' lost its repeatable campaign rescue');
  results.push({map,size:[raid.map.w,raid.map.h],rescue:[buddy.characterId,raid.map.rescue.x,raid.map.rescue.y],weapon:RESCUE_KITS[id].weapon,stands:stands.length,routes,vaultLoot:vaultLoot.length,landmarks});
}
const combat = makeRaid('playland');
const cover = { id:1,t:0,x:550,y:477,w:16,h:50,r:0,f:F_MOVE|F_BULLET,kind:'wall',v:0,stamp:0,dead:false,hp:0 };
combat.grid = new Grid(combat.map.w,combat.map.h,[cover]);
combat.nav = new Nav(combat.map.w,combat.map.h,combat.grid);
combat.enemies.length=0;
combat.vehicles.length=0;
Object.assign(combat.player,{x:510,y:548});
Object.assign(combat.rescueBuddy,{rescued:true,x:500,y:500});
const target=combat.spawnEnemy('bandit',680,500);
combat.updateRescueBuddy(1/30);
if(combat.bullets.length) problems.push('Companion shot through cover');
for(let i=0;i<45;i++){
  combat.updateRescueBuddy(1/30);
  combat.updateBullets(1/30);
}
if(target.hp>=target.maxHp || combat.stats.shots!==0)
  problems.push('Companion did not find a firing lane and hit a target independently');
// The companion follows the player south while aiming east at a nearby target.
combat.grid = new Grid(combat.map.w,combat.map.h,[]);
combat.nav = new Nav(combat.map.w,combat.map.h,combat.grid);
combat.bullets.length=0;
Object.assign(combat.player,{x:500,y:635});
Object.assign(combat.rescueBuddy,{x:500,y:500,angle:Math.PI/2,aimAngle:Math.PI/2,cooldown:0});
Object.assign(target,{x:690,y:500});
combat.updateRescueBuddy(1/60);
if(combat.bullets.length) problems.push('Companion fired before turning to its target');
for(let i=0;i<15 && !combat.bullets.length;i++) combat.updateRescueBuddy(1/60);
const shot=combat.bullets[0], buddy=combat.rescueBuddy;
if(!shot || buddy.y<=500 || Math.abs(Math.sin(buddy.angle-buddy.aimAngle))<.6 ||
    Math.abs(Math.atan2(shot.vy,shot.vx)-buddy.aimAngle)>.02)
  problems.push('Companion did not walk and aim in different directions');
const combatCheck={targetHp:target.hp,playerShots:combat.stats.shots,independentAim:!!shot};
let stored=JSON.stringify({stash:123456,extracts:8,characterId:'gull',volume:52,upgrades:{capacity:1}});
globalThis.localStorage={getItem:()=>stored};
const legacy=loadSave();
if (legacy.characterId!=='duck' || legacy.unlockedCharacters.join(',')!=='duck' ||
    legacy.stash!==123456 || legacy.extracts!==8 || legacy.volume!==52 || legacy.upgrades.capacity!==1)
  problems.push('Legacy save was not preserved or locked selection was retained');
stored=JSON.stringify({characterId:'gull',unlockedCharacters:['gull','gull','invalid']});
const unlocked=loadSave();
if (unlocked.characterId!=='gull' || unlocked.unlockedCharacters.join(',')!=='duck,gull') problems.push('Unlock validation failed');
export { results, problems, combatCheck };
`, sourcefile: 'probe-rescue-entry.ts' },
  bundle: true, write: false, platform: 'node', format: 'esm',
  logLevel: 'error',
});
const { results, problems, combatCheck } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
console.log(JSON.stringify({ results, combatCheck, problems }, null, 2));
assert.deepEqual(problems, []);
