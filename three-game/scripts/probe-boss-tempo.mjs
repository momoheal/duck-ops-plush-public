// Controlled real combat simulation, no network and no player save.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const {outputFiles}=await build({
  stdin:{resolveDir:fileURLToPath(new URL('../',import.meta.url)),contents:`
    export {Game} from './src/game/game';
    export {Grid,Nav} from './src/game/physics';
    export {ENEMIES} from './src/game/data';
    export {throwStitches} from './src/game/boss-tempo';
    export {F_MOVE,F_BULLET,F_SIGHT} from './src/game/map';
  `}, format:'esm',platform:'node',bundle:true,write:false,
});
const {Game,Grid,Nav,ENEMIES,throwStitches,F_MOVE,F_BULLET,F_SIGHT}=await import(
  'data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
let seed=128;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const input={touchMode:false,held:new Set(),mouseX:-999,moveVec(o){o.x=o.y=0},consume:()=>false,firing:()=>false};
const g=new Game({play(){},beep(){}},input);
g.startRaid('knife',false,'playland');
const p=g.player;
const wall={id:1,t:0,x:920,y:700,w:8,h:200,f:F_MOVE|F_BULLET|F_SIGHT,dead:false,stamp:0};
const clear=new Grid(g.map.w,g.map.h,[]),nav=new Nav(g.map.w,g.map.h,clear);
function block(flags=wall.f) {g.grid=new Grid(g.map.w,g.map.h,[{...wall,f:flags}]);}
function fixture(id,phase=0,d=240) {
  g.grid=clear;g.nav=nav;g.enemies=[];g.vehicles=[];g.extracts=[];g.bullets=[];g.fires=[];g.icewalls=[];
  g.ended=false;g.training=false;
  Object.assign(g.cam,{x:900,y:800,kx:0,ky:0,zoom:1});
  Object.assign(p,{x:800+d,y:800,hp:999,maxHp:999,dead:false,armor:0,rollT:0,rootT:0,armorInvuln:0,kvx:0,kvy:0});
  const e=g.spawnEnemy(id,800,800,'engage');
  Object.assign(e,{x:800,y:800,aim:0,phase,visA:1,vis:true,los:true,canSee:true,losT:.04,cd:0,honkCd:3,chargeCd:0});
  return e;
}
const bulletAdvance=(fps=60)=>{ for(let i=0;i<fps*3 && g.bullets.length;i++)g.updateBullets(1/fps); };
const report={unwarned:[],fast:[],heavy:[],pounces:[],collision:[],negative:[]};
const ids=Object.values(ENEMIES).filter(d=>d.boss&&!['teddyBear','cookieCat'].includes(d.id)).map(d=>d.id);
assert.equal(ids.length,12);
for(const id of ids)for(const phase of [0,1]) {
  const e=fixture(id,phase); e.chargeCd=3;
  assert(!throwStitches(g,e,.016,240,0),'spawn protection');
  assert(!g.bullets.length);
  for(let i=0;i<120 && !g.bullets.length;i++)throwStitches(g,e,1/60,240,0);
  assert(g.bullets.length>=3 && !e.special && !e.castSkill && !e.lines.length && !e.marks.length,id+' no windup');
  const shot=g.bullets[0], speed=Math.round(Math.hypot(shot.vx,shot.vy));
  assert(speed>=305 && speed<=440 && shot.dmg>=12 && shot.dmg<=23);
  const count=g.bullets.length;
  g.updateBullets(.1); assert.equal(p.hp,999,'travel must not be instant');
  bulletAdvance();
  assert.equal(999-p.hp,shot.dmg,id+' impact');
  report.unwarned.push({id,phase,speed,count,damage:shot.dmg});
}
for(const mode of ['wall','camera','close','stun','dodge','exit lane','visible time','out of sight','layering']){
  const e=fixture('duckKing',1); e.threadCd=0; e.threadSeen=1;
  if(mode==='wall')block();
  if(mode==='camera')g.cam.x=1800;
  if(mode==='close')p.x=973;
  if(mode==='stun'){e.stunT=1;g.updateEnemy(e,.04);assert.equal(e.threadSeen,0);}
  if(mode==='visible time')e.threadSeen=.05;
  if(mode==='out of sight')e.canSee=false;
  if(mode==='layering')e.honkCd=.09;
  const shot=throwStitches(g,e,.01,p.x-e.x,0);
  if(['dodge','exit lane'].includes(mode)){
    assert(shot);
    if(mode==='dodge')p.rollT=.18;else p.y+=220;
    bulletAdvance();
  } else assert(!shot,'should not cast '+mode);
  assert.equal(p.hp,999);report.negative.push(mode);
}
// The regular game update, not only the helper, must reach the unmarked volley.
{
  const e=fixture('harvest');e.threadSeen=.7;e.threadCd=0;
  g.updateEnemy(e,1/60);
  assert.equal(g.bullets.length,3);assert(!e.special && g.bullets.every(b=>b.bossVolley));
  block();bulletAdvance();assert.equal(p.hp,999,'wall added after launch');
}
for(const rate of [30,60,120]) for(const phase of [0,1]){
  for(const mode of ['hit','roll','step','wall','stun','vehicle','abort','extract']){
    const e=fixture('teddyBear',phase,298);
    if(mode==='wall')block(F_MOVE);
    if(mode==='extract')g.extracts=[{x:p.x,y:p.y,r:76}];
    if(mode==='vehicle')g.vehicles=[{x:923,y:800,hp:100,kind:'sedanCrownVic',altitude:0}];
    g.prepareBossSkill(e,0,298,0);
    if(['wall','vehicle','extract'].includes(mode)){
      assert(!e.teddyPounce,mode+' unsafe leap');report.collision.push(mode);continue;
    }
    const s=e.teddyPounce;
    assert.equal(s.stage,'wind');assert.equal(s.t,0);
    const wind=s.duration, landing=s.x;
    if(mode==='step')p.y+=170;
    if(mode==='roll')p.rollT=.2;
    let airborne=0,ad=0;
    for(let i=0;i<rate*3 && e.teddyPounce;i++){
      if(s.stage==='air'){
        airborne++;
        if(mode==='stun' && ad>0)e.stunT=.7;
        if(mode==='abort')block(F_MOVE);
      }
      g.updateEnemy(e,1/rate);
      if(s.stage==='air'){
        assert.equal(p.hp,999,'premature pounce');
        assert.equal(s.x,landing,'pounce retarget');
        if(e.x>800 && e.x<landing)ad++;
      }
      if(mode==='abort')assert(e.x<wall.x-e.r+.01,'leapt through wall');
    }
    assert(airborne && ad && !e.teddyPounce && !e.special && !g.bullets.length, JSON.stringify({mode,phase,rate,airborne,ad}));
    assert.equal(999-p.hp,mode==='hit'?(phase?35:28):0,'pounce '+mode);
    if(mode==='hit'){
      assert.equal(e.x,landing);
      assert(landing-800>235,'physical displacement');
      report.pounces.push({rate,phase,wind,flight:s.flight,delta:e.x-800,damage:999-p.hp});
    }
  }
  for(const mode of ['hit','roll','cover']){
    const e=fixture('foundryBoss',phase,200);e.honkCd=0;
    g.prepareBossSkill(e,0,200,0);assert.equal(e.special,'honkWind');
    const wind=e.specialT;g.updateSpecial(e,wind+.0001,200,0);
    assert.equal(e.special,'heatWave');assert.equal(p.hp,999);
    if(mode==='cover')block();
    if(mode==='roll')p.rollT=.18;
    const released=e.specialT; let first=0;
    for(let i=1;i<rate*2 && e.heatWave;i++){
      g.updateSpecial(e,1/rate,200,0);
      if(p.hp<999&&!first)first=i/rate;
      if(e.heatWave?.hit && mode==='roll')p.rollT=0;
    }
    assert(!e.heatWave&&e.link?.id==='foundryBoss');
    assert.equal(999-p.hp,mode==='hit'?(phase?48:38):0,'heat wave '+mode);
    if(mode==='hit'){
      assert(first>.6);
      report.heavy.push({phase,rate,wind,travel:released,first,speed:Math.round(e.def.encounter.phases[phase].range/released),damage:999-p.hp});
    }
  }
  for(const mode of ['hit','roll','sidestep']){
    const e=fixture('ironGuard',phase);e.honkCd=0;
    g.prepareBossSkill(e,0,240,0);const wind=e.specialT;
    assert.equal(wind,phase?.58:.72);assert(e.lines.length && !g.bullets.length);
    g.updateSpecial(e,wind+.0001,240,0);
    const speed=Math.round(Math.hypot(g.bullets[0].vx,g.bullets[0].vy));
    assert.equal(speed,phase?1650:1450);
    if(mode==='roll')p.rollT=.18;
    if(mode==='sidestep')p.y+=140;
    bulletAdvance(rate);assert.equal(999-p.hp,mode==='hit'?(phase?31:24):0,'barrage '+mode);
    if(mode==='hit')report.fast.push({id:e.type,phase,rate,wind,speed,damage:999-p.hp});
  }
  for(const mode of ['hit','roll','wall','sidestep']){
    const e=fixture('harborBoss',phase);
    g.prepareBossSkill(e,0,240,0);const wind=e.specialT;
    assert.equal(wind,phase?.58:.72);assert.equal(e.special,'chargeWind');
    if(mode==='wall')block();
    if(mode==='roll')p.rollT=.18;
    if(mode==='sidestep')p.y+=175;
    let speed=0;
    for(let i=0;i<rate*2 && e.special && e.special!=='stun';i++){
      g.updateEnemy(e,1/rate);speed=Math.max(speed,e.vx);
    }
    if(mode==='wall')assert(e.x<wall.x&&e.special==='stun','rush blocked');
    assert.equal(999-p.hp,mode==='hit'?(phase?31:24):0,'rush '+mode);
    if(mode==='hit')report.fast.push({id:e.type,phase,rate,wind,speed,damage:999-p.hp});
  }
}
// A stationary target at the old preferred orbit could prevent the Goose,
// Foundry and Pharaoh signature from ever reaching casting distance. No timer,
// skill, velocity, or aiming overrides after the regular spawn here.
report.orbits=[];
for(const id of ['goose','foundryBoss','pharaohFalcon']) for(const start of [300,420]){
  fixture(id,0,start);
  g.enemies=[];
  const e=g.spawnEnemy(id,800,800,'engage');
  const hp=p.hp;
  let firstFan=null;
  for(let i=0;i<60*15 && !e.special;i++){
    g.updateEnemy(e,1/60);
    if(!firstFan&&g.bullets.some(b=>b.bossVolley))firstFan=(i+1)/60;
    g.updateBullets(1/60);
  }
  assert(e.special?.endsWith('Wind')&&e.castSkill===e.def.encounter.skill,id+' unable to close from '+start);
  report.orbits.push({id,start,firstFan,skill:e.castSkill,castDistance:Math.hypot(e.x-p.x,e.y-p.y),hpLoss:hp-p.hp});
}
console.log(JSON.stringify(report,null,2));
