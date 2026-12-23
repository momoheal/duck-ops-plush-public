// Real map, real Game.updateEnemy: paired tide pools remain optional and accessible.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';

const {outputFiles}=await build({
  stdin:{resolveDir:fileURLToPath(new URL('../',import.meta.url)),contents:`
    export {Game} from './src/game/game';
    export {F_MOVE,overlapsRoad} from './src/game/map';
    export {plushCritter} from './src/game/plush-critter-models';
  `},bundle:true,platform:'node',format:'esm',write:false
});
const {Game,F_MOVE,overlapsRoad,plushCritter} = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
let seed = 98243;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const g = new Game({play(){},beep(){}},{held:new Set(),consume:()=>false});
const isCrab=e=>e.type==='tideCrab';
const poses=new Map();
let checked=0,clearance=Infinity,spacing=Infinity,paths=0;
for (const difficulty of ['normal','hero']) {
  g.startRaid('knife',false,'skerries','duck',undefined,undefined,[],[],undefined,{difficulty});
  const m=g.map, crabs=g.enemies.filter(isCrab);
  assert.equal(crabs.length,6);
  assert.equal(g.enemies.filter(e=>e.type==='blackSail').length,1);
  assert.equal(g.pirateShip?.hp,320);
  assert.equal(g.extracts.length,2);
  assert.deepEqual(m.rescue,{characterId:'pilot',x:2850,y:1150});
  for (const c of crabs) {
    const d=p=>Math.hypot(c.x-p.x,c.y-p.y);
    assert.equal(overlapsRoad(m,c.x,c.y,40,40),false);
    assert.equal(!!g.grid.resolve({x:c.x,y:c.y},40,F_MOVE),false);
    assert.ok(!m.trees.some(t=>d(t)<t.r+54),'tree obscures a tide pool');
    assert.ok(!m.containers.some(t=>d(t)<70),'loot overlap');
    assert.ok(!m.vehicleSpots.some(t=>d(t)<150),'vehicle overlap');
    assert.ok(m.floors.flatMap(f=>f.doors??[]).every(t=>d(t)>=150));
    const gap=Math.min(d(m.rescue),...m.extractions.map(t=>d(t)-t.r));
    assert.ok(gap>350);
    clearance=Math.min(clearance,gap);
    const shore=Math.min(...m.seascape.banks.flatMap(bank=>bank.map(([x,y])=>d({x,y}))));
    assert.ok(shore>=47 && shore<=122,'off the beach');
    for(const spawn of m.spawns) {
      spacing=Math.min(spacing,d(spawn));
      assert.ok(d(spawn)>620);
      g.nav.compute(spawn.x,spawn.y);
      assert.ok(g.nav.dist[g.nav.idx(c.x,c.y)]<1e8);paths++;
    }
  }
  for(const hz of [30,60,120])for(const mode of ['hold','sidestep','retreat','cover','stun','roll']){
    const c=crabs[2],p=g.player;
    Object.assign(c,{x:c.homeX,y:c.homeY,vx:0,vy:0,critter:undefined,aim:0,state:'engage',
      atkCd:0,stunT:0,alertT:0,canSee:true,vis:true,los:true,losT:3,strafe:1,strafeT:1});
    Object.assign(p,{x:c.x+80,y:c.y-65,hp:p.maxHp,rollT:0,armor:0,dead:false});
    const step=()=>{g.realT+=1/hz;g.updateEnemy(c,1/hz)};
    const save=()=>{const arr=[];plushCritter((shape,x,y,z,w,h,d)=>arr.push([x,y,z,w,h,d]),
      c.type,0,0,c.critter);assert.ok(arr.length>30 && arr.flat().every(Number.isFinite));
      poses.set(c.critter.phase,JSON.stringify(arr))};
    step();assert.equal(c.critter.phase,'watch');save();
    assert.ok(65*c.vx+80*c.vy>0,'no lateral movement');
    for(let n=0;n<2*hz && c.critter.phase!=='pinch';n++)step();
    assert.equal(c.critter.phase,'pinch');
    const {dx,dy}=c.critter;
    for(let n=0;n<Math.floor(.23*hz);n++)step();
    assert.equal(c.critter.phase,'pinch');assert.equal(p.hp,p.maxHp);save();
    const los=g.grid.los;
    if(mode==='sidestep')Object.assign(p,{x:c.x-dx*29,y:c.y-dy*29});
    if(mode==='retreat')Object.assign(p,{x:c.x+dx*120,y:c.y+dy*120});
    if(mode==='cover')g.grid.los=()=>false;
    if(mode==='stun')c.stunT=1;
    if(mode==='roll')p.rollT=.25;
    for(let n=0;n<Math.ceil(.18*hz);n++)step();
    g.grid.los=los;
    const hp=mode==='hold'?p.maxHp-c.def.melee:p.maxHp;
    assert.equal(p.hp,hp,mode+' @ '+hz+' '+difficulty);
    if(mode==='stun')assert.equal(c.critter,undefined);
    else {
      assert.equal(c.critter.phase,'snap');save();
      for(let n=0;n<Math.floor(hz*.32);n++)step();
      assert.equal(c.critter.phase,'recover');assert.equal(p.hp,hp);
      assert.ok(c.atkCd>0);assert.ok(c.vx*(p.x-c.x)+c.vy*(p.y-c.y)<0,'no retreat from '+mode+' @ '+hz);
    }
    checked++;
  }
}
assert.equal(new Set(poses.values()).size,3);
g.startRaid('knife',true,'skerries');
assert.equal(g.enemies.some(isCrab),false);
console.log(JSON.stringify({paths,checked,distinctPoses:poses.size,spawnGap:Math.round(spacing),objectiveGap:Math.round(clearance)}));

