// Verify bounded flock substitutions, reachability and actual Game behaviours.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const { outputFiles } = await build({
  stdin: { resolveDir: fileURLToPath(new URL('../', import.meta.url)), contents: `
    export { Game } from './src/game/game';
    export { RAID_MAPS, F_MOVE } from './src/game/map';
    export { isCritter } from './src/game/plush-critters';
  ` }, bundle: true, platform: 'node', format: 'esm', write: false,
});
const { Game, RAID_MAPS, F_MOVE, isCritter } =
  await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
const game = () => new Game({play(){},beep(){}},{held:new Set(), consume:()=>false});
let seed=4261;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const report={},seen=new Set();
let checked=0;
for (const { id } of RAID_MAPS) {
  const g = game();
  g.startRaid('knife',false,id);
  const animals=g.enemies.filter(e=>isCritter(e.type));
  report[id]=animals.map(e=>[e.type, Math.round(e.x),Math.round(e.y)]);
  // Authored critters (park, bedroom and coast) are independent of flock substitutions.
  const placements=g.map.enemySpots.filter(s=>isCritter(s.type));
  const authored=new Set(placements.map(s=>animals.find(e=>e.type===s.type&&e.x===s.x&&e.y===s.y)));
  assert.ok(!authored.has(undefined) && authored.size===placements.length, id+' lost or moved a fixed critter');
  assert.ok(animals.length-authored.size<=2);
  assert.equal(animals.filter(a=>a.type==='tideCrab').length,id==='skerries'?6:0);
  if (id==='island'||id==='vehicleRange'||g.map.gauntlet) assert.equal(animals.length,0);
  if (!animals.length) continue;
  const expected=g.map.enemySpots.filter(s=>s.type==='chicken').reduce((sum,s)=>sum+s.n,0)+(id==='spool'||id==='bedroom'?0:2)+placements.length;
  assert.equal(g.enemies.filter(e=>e.type==='chicken').length+animals.length,expected);
  for(const a of animals){
    seen.add(a.type);
    assert.ok(!a.def.boss && a.r<=(a.type==='tideCrab'?13:12) && !a.weapon);
    assert.equal(!!g.grid.resolve({x:a.x,y:a.y},28,F_MOVE),false);
    for (const door of g.map.floors.flatMap(f=>f.doors??[])) assert.ok(Math.hypot(a.x-door.x,a.y-door.y)>=96);
    for (const s of g.map.spawns){
      assert.ok(Math.hypot(a.x-s.x,a.y-s.y)>=(authored.has(a)&&a.type!=='tideCrab'?320:510));
      g.nav.compute(s.x,s.y);
      assert.ok(g.nav.dist[g.nav.idx(a.x,a.y)]<1e8,id+'/'+a.type+' inaccessible from '+JSON.stringify(s));
      checked++;
    }
  }
}
console.log(JSON.stringify({report,checked}));
assert.equal(seen.size,4);
const g=game();
g.startRaid('knife',true,'island');
assert.ok(!g.enemies.some(e=>isCritter(e.type)));
g.startRaid('knife',false,'harbor');
g.enemies=[];
g.grid.los=()=>true;
g.grid.resolve=()=>false;
g.player.x=400;g.player.y=480;
g.player.armor=0;
function mob(type,x=320,y=480) {
  const e=g.spawnEnemy(type,x,y,'engage');
  Object.assign(e,{x,y,canSee:true,los:true,losT:1,aim:0});
  return e;
}
const tick=(e,n)=>{for(let i=0;i<n;i++){g.realT+=1/60;g.updateEnemy(e,1/60)}};
const bell=mob('bellFinch'), friends=[0,1,2].map(i=>mob('chicken',330,450+i*8));
for (const c of friends) c.state='idle';
const count=g.enemies.length;
tick(bell,10);assert.equal(bell.critter.phase,'call');
assert.ok(friends.every(e=>e.state==='idle'));
tick(bell,43);assert.equal(friends.filter(e=>e.state==='hunt').length,2);
assert.equal(g.enemies.length,count);
tick(bell,15);assert.equal(friends[2].state,'idle');
const hare=mob('springHare');
tick(hare,10);assert.equal(hare.critter.phase,'tuck');
g.player.x=300; g.player.y=590;
tick(hare,22);assert.equal(hare.critter.phase,'leap');
assert.ok(hare.vx>0 && Math.abs(hare.vy)<1e-5,'leap changes direction after windup');
tick(hare,20);assert.equal(hare.critter.phase,'recover');assert.equal(g.player.hp,120);
g.player.x=400;g.player.y=480;
const closeHare=mob('springHare',372);
tick(closeHare,32);assert.equal(closeHare.critter.phase,'recover');assert.equal(g.player.hp,113);
const mouse=mob('crumbMouse',375);
tick(mouse,1);assert.equal(mouse.critter.phase,'flee');assert.equal(g.player.hp,110);
tick(mouse,17);assert.ok(mouse.vx<0);assert.equal(g.player.hp,110);
assert.equal(g.rollBody(mouse)[0].def.id,'crumb');
const silenced=mob('bellFinch');
tick(silenced,8);silenced.stunT=.8;
tick(silenced,1);assert.equal(silenced.critter,undefined);
console.log('PASS: bounded alarm, readable fixed leap, recovery, nibble/retreat, loot, stun, lesson, paths');
