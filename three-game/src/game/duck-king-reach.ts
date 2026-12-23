import { Euler, Quaternion, Vector3 } from 'three';
import type { Enemy } from './game';
import type { BossJoint, PlushBossRig, Sew } from './plush-boss-rig';

const smooth = (x:number) => { const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t); };
const forward=new Vector3(1,0,0), up=new Vector3(0,1,0);
const sleeve=.66, forearm=.69;

// All vectors here are in the king's local frame (forward X, up Y, right Z).
// The staff is sewn to the right mitten, not placed as a second world prop.
export class RoyalReach {
  commanding=false;
  private readonly euler=new Euler(0,0,0,'YXZ');
  private readonly arm=new Quaternion();
  private readonly elbow=new Quaternion();
  private readonly baton=new Quaternion();
  private readonly line=new Quaternion();
  private readonly grip=new Vector3();
  private readonly v=new Vector3();
  private shine=0;

  pose(rig:PlushBossRig,e:Enemy,yaw:number,walk:number,now:number,scale:number,jx:number,jy:number) {
    const winding=e.special==='newWind'&&e.castSkill==='royalBind';
    const seal=e.link?.id==='duckKing'?e.link:undefined;
    // Do not chase a player who has already dodged. The purple mark and the
    // resulting green seal both carry the committed world-space coordinates.
    const mark=winding?e.marks[0]:seal?.buttons[0];
    const progress=winding?1-e.specialT/(e.def.encounter?.phases[e.skillPhase].windup??1):0;
    const release=seal?1-smooth((seal.age-.17)/.55):0;
    const point=winding?smooth((progress-.31)/.35):release;
    const brace=winding?smooth(progress/.31):release;
    const lift=brace-point;
    this.commanding=winding||release>.12;
    this.shine=point;
    const idle=1-brace;
    const stride=Math.min(1,Math.hypot(e.vx,e.vy)/95);
    const sway=(.16*Math.sin(walk)*stride+.04*Math.sin(now*2.4))*idle;
    const dx=mark?(mark.x-e.x-jx)/scale:0, dz=mark?(mark.y-e.y-jy)/scale:0;
    const offset=Math.atan2(dz,dx)-yaw;
    const facing=mark?yaw+Math.atan2(Math.sin(offset),Math.cos(offset))*brace:yaw;
    const left=rig.sides[0], right=rig.sides[1];
    const {upper,fore,tip}=right;

    if(brace>0){
      // Plant the leading foot, rock back first, then drive the shoulder.
      // Open the free wing like a counterweight; the crown follows the gaze.
      rig.root.rotation.y=-facing;
      rig.chest.position.multiplyScalar(idle);
      rig.chest.position.x+=-.16*lift+.21*point;
      rig.chest.position.y+=.85*lift+.69*point;
      rig.chest.position.z+=-.09*lift+.065*point;
      rig.chest.rotation.set(rig.chest.rotation.x*idle-.14*lift+.10*point,
        rig.chest.rotation.y*idle-.29*lift+.28*point,rig.chest.rotation.z*idle+.16*lift-.24*point);
      rig.neck.rotation.y=rig.neck.rotation.y*idle+.17*lift-.18*point;
      rig.head.rotation.y=rig.head.rotation.y*idle+.12*lift-.10*point;
      rig.head.rotation.z=rig.head.rotation.z*idle+.09*lift-.047*point;
      left.upper.rotation.y=left.upper.rotation.y*idle-.75*lift-1.21*point;
      left.upper.rotation.z=left.upper.rotation.z*idle-.17*lift-.61*point;
      left.fore.rotation.z=left.fore.rotation.z*idle-.16*point;
      left.tip.rotation.x+=.41*point;
      for(const side of rig.sides) {
        const s=side.s, pace=Math.sin(walk)*stride*.3*s*idle;
        const angle=Math.atan2(e.vy,e.vx)-yaw;
        const rise=Math.max(0,-s*Math.cos(walk))*stride*idle;
        side.step(pace*Math.cos(angle)+s*.215*brace,pace*Math.sin(angle)*.76+s*.16*brace,
          .09+.22*rise+.12*lift*point,.24*rise);
      }
    }

    // Solve each segment relative to its actual parent. The arm folds up at
    // the side and uncoils through the elbow. Only the wrist aims the jewel.
    upper.position.set(.02,.31,.74);
    fore.position.set(sleeve,0,0);
    tip.position.set(forearm,0,0);
    // At close quarters the elbow swings out instead of shoving the jewel
    // through the player. The same wrist solve then converges from the side.
    const close=smooth((4.2-Math.hypot(dx,dz))/2.9);
    this.arm.setFromEuler(this.euler.set(0,-1.65*idle-1.94*lift-(.32+1.49*close)*point+sway,
      -.53*idle+.14*lift+.10*point+sway));
    this.elbow.setFromEuler(this.euler.set(0,.22*idle-.10*lift+(.23-1.17*close)*point,
      .52*idle+.99*lift+.076*point-sway*.57));
    upper.quaternion.copy(rig.chest.quaternion).invert().multiply(this.arm);
    fore.quaternion.copy(this.arm).invert().multiply(this.elbow);
    this.baton.setFromEuler(this.euler.set(.18+.14*lift,0,.13+.29*lift+sway*.72));
    if(mark && point>0){
      this.grip.copy(upper.position).applyQuaternion(rig.chest.quaternion).add(rig.chest.position)
        .addScaledVector(this.v.copy(forward).applyQuaternion(this.arm),sleeve)
        .addScaledVector(this.v.copy(forward).applyQuaternion(this.elbow),forearm);
      const c=Math.cos(facing),s=Math.sin(facing);
      this.v.set(dx*c+dz*s,.55,dz*c-dx*s).sub(this.grip);
      // Do not fold the shaft backwards through the king at contact range.
      this.v.x=Math.max(this.v.x,.015);
      this.line.setFromUnitVectors(up,this.v.normalize());
      this.baton.slerp(this.line,point);
    }
    tip.quaternion.copy(this.elbow).invert().multiply(this.baton);
  }

  sew(rig:PlushBossRig,draw:Sew) {
    const {upper,fore,tip}=rig.sides[1];
    const patch=(j:BossJoint,shape:Parameters<Sew>[1],x:number,h:number,z:number,
      w:number,height:number,d:number,color:string) =>
      draw(j,shape,j.bind.x+x,j.bind.z+z,j.bind.y+h,w,height,d,color);
    const velvet='#713784',gold='#f5b737',cream='#fff2cd';
    // Puff sleeve, gold braid, turned-back cuff and a soft three-lobe mitten.
    patch(upper,'heroFur',.24,0,0,1.05,.66,.64,velvet);
    patch(upper,'smooth',.43,0,0,.19,.64,.65,gold);
    patch(upper,'heroFur',.54,0,0,.40,.53,.54,'#9951aa');
    patch(fore,'heroFur',.22,0,0,.93,.48,.47,velvet);
    patch(fore,'smooth',.36,0,0,.15,.54,.54,gold);
    patch(fore,'heroFur',.46,0,0,.24,.56,.57,cream);
    patch(tip,'heroFur',0,0,0,.51,.51,.55,'#ffe5a2');
    for(const i of [-1,0,1])patch(tip,'round',.13,i*.125,.105,.30,.17,.32,'#ffdc78');

    // Thick gold piping around plum enamel, pommel, scalloped gold setting,
    // garnet and its glint. Every part shares exactly one wrist transform.
    patch(tip,'smooth',0,.37,0,.172,2.20,.172,'#985226');
    patch(tip,'smooth',0,.62,0,.183,1.72,.183,gold);
    patch(tip,'round',0,-.62,0,.245,.26,.245,gold);
    patch(tip,'round',0,-.54,0,.21,.20,.21,velvet);
    for(const h of [-.263,.266,1.07])patch(tip,'smooth',0,h,0,.29,.135,.29,'#ffde83');
    patch(tip,'round',0,1.20,0,.39,.31,.39,'#b37126');
    patch(tip,'smooth',0,1.30,0,.68,.20,.68,gold);
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3;
      patch(tip,'round',Math.cos(t)*.245,1.405,Math.sin(t)*.245,.135,.27,.135,'#ffd35c');
    }
    patch(tip,'round',0,1.52,0,.52,.57,.52,this.shine>.60?'#ff4779':'#bb2752');
    patch(tip,'smooth',0,1.77,0,.24,.12,.24,'#ffe888');
    patch(tip,'round',0,1.86,0,.115,.12,.115,'#ffefb2');
    patch(tip,'smooth',.07,1.64,.18,.131,.15,.103,'#ffe1cc');
  }
}

