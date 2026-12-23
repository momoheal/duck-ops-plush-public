// Run from three-game: node scripts/probe-royal-command.mjs
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../',import.meta.url));
const {outputFiles}=await build({stdin:{resolveDir:root,sourcefile:'royal-command.ts',contents:`
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {Game} from './src/game/game';
import {tickBossLink} from './src/game/boss-links';
import {BossChoreography} from './src/game/boss-choreography';
import {samplePlushBoss} from './src/game/plush-boss-rig';

const g=new Game({play(){},beep(){}},{touchMode:false,held:new Set(),consume:()=>false});
g.startRaid('assault',false,'mausoleum','duck',undefined,undefined,[],[]);
g.activeVehicle=null;
const choreo=new BossChoreography();
let casts=0, held=0, maxError=0, maxRecovery=0, maxExtension=0;
const loc=j=>new Vector3().setFromMatrixPosition(j.matrixWorld);
const up=new Vector3(0,1,0);
for(const phase of [0,1])for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  for(const dist of [49,65,80,100,130,165,252,phase?425:330]){
    const e=g.spawnEnemy('duckKing',1750,850);
    Object.assign(e,{phase,aim:a,walk:0,canSee:true,honkCd:0,chargeCd:0,vx:0,vy:0});
    Object.assign(g.player,{x:e.x+dist*Math.cos(a),y:e.y+dist*Math.sin(a),dead:false,hp:180,rootT:0});
    const scale=e.r*1.2, jx=1, jy=-1;
    const wind=e.def.encounter.phases[phase].windup;
    let t=0;
    const sample=()=>samplePlushBoss(e,choreo.sample(e,t,1/60,wind),e.aim,0,t,1.73,scale,jx,jy);
    const rig=sample(), limb=rig.sides[1];
    assert(!rig.king.commanding);
    const normal=loc(limb.tip);
    g.prepareBossSkill(e,0,dist,a);
    assert.equal(e.castSkill,'royalBind');
    assert.equal(e.special,'newWind');
    assert.equal(e.specialT,wind);
    const mark={...e.marks[0]};
    // A dodging target and re-aiming AI must not bend the cast off its seal.
    g.player.x+=120;
    g.player.y+=120;
    e.aim+=1.3;
    const aimAt=new Vector3((mark.x-e.x-jx)/scale,.55,(mark.y-e.y-jy)/scale);
    const check=()=>{
      sample();
      assert(rig.king.commanding);
      const grip=loc(limb.tip);
      assert(Math.abs(loc(limb.upper).distanceTo(loc(limb.fore))-.66)<1e-6);
      assert(Math.abs(loc(limb.fore).distanceTo(grip)-.69)<1e-6);
      const dir=up.clone().applyQuaternion(limb.tip.turn);
      const diff=aimAt.clone().sub(grip);
      assert(diff.dot(dir)>0);
      const error=diff.cross(dir).length()*scale;
      maxError=Math.max(error,maxError);
      assert(error<1e-5,'off mark: '+error+' at '+dist+' angle '+a);
      let garnet=0;
      rig.sew((joint,shape,x,y,h,w,z,d,color)=>{
        if(color!=='#ff4779')return;
        assert.equal(joint,limb.tip);
        const gem=joint.place(new Vector3(),x,y,h);
        assert(gem.distanceTo(grip.clone().addScaledVector(dir,1.52))<1e-6);
        garnet++;
      },'#123','#456');
      assert.equal(garnet,1);
      held++;
    };
    for(const p of [.29,.67,.84,.995]){
      g.updateSpecial(e,wind*p-t,dist,a);t=wind*p;
      if(p===.29){
        sample();
        assert(loc(limb.tip).y>normal.y+.35);
      } else {
        check();
        if(dist===252)maxExtension=Math.max(maxExtension,loc(limb.tip).distanceTo(normal));
      }
    }
    g.updateSpecial(e,e.specialT+.0001,dist,a);
    assert.equal(e.link?.id,'duckKing');
    check();
    tickBossLink(g,e,.16);t+=.16;
    check();
    tickBossLink(g,e,.72);t+=.72;
    sample();
    assert(!rig.king.commanding);
    const angle=up.clone().applyQuaternion(limb.tip.turn).angleTo(up);
    maxRecovery=Math.max(maxRecovery,angle);
    assert(angle<.3);
    casts++;
  }
}
console.log({casts,held,maxError,maxRecovery,maxExtension});
`,loader:'ts'},platform:'node',bundle:true,write:false,format:'cjs'});
new Function('require',outputFiles[0].text)(createRequire(import.meta.url));

