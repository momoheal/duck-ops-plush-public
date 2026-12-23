import { Euler, Quaternion, Vector3 } from 'three';
import type { Enemy } from './game';
import type { PlushBossRig } from './plush-boss-rig';

const axis = new Vector3(1,0,0);
const sat = (x:number) => Math.min(1,Math.max(0,x));
const ease = (x:number) => { const u=sat(x); return u*u*(3-2*u); };

// Put the sleeves on the existing shoulder / elbow / wrist chains. Work in
// the actor's unscaled space, then let the same root turn the prop and bones.
class GooseReach {
  readonly scale=.66;
  readonly origin=new Vector3();
  yaw=0;
  elevation=0;
  private readonly angles=new Euler();
  private readonly prop=new Quaternion();
  private readonly raised=new Quaternion();
  private readonly a=new Quaternion();
  private readonly b=new Quaternion();
  private readonly shoulder=new Vector3();
  private readonly elbow=new Vector3();
  private readonly wrist=new Vector3();
  private readonly wing=new Vector3();
  private readonly segment=new Vector3();
  private fan=0;

  constructor(private readonly rig:PlushBossRig){}

  pose(e:Enemy,yaw:number,aim:number,walk:number,now:number){
    const rig=this.rig;
    const speed=sat(Math.hypot(e.vx,e.vy)/100);
    const heading=Math.atan2(e.vy,e.vx)-yaw;
    const step=Math.sin(walk)*speed;
    const kick=sat(e.kick/6);
    const rest=Math.sin(now*3.4)*(1-speed);
    const quake=e.special==='honkWind' && e.castSkill==='quake';
    const echo=e.echo??0;
    const duration=echo?.45:(e.def.encounter?.phases[e.skillPhase].windup??1.25);
    const beat=quake ? sat(1-e.specialT/duration) : 0;
    // The conductor calls for silence. Keep the offwing free between beats
    // and let it rejoin the prop on the last downbeat.
    const open=quake?(echo?1:ease(beat*2.8))*(echo>=2?ease((1-beat)*3.4):1):0;
    const up=quake?ease(beat*1.85)*ease((1-beat)*3.9):0;
    this.fan=open;
    const crouch=open-up;
    rig.chest.position.x+=.12*speed-.16*kick-.17*up+.11*crouch;
    rig.chest.position.y+=.05*up-.12*crouch;
    rig.chest.rotation.x+=.13*up-.045*kick;
    rig.chest.rotation.y+=.16+.12*up;
    rig.chest.rotation.z+=.18*up-.14*crouch+.09*kick;
    rig.head.rotation.y-=.16+.10*up;
    rig.head.rotation.z+=.08*up-.09*kick;

    // The game model and both mitten sockets use exactly the same transform.
    // Compress the coat on impact and open the elbows, not a sliding torso stamp.
    const delta=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw));
    const turn=delta + .54*open;
    this.yaw=yaw+turn;
    this.elevation=-.09-.10*speed+.075*step+.26*kick+.047*rest+.56*up;
    this.prop.setFromEuler(this.angles.set(0,-turn,this.elevation));
    this.origin.set(1.48+.15*speed+.065*step-.31*kick-.53*open,
      1.18+.045*rest-.1*speed+.085*Math.cos(walk)*speed+.12*kick+.19*up-.15*crouch,
      .49+.045*step+.68*open);
    this.raised.setFromEuler(this.angles.set(-.4,.97,.12+.90*up));
    for(const side of rig.sides){
      const {s,upper,fore,tip,hip}=side;
      const stride=s*step*.34;
      const lift=Math.max(0,-s*Math.cos(walk))*speed;
      const stomp=(echo===1?s>0:s<0)?up:0;
      hip.position.set(-.02-.14*s,.71,.50*s);
      side.step(stride*Math.cos(heading)+.16*stomp,.77*stride*Math.sin(heading)+s*(.065+.09*open),
        .09+.23*lift+.345*stomp,.23*lift+.39*stomp);

      upper.position.set(.19,.28,s*.67);
      this.shoulder.copy(upper.position).applyQuaternion(rig.chest.quaternion).add(rig.chest.position);
      if(s>0)this.wrist.set(-.62,-.31,0);
      else this.wrist.set(.94,-.24,0);
      this.wrist.multiplyScalar(this.scale).applyQuaternion(this.prop).add(this.origin);
      if(s<0){
        this.wing.set(.85-.15*up,1.04+1.1*up,-1.97+.23*up);
        this.wrist.lerp(this.wing,open);
        this.wrist.x+=Math.sin(Math.PI*open)*.35;
      }
      this.elbow.lerpVectors(this.shoulder,this.wrist,.50);
      this.elbow.z+=s*(.48+.16*kick-.19*open);
      this.elbow.y-=.18+.07*speed+.09*open;
      this.elbow.x+=s>0?-.15:.045;

      const v=this.segment.subVectors(this.elbow,this.shoulder);
      fore.position.set(v.length(),0,0);
      this.a.setFromUnitVectors(axis,v.normalize());
      upper.quaternion.copy(rig.chest.quaternion).invert().multiply(this.a);
      v.subVectors(this.wrist,this.elbow);
      tip.position.set(v.length(),0,0);
      this.b.setFromUnitVectors(axis,v.normalize());
      fore.quaternion.copy(this.a).invert().multiply(this.b);
      tip.quaternion.copy(this.b).invert().multiply(this.prop);
      if(s<0 && open>0)tip.quaternion.slerp(this.b.invert().multiply(this.raised),open);
    }
    this.origin.applyQuaternion(rig.root.quaternion);
    rig.root.updateMatrixWorld(true);
    for(const joint of rig.joints)joint.finish();
    return this;
  }

  sew(draw:Parameters<PlushBossRig['sew']>[0]){
    for(const {s,knee,upper,fore,tip} of this.rig.sides){
      const a=upper.bind,b=fore.bind,c=tip.bind;
      const coat=fore.position.x, cuff=tip.position.x;
      const spread=s<0?this.fan:0;
      draw(knee,'smooth',-.04,.42*s,.29,.30,.45,.31,'#d58b43');
      draw(upper,'heroFur',a.x+coat*.41,a.z,a.y,coat+.52,.64,.58,'#345442');
      draw(upper,'smooth',a.x+coat*.82,a.z,a.y,coat*.62+.19,.49,.51,'#294335');
      draw(fore,'heroFur',b.x+cuff*.41,b.z,b.y,cuff+.31,.49,.50,'#365644');
      draw(fore,'smooth',b.x+cuff*.68,b.z,b.y,.245,.51,.51,'#21392f');
      draw(fore,'smooth',b.x+cuff*.73,b.z,b.y,.10,.53,.53,'#e1b457');
      draw(fore,'smooth',b.x+cuff*.73+.075,b.z,b.y,.045,.478,.475,'#ffc86c');
      draw(tip,'heroFur',c.x,c.z,c.y,.42,.39,.43,'#f5e8c9');
      for(const n of [-1,0,1]){
        draw(tip,'smooth',c.x+.08+.21*spread-.038*Math.abs(n),c.z+n*(.116+.089*spread),
          c.y+.015+.047*spread,.302+.32*spread,.256,.172,'#fff5d7',n*(.13+.33*spread),.15*spread);
      }
    }
  }
}

const reaches=new WeakMap<PlushBossRig,GooseReach>();
export function poseGoose(rig:PlushBossRig,e:Enemy,yaw:number,aim:number,walk:number,now:number){
  let reach=reaches.get(rig);
  if(!reach){ reach=new GooseReach(rig); reaches.set(rig,reach); }
  return reach.pose(e,yaw,aim,walk,now);
}

