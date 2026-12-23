/** Real engine, controlled positions. No display, user saves, or network needed. */
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const { outputFiles }=await build({
  stdin:{resolveDir:fileURLToPath(new URL('../',import.meta.url)),contents:`
    export { Game } from './src/game/game';
    export { Nav, Grid } from './src/game/physics';
    export { ENEMIES } from './src/game/data';
    export { BOSS_LINKS } from './src/game/boss-links';
    export { F_MOVE, F_SIGHT } from './src/game/map';
  `},
  format:'esm',platform:'node',bundle:true,write:false,
});
const { Game, Grid, Nav, ENEMIES, BOSS_LINKS, F_MOVE, F_SIGHT }=await import(
  'data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
const input={touchMode:false,mouseX:-999,held:new Set(),firing:()=>false,
  moveVec(o){o.x=0;o.y=0;},consume:()=>false};
let seed=190;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let fixtures=0;
const roster=Object.values(ENEMIES).filter(def=>def.boss).map(d=>d.id);
// Chonk has his own lure/counter state, not the general linked-cast pipeline.
assert(roster.includes('cookieCat') && !('cookieCat' in BOSS_LINKS));
const ids=roster.filter(id=>id!=='cookieCat');
assert.deepEqual(ids.slice().sort(),Object.keys(BOSS_LINKS).sort());
function fixture(id,phase,skill=ENEMIES[id].encounter.skill) {
  fixtures++;
  const g=new Game({play(){},beep(){}},input);
  g.startRaid('knife',false,'island');
  g.grid=new Grid(g.map.w,g.map.h,[]); g.nav=new Nav(g.map.w,g.map.h,g.grid);
  g.enemies=[];g.vehicles=[];
  const e=g.spawnEnemy(id,800,800,'engage'), p=g.player, enc=e.def.encounter;
  const n=(enc.phaseCycles?.[phase]??enc.skillCycle).indexOf(skill);
  assert(n>=0,'unknown '+skill);
  Object.assign(p,{x:1000,y:800,hp:900,maxHp:900,armor:0,armorInvuln:0});
  Object.assign(e,{phase,canSee:true,aim:0,castCount:n,chargeCd:0,honkCd:0});
  g.prepareBossSkill(e,0,200,0);
  assert.equal(e.castSkill,skill);
  while (e.special && e.special!=='charge') g.updateSpecial(e,e.specialT+.001,200,0);
  if (e.special==='charge') {
    // Let the real movement and player collision end the rush.
    for(let i=0;e.special==='charge'&&i<90;i++)g.updateEnemy(e,1/60);
  }
  const c=e.link;
  assert.equal(c?.id,id,id+' missing link');
  assert(c.duration>=1.25,id+' counter window');
  assert.equal(e.castCount,n+1,'one cast only');
  Object.assign(p,{kvx:0,kvy:0,vx:0,vy:0,hp:900,armor:0,rollT:0,rootT:0,chillT:0});
  const advance=(seconds,rate=60)=>{
    for (let k=0;k<Math.ceil(seconds*rate)&&e.link;k++) g.updateEnemy(e,1/rate);
  };
  const finish=(rate=60)=>{
    advance(c.duration+.08,rate);
    assert(!e.link && !e.linkTrail && !e.marks.length && !e.lines.length,id+' leaked state');
    assert.equal(e.castCount,n+1,'followup consumes a second primary cast');
  };
  return {g,p,e,c,advance,finish};
}
const at=(p,node)=>{p.x=node.x;p.y=node.y;};
const centre=s=>({x:(s.a.x+s.b.x)/2,y:(s.a.y+s.b.y)/2});
const rows=[];
for (const phase of [0,1]) for (const id of ids) {
  const {g,p,e,c,advance,finish}=fixture(id,phase);
  const bad=fixture(id,phase);
  p.x=1310;p.y=920;
  switch(id) {
    case 'teddyBear':
      assert.equal(c.buttons.length,phase?3:1);
      at(p,c.buttons[0]);bad.p.y=1060;
      finish();bad.finish();
      assert.equal(e.special,'stun');
      assert(!g.fires.length && bad.g.fires.some(z=>z.cotton));
      break;
    case 'duckKing':
      advance(.13);assert(!c.locked);at(p,c.buttons[0]);
      finish();bad.finish();
      assert.equal(e.special,'stun');
      assert.equal(g.enemies.length,1);
      assert.equal(bad.g.enemies.filter(u=>u.royalShield).length,2);
      bad.g.callSealGuards(bad.e);
      assert.equal(bad.g.enemies.filter(u=>u.royalShield).length,2,'royal cap');
      break;
    case 'broodQueen': {
      const hatch=c.units.slice();
      assert.equal(hatch.length,phase?6:4);
      at(p,centre({a:e,b:hatch[0]}));advance(.04);
      assert(!c.units.includes(hatch[0]),'crossing the thread did not cut it');
      for (const m of hatch.slice(1)) m.dead=true;
      bad.p.x=1360;finish();bad.finish();
      assert.equal(e.special,'stun');assert(!hatch[0].armor);
      assert(bad.g.enemies.slice(1).every(m=>m.armor>0));
      break;
    }
    case 'frostMarshal':
      c.ice[0].dead=true;finish();bad.finish();
      assert(c.ice.every(w=>w.dead)&&!p.chillT&&bad.p.chillT>0);
      break;
    case 'ironGuard':
      at(p,c.buttons[0]);e.armor=0;bad.e.armor=0;
      finish();bad.finish();assert.equal(e.special,'stun');
      assert(!e.armor&&bad.e.armor>0);
      break;
    case 'harvest':
      assert.equal(c.seams.length,phase?2:1);
      p.x=1000;p.y=800;at(bad.p,centre(bad.c.seams[0]));
      finish();bad.finish();assert(!p.chillT&&bad.p.chillT>0);break;
    case 'blackSail':
    case 'harborBoss':
      at(bad.p,centre(bad.c.seams[0]));
      finish();bad.finish();
      assert(!p.kvx && bad.p.kvx*(id==='blackSail'?-1:1)>0);
      break;
    case 'radarWarden':
      at(p,c.circles[0]);bad.p.vx=100;
      finish();bad.finish();assert.equal(e.special,'stun');
      assert(!p.chillT && bad.p.chillT>0); break;
    case 'goose':
      assert.equal(c.circles.length,3);
      finish();bad.finish();
      assert.equal(e.special,'stun');assert.equal(p.hp,900);
      assert.equal(900-bad.p.hp,Math.round(e.def.encounter.phases[phase].damage*.38),'footsteps must not stack');break;
    case 'flameAce':
      assert.equal(c.seams.length,phase?4:2);
      at(bad.p,centre(bad.c.seams[0]));finish();bad.finish();
      assert(p.hp===900 && bad.p.hp<900);break;
    case 'foundryBoss':
    case 'pharaohFalcon':
      at(p,c.circles[0]);at(bad.p,bad.c.circles[0]);
      bad.p.x+=(bad.c.circles[0].radius+bad.c.circles[0].hole)*.5;
      finish();bad.finish();
      assert(p.hp===900 && bad.p.hp<900);
      if (id==='foundryBoss') assert.equal(e.special,'stun');
      break;
    default: throw Error('new boss needs scenario '+id);
  }
  rows.push([id,phase,c.duration]);
  const stop=fixture(id,phase);stop.e.stunT=1;stop.advance(.04);
  assert(!stop.e.link,id+' stun should interrupt');
  const dead=fixture(id,phase);dead.g.killEnemy(dead.e,0,0);
  assert(!dead.e.link,id+' link remained after death');
}

for(const rate of [30,60,120]){
  const f=fixture('goose',1);f.p.rollT=.3;f.finish(rate);assert.equal(f.p.hp,900);
  const after=fixture('radarWarden',1);after.advance(.55,rate);assert.equal(after.e.special,'stun');
}
for(const skill of ['dropAnchor','highTide']){
  const f=fixture('blackSail',1,skill);f.advance(.04);f.finish();
}
const steel=fixture('foundryBoss',0);
steel.g.grid=new Grid(steel.g.map.w,steel.g.map.h,[{id:1,t:0,x:900,y:800,w:18,h:160,f:F_SIGHT|F_MOVE,dead:false,stamp:0}]);
steel.p.x=1080;steel.finish();assert.equal(steel.p.hp,900,'wall does not block vent');

// Play the real palace stage transition, including an uncontested final seal.
// Temporary royal escorts must not enter the required-boss set or block exits.
const palace=new Game({play(){},beep(){}},input);
palace.startRaid('knife',false,'mausoleum');
const stages=palace.map.gauntlet, steps=[];
assert.equal(stages.length,5);assert.equal(palace.extracts.length,0);
for (let index=0;index<stages.length;index++){
  const ids=[...palace.gauntletBossIds], gate=palace.map.solids.filter(s=>s.kind==='raid_gate'&&s.v===index);
  assert(ids.length&&gate.length&&gate.every(s=>!s.dead),'stage '+index);
  const bosses=ids.map(i=>palace.enemies.find(m=>m.id===i));
  assert.deepEqual(bosses.map(b=>b.type).sort(),stages[index].bosses.slice().sort());
  for(const [slot,b] of bosses.entries()){
    if(b.type==='duckKing'){
      Object.assign(palace.player,{x:b.x+165,y:b.y,hp:900,maxHp:900});
      Object.assign(b,{canSee:true,honkCd:0,chargeCd:0,phase:1});
      palace.prepareBossSkill(b,0,165,0);
      palace.updateSpecial(b,b.specialT+.001,165,0);
      assert.equal(b.link?.id,'duckKing');
      for(let n=0;n<180&&b.link;n++)palace.updateEnemy(b,1/60);
      assert(palace.enemies.some(m=>m.royalShield),'no escorts in real palace');
      assert.deepEqual([...palace.gauntletBossIds],[b.id]);
    }
    palace.killEnemy(b,0,0);
    if(slot<bosses.length-1){
      assert.equal(palace.gauntletStage,index);
      assert(gate.every(w=>!w.dead),'double gate advanced too early');
    }
  }
  assert.equal(palace.gauntletStage,index+1);
  assert(gate.every(w=>w.dead),'seal stayed closed');
  steps.push({stage:index+1,bosses:bosses.map(b=>b.type),gates:gate.length});
}
assert.equal(palace.extracts.length,2);assert(!palace.gauntletBossIds.size);

console.log(JSON.stringify({fixtures,links:rows.length,steps,exits:palace.extracts.length,rows,problems:[]},null,2));
