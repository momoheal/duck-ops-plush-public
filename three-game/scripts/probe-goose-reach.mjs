// Run from three-game: node scripts/probe-goose-reach.mjs
// Compare real rendered socket transforms against the skeleton, not constants.
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../',import.meta.url));
const {outputFiles}=await build({stdin:{resolveDir:root,sourcefile:'goose-probe.ts',contents:`
import assert from 'node:assert/strict';
import {Euler,Vector3} from 'three';
import {Game} from './src/game/game';
import {BossChoreography} from './src/game/boss-choreography';
import {samplePlushBoss} from './src/game/plush-boss-rig';
import {poseGoose} from './src/game/goose-reach';
import {buildGunModel} from './src/game/gun-models';

const game=new Game({play(){},beep(){}},{touchMode:false,held:new Set(),consume:()=>false});
game.startRaid('assault',false,'playland','duck',undefined,undefined,[],[]);
const e=game.spawnEnemy('goose',2730,970,'engage');
assert.equal(e.weapon.id,'chicago');
const choreo=new BossChoreography();
const {group}=buildGunModel(e.weapon.id);
group.updateMatrixWorld(true);
const socket=['front','rear'].map(name=>group.getObjectByName('boss-palm-'+name).getWorldPosition(new Vector3()));
const loc=j=>new Vector3().setFromMatrixPosition(j.matrixWorld);
let frames=0,stamps=0,maxDrift=0,contacts=0,maxFlare=0,minStep=Infinity,maxStep=-Infinity;
function sample(yaw=0,lag=0,now=frames/60){
  const phase=e.def.encounter.phases[e.skillPhase];
  e.aim=yaw+lag;
  const pose=choreo.sample(e,now,1/60,phase.windup);
  const rig=samplePlushBoss(e,pose,yaw,e.walk,now,1.64);
  const carry=poseGoose(rig,e,yaw,e.aim,e.walk,now);
  assert.equal(rig.joints.length,16);
  for(const joint of rig.joints){
    assert(joint.matrixWorld.elements.every(Number.isFinite));
    assert(Math.abs(joint.turn.length()-1)<1e-6);
  }
  const rot=new Euler(0,-carry.yaw,carry.elevation);
  for(const [i,arm] of rig.sides.entries()){
    if(i===0 && e.special==='honkWind')continue; // The conductor releases this mitten.
    const socketWorld=socket[i].clone().multiplyScalar(carry.scale).applyEuler(rot).add(carry.origin);
    maxDrift=Math.max(maxDrift,loc(arm.tip).distanceTo(socketWorld));
    contacts++;
  }
  const point=new Vector3();
  carry.sew((joint,shape,x,y,h,w,z,b)=>{
    joint.place(point,x,y,h);
    assert.ok([point.x,point.y,point.z,w,z,b].every(Number.isFinite)&&w>0&&z>0&&b>0);
    stamps++;
  });
  const left=rig.sides[0],right=rig.sides[1];
  minStep=Math.min(minStep,loc(left.foot).y);
  maxStep=Math.max(maxStep,loc(left.foot).y);
  maxFlare=Math.max(maxFlare,loc(left.tip).distanceTo(loc(right.tip)));
  frames++;
  return {hand:loc(right.tip).x,lead:loc(left.tip),height:loc(left.foot).y};
}
Object.assign(e,{vx:0,vy:0,walk:0,kick:0,special:null});
const idle=sample();
e.kick=e.weapon.kick*.8; const impact=sample(0,0,0);
assert.ok(idle.hand-impact.hand>.06);
e.kick=0;
for(let i=0;i<360;i++){
  const yaw=i*Math.PI/90;
  Object.assign(e,{vx:110*Math.cos(yaw),vy:110*Math.sin(yaw),walk:.114*i,
    kick:i%15===0?e.weapon.kick*.8:e.kick*.78});
  sample(yaw,.18*Math.sin(i*.04));
}
assert.ok(maxStep-minStep>.18);
Object.assign(e,{vx:0,vy:0,kick:0,special:'honkWind',castSkill:'quake'});
const beats=[];
for(const phase of [0,1]){
  e.skillPhase=e.phase=phase;
  for(const echo of [0,1,2]){
    e.echo=echo;
    const duration=echo?.45:e.def.encounter.phases[phase].windup;
    let peak=0;
    for(let i=0;i<90;i++){
      e.specialT=duration*(1-i/90);
      const result=sample(0);
      peak=Math.max(peak,result.lead.y);
    }
    assert(peak>idle.lead.y+.75);
    beats.push(+peak.toFixed(3));
  }
}
e.special=null; const rested=sample();
assert(Math.abs(rested.lead.y-idle.lead.y)<.15);
assert(maxFlare>2.75);
assert(maxDrift<1e-6);
console.log({frames,stamps,contacts,maxDrift,stepRange:maxStep-minStep,maxFlare,
  recoilX:idle.hand-impact.hand,idleHand:idle.lead.y,offwingPeaks:beats});
`,loader:'ts'},platform:'node',bundle:true,write:false,format:'cjs'});
new Function('require',outputFiles[0].text)(createRequire(import.meta.url));

