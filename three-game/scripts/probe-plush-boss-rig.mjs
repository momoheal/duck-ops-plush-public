// Run from three-game: node scripts/probe-plush-boss-rig.mjs
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const {outputFiles}=await build({stdin:{resolveDir:root,sourcefile:'rig-smoke.ts',contents:`
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {Game} from './src/game/game';
import {ENEMIES} from './src/game/data';
import {BossChoreography} from './src/game/boss-choreography';
import {samplePlushBoss} from './src/game/plush-boss-rig';

const game=new Game({play(){},beep(){}},{touchMode:false,held:new Set(),consume:()=>false});
game.startRaid('assault',false,'playland','duck',undefined,undefined,[],[]);
const actors=Object.values(ENEMIES).filter(d=>d.boss&&d.id!=='cookieCat');
const choreo=new BossChoreography();
const loc=(j)=>new Vector3().setFromMatrixPosition(j.matrixWorld);
let stamps=0,frames=0;
for(const d of actors){
  const e=game.spawnEnemy(d.id,2510,980);
  const ph=d.encounter.phases[0];
  const see=(time)=>{
    const pose=choreo.sample(e,time,1/60,ph.windup);
    assert.ok(pose,d.id);
    const rig=samplePlushBoss(e,pose,e.aim,e.walk,time,d.id==='teddyBear'?2.2:1.8);
    for(const joint of rig.joints){
      assert(joint.isBone);
      assert(joint.matrixWorld.elements.every(Number.isFinite));
      assert(Math.abs(joint.turn.length()-1)<1e-6);
    }
    const v=new Vector3();
    rig.sew((joint,shape,x,y,h,w,z,b)=>{
      joint.place(v,x,y,h);
      assert.ok([v.x,v.y,v.z,w,z,b].every(Number.isFinite));
      stamps++;
    },'#456','#abc');
    frames++;
    return rig;
  };
  Object.assign(e,{aim:.6,walk:0,flash:0,vy:0,vx:0});
  const rig=see(0),arm=rig.sides[0],opposite=rig.sides[1];
  assert.equal(rig.joints.length,16);
  assert.equal(arm.tip.parent.parent,arm.upper);
  assert.equal(arm.foot.parent.parent,arm.hip);
  const head=rig.head.quaternion.clone(),shoulder=arm.upper.quaternion.clone();
  const wrist=arm.tip.quaternion.clone(),elbow=arm.fore.quaternion.clone(),foot=loc(arm.foot);
  const right=loc(opposite.foot);
  for(let i=1;i<=30;i++) assert.equal(see(i/60),rig);
  assert.ok(loc(arm.foot).distanceTo(foot)<1e-6,'idle sole slipped');
  assert.ok(rig.head.quaternion.angleTo(head)>.002,'head frozen '+d.id);
  Object.assign(e,{vx:115,vy:25});
  let steps=0, fore=0, tips=0, opposing=0;
  for(let i=1;i<=120;i++){
    e.walk=i*.1;
    see((i+30)/60);
    steps=Math.max(steps,loc(arm.foot).distanceTo(foot));
    opposing=Math.max(opposing,loc(opposite.foot).distanceTo(right));
    fore=Math.max(fore,arm.fore.quaternion.angleTo(elbow));
    tips=Math.max(tips,arm.tip.quaternion.angleTo(wrist));
  }
  assert.ok(steps>.24&&opposing>.24&&fore>.12&&tips>.089,d.id+' no gait/wing');
  Object.assign(e,{vx:0,vy:0,special:'honkWind',specialT:ph.windup,castSkill:d.encounter.skill});
  for(let i=1;i<=50;i++){
    e.specialT=ph.windup*(1-i/51);
    see((i+150)/60);
  }
  const wind=arm.upper.quaternion.angleTo(shoulder);
  assert.ok(wind>.1,d.id+' no anticipation');
  const old=loc(arm.tip);
  Object.assign(e,{special:null,specialT:0,castSkill:null});
  for(let i=1;i<=30;i++)see((i+200)/60);
  assert.ok(loc(arm.tip).distanceTo(old)>.12,d.id+' no recovery');
  console.log(d.id,'stride',steps.toFixed(3),'wind rad',wind.toFixed(3),'elbow rad',fore.toFixed(3));
  if(d.id==='teddyBear'){
    e.aim=0;
    e.teddyPounce={stage:'wind',duration:1,t:1,x:280,y:120,sx:0,sy:0,r:90};
    see(5);const load=loc(arm.tip),headLow=loc(rig.head);
    e.teddyPounce.stage='air';e.teddyPounce.t=.5;
    see(5.13);const air=loc(arm.tip);
    assert.ok(loc(rig.head).y-headLow.y>1.2&&air.x>load.x+.6&&air.y>load.y+1.2);
    e.teddyPounce.stage='recover';e.teddyPounce.t=.06;
    see(5.28);
    assert.ok(loc(arm.foot).y<.14&&loc(arm.tip).y<air.y-1);
    console.log('pounce paw wind/air/land',load.toArray(),air.toArray(),loc(arm.tip).toArray());
  }
}
console.log({bosses:actors.length,frames,stamps});
`,loader:'ts'},platform:'node',bundle:true,write:false,format:'cjs'});
new Function('require', outputFiles[0].text)((await import('node:module')).createRequire(import.meta.url));

