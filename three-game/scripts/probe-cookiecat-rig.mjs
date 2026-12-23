// Run from three-game: node scripts/probe-cookiecat-rig.mjs
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const {outputFiles}=await build({stdin:{resolveDir:root,sourcefile:'rig-check.ts',contents:`
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {Game} from './src/game/game';
import {CAT_BAIT_R, CAT_GIFT_R, cancelCookieCat, catVisible} from './src/game/cookie-cat-fight';
import {bossReadCue} from './src/game/boss-readability';
import {CookieCatRig} from './src/game/cookie-cat-rig';
const sounds=[];
const game=new Game({play(name){sounds.push(name)},beep(){}},{touchMode:false,held:new Set(),consume:()=>false});
game.startRaid('assault',false,'bedroom','duck',undefined,undefined,[],[]);
const cat=game.enemies.find(e=>e.type==='cookieCat');
assert.ok(cat,'bedroom must spawn the boss');
const rig=new CookieCatRig();
let bones=0, stamps=0, frames=0;
const point=b=>new Vector3().setFromMatrixPosition(b.matrixWorld);
const check=(r,e,t)=>{
  const before=[e.x,e.y,e.aim,e.hp,e.r,e.special,e.specialT,e.castCount,e.castSkill,e.phase,e.skillPhase,e.catFight?.step,e.catFight?.elapsed];
  r.pose(e,t);
  r.draw(e,(_shape,x,y,z,w,h,d,_col,q)=>{
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.abs(q.length()-1)<1e-6);
    stamps++;
  });
  frames++;
  assert.deepEqual([e.x,e.y,e.aim,e.hp,e.r,e.special,e.specialT,e.castCount,e.castSkill,e.phase,e.skillPhase,e.catFight?.step,e.catFight?.elapsed],before);
};
rig.root.traverse(b=>{assert.ok(b.isBone);bones++});
assert.equal(bones,28);
for(const leg of rig.legs) assert.equal(leg.paw.parent.parent,leg.upper);
assert.equal(rig.tail[7].parent,rig.tail[6]);
const idle={...cat,aim:0,special:null};
check(rig,idle,0);
const head=point(rig.head),tail=point(rig.tail[7]),paw=point(rig.legs[0].paw);
check(rig,idle,.35);
assert.ok(point(rig.head).distanceTo(head)>.5);
assert.ok(point(rig.tail[7]).distanceTo(tail)>6);
assert.ok(point(rig.legs[0].paw).distanceTo(paw)<1e-6);
let worst=0,contacts=0;
for(const hz of [30,60,120]) for(const yaw of [0,.87,2.4]) {
  const r=new CookieCatRig(),e={...idle,aim:yaw};
  const previous=[null,null,null,null],lifted=[0,0,0,0];
  for(let i=0;i<hz*2;i++) {
    e.x+=Math.cos(yaw)*114/hz;e.y+=Math.sin(yaw)*114/hz;
    check(r,e,i/hz);
    r.legs.forEach((leg,n)=>{
      const pos=point(leg.paw).add(new Vector3(e.x,0,e.y));
      if(leg.onGround){
        if(previous[n]) {
          worst=Math.max(worst,previous[n].distanceTo(pos),Math.abs(pos.y-10.5));
          contacts++;
        }
        previous[n]=pos;
      } else {
        previous[n]=null;
        if(pos.y>15) lifted[n]++;
      }
    });
  }
  assert.ok(lifted.every(n=>n>4));
}
console.log({bones,contacts,maxContactDrift:worst});
assert.ok(worst<1e-5,'planted paw slid');
const p=game.player;
game.enemies=[cat];
game.dialogue.introPending=()=>false;
let t=0;
const oldHurt=game.damagePlayer.bind(game);
const hurt=[];
game.damagePlayer=(dmg,x,y,boss)=>{hurt.push(dmg);oldHurt(dmg,x,y,boss);};
const countOf=(phase,skill)=>cat.def.encounter.phaseCycles[phase].indexOf(skill);
function init(phase,skill,x,y,a,dist=120){
  const count=countOf(phase,skill);
  assert.ok(count>=0,skill);
  Object.assign(cat,{x,y,homeX:x,homeY:y,phase,skillPhase:phase,castCount:count,
    vx:0,vy:0,kvx:0,kvy:0,aim:a,canSee:true,losT:999,visA:1,
    special:null,catFight:undefined,castSkill:null,link:undefined,honkCd:0,chargeCd:0,stunT:0,state:'engage',hp:2160,armor:0});
  Object.assign(p,{x:x+Math.cos(a)*dist,y:y+Math.sin(a)*dist,rollT:0,hp:200,armor:0,dead:false});
  game.prepareBossSkill(cat,0,dist,a);
  assert.ok(cat.catFight);
  assert.equal(cat.special,null);
  assert.equal(cat.castSkill,null);
  return cat.catFight;
}
function tick(seconds,rig){
  const n=Math.ceil(seconds/0.02), dt=seconds/n;
  for(let i=0;i<n;i++){
    game.updateEnemy(cat,dt);
    if(rig)check(rig,cat,t+=dt);
  }
}
for(const phase of [0,1]){
  for(const dodge of [false,true]){
    const r=new CookieCatRig(), s=init(phase,'cookieBox',1285,690,Math.PI), before=hurt.length;
    assert.equal(s.move,'box');
    assert.ok(s.decoys.length,'painted decoy gift exists');
    assert.equal(bossReadCue('bedroom',cat,true).beat,'wind');
    tick(s.duration-.12,r);
    assert.ok(!catVisible(cat));
    assert.equal(bossReadCue('bedroom',cat,false).beat,'soon');
    if(dodge) Object.assign(p,{x:cat.x+111,y:cat.y});
    tick(.14,r);assert.equal(s.step,'act');
    assert.ok(catVisible(cat)&&point(r.legs[1].paw).y>24);
    assert.equal(hurt.length-before,dodge?0:1);
    tick(.28,r);assert.equal(hurt.length-before,dodge?0:1);
    tick(.7,r);assert.ok(!cat.catFight);
    assert.equal(cat.castCount,countOf(phase,'cookieBox')+1);
  }
  for(const dodge of [false,true]) {
    const r=new CookieCatRig(), s=init(phase,'cookieSwipe',1285,690,0,75), before=hurt.length;
    assert.equal(s.move,'swipe');
    tick(s.duration-.04,r);
    assert.ok(point(r.legs[1].paw).y>26);
    if(dodge)p.rollT=.22;
    tick(.25,r);
    assert.equal(hurt.length-before,dodge?0:1);
    if(!dodge)assert.equal(hurt.at(-1),phase?28:24);
  }
  for(const dodge of [false,true]) {
    const r=new CookieCatRig(),s=init(phase,'cookiePounce',1285,690,0,239), before=hurt.length;
    assert.equal(s.move,'pounce');
    tick(s.duration-.08,r);
    if(dodge)p.y+=89;
    tick(.21,r);
    assert.equal(s.step,'act');
    assert.ok(point(r.root).y>66,'pelvis must leave floor');
    assert.ok(cat.x>1340);
    tick(.35,r);
    assert.equal(hurt.length-before,dodge?0:1);
    if(!dodge)assert.equal(hurt.at(-1),phase?39:33);
    assert.ok(cat.x<=1285+s.range && cat.y===690,'pounce follows the committed line');
    assert.ok(game.squadSpace(cat.x,cat.y,cat.r),'pounce ends in open space');
  }
  for(const dodge of [false,true]){
    const r=new CookieCatRig(),s=init(phase,'cookieVolley',1285,690,0,258),before=hurt.length;
    assert.equal(s.move,'volley');assert.equal(s.step,'act');
    assert.equal(s.cookies.length,phase?7:5);
    if(dodge)p.y+=120;
    tick(.25,r);
    assert.equal(hurt.length,before,'no instant or invisible hits');
    assert.ok(s.cookies.every(b=>b.x>1340));
    if(dodge)p.rollT=2;
    tick(.73,r);
    assert.equal(hurt.length-before,dodge?0:1);
    if(!dodge)assert.equal(hurt.at(-1),phase?22:18);
    assert.ok(cat.x>1340,'chase before volley ends');
  }
  // Aim directly through the open gift's intact back wall. Cached vision
  // must not allow a cookie through it, even at low simulation frequency.
  {
    const s=init(phase,'cookieVolley',930,704,0,375),before=hurt.length;
    assert.ok(s.cookies.some(b=>b.dy===0));
    assert.ok(!game.grid.los(cat.x,cat.y,p.x,p.y,1));
    game.updateEnemy(cat,.65);
    assert.ok(!s.cookies.some(b=>b.dy===0),'forward cookie stopped at cover');
    tick(1.18);
    assert.equal(hurt.length,before);
  }
  // Vehicles are not an invulnerability toggle. Parked ones are solid,
  // while the occupied one must absorb exactly one impact instead of the duck.
  for(const v of game.vehicles){
    const old={x:v.x,y:v.y,hp:v.hp};
    for(const [skill,dist,dmg] of [['cookiePounce',239,phase?39:33],
      ['cookieSwipe',94,phase?28:24],['cookieVolley',255,phase?22:18],['cookieToy',208,phase?52:44]]) {
      Object.assign(v,{x:1220+dist,y:671,hp:old.hp});
      game.activeVehicle=v;
      const s=init(phase,skill,1220,671,0,dist);
      for(let i=0;i<180 && cat.catFight===s;i++)game.updateEnemy(cat,.02);
      assert.ok(cat.catFight!==s,skill+' finished');
      assert.equal(v.hp,old.hp-dmg,skill+' -> '+v.kind+' ('+s.move+')');
      assert.equal(p.hp,200);
      game.activeVehicle=null;
    }
    Object.assign(v,old);
    const s=init(phase,'cookiePounce',1220,671,0,277);
    assert.equal(s.move,'pounce');
    // Dynamic cover entering during the wind-up cancels travel, not just damage.
    Object.assign(v,{x:1360,y:671});
    tick(.96);
    assert.ok(cat.x<1290 && !s.hit && p.hp===200,'parked vehicle blocks the pounce');
    Object.assign(v,old);
  }
  // Horizontal slide is clear at first; move laterally to stay out of its swept hitbox.
  for(const dodge of [false,true]){
    const r=new CookieCatRig(),s=init(phase,'cookieToy',1285,690,0), before=hurt.length;
    assert.equal(s.move,'toy');
    assert.ok(s.range<440,'room cover clips the slide before max distance');
    assert.ok(!game.squadSpace(s.x+s.range+7,s.y,CAT_GIFT_R));
    if(dodge)p.y+=70;
    tick(s.duration+.04,r);
    assert.equal(s.step,'act');
    tick(.65,r);
    assert.equal(hurt.length-before,dodge?0:1);
    tick(.8,r);
    assert.equal(hurt.length-before,dodge?0:1);
    assert.equal(s.slide,s.range);
    assert.equal(cat.castCount,countOf(phase,'cookieToy')+1);
  }
  const r=new CookieCatRig(),s=init(phase,'cookieTreat',1285,690,Math.PI);
  assert.equal(s.move,'treat');
  assert.equal(s.step,'lure');
  assert.ok(s.decoys.length);
  Object.assign(p,s.decoys[0]);
  tick(.24,r); assert.equal(s.step,'lure');
  const beforeHurt=hurt.length, beforeHp=cat.hp, start={x:cat.x,y:cat.y};
  Object.assign(p,{x:s.x+CAT_BAIT_R*.7,y:s.y});
  tick(.16,r);
  assert.equal(s.step,'approach');
  tick(.75,r);
  assert.equal(s.step,'counter');
  assert.ok(Math.hypot(cat.x-start.x,cat.y-start.y)>45,'cat walked to its food');
  assert.ok(r.jaw.rotation.z<-.1 && r.head.rotation.z<-.15);
  assert.equal(bossReadCue('bedroom',cat,true).beat,'counter');
  assert.equal(hurt.length,beforeHurt);
  game.damageEnemy(cat,20,0,0,false,cat.x,cat.y);
  assert.equal(beforeHp-cat.hp,30,'real 1.5x vulnerability');
  tick(s.duration+.05,r);
  assert.equal(cat.castCount,countOf(phase,'cookieTreat')+1);
  assert.ok(!cat.catFight);
  const failed=init(phase,'cookieTreat',1285,690,Math.PI);
  const old={x:cat.x,y:cat.y};
  Object.assign(p,{x:cat.x+135,y:cat.y+50});
  tick(failed.duration+.05,r);
  assert.ok(!cat.catFight);
  assert.ok(Math.hypot(cat.x-old.x,cat.y-old.y)<3,'no automatic walking without opt-in');
  init(phase,'cookieBox',1285,690,Math.PI);
  cancelCookieCat(cat);
  assert.ok(!cat.catFight);
}
for(const s of ['catBoxWind','catBoxSnap','catToyWind','catToySlide','catTreatBell','catNibble','catSpring','catSwipe','catLand','catVolley']) assert.ok(sounds.includes(s),s);
for(const s of ['honk','quack','alarm']) assert.ok(!sounds.includes(s),s);
console.log('PASS: articulated cat, world-space paw planting, two unique attack cycles; real hit, dodge, clipped slide, bait, timeout, counter, swipe, pounce, volley and sound routing.',{frames,stamps});
`},bundle:true,write:false,platform:'node',format:'esm',define:{'import.meta.env':'{}'},loader:{'.webp':'dataurl'}});
try { await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64')); }
catch(err) { console.error(err.message,err.stack?.match(/:\d+:\d+\)/)?.[0]); process.exitCode=1; }

