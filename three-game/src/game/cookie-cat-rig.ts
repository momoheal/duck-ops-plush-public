import { Bone, Quaternion, Vector3, type WebGLProgramParametersWithUniforms } from 'three';
import type { Enemy } from './game';
import { catStep } from './cookie-cat-fight';
import type { BossSocketMap, BossSocketPose } from './boss-rig/types';

// Same axes as the instance renderer: X = nose, Y = up, Z = right. Each
// fabric piece has exactly one parent (weight 1). No skinned draw calls or
// extra scene nodes; the same felt/outline batches consume the bone poses.
export type CatStamp = (shape:'plushRound'|'plushPanel'|'smooth'|'pine'|'round'|'cookieCatBody'|'cookieCatHead',
  x:number,y:number,z:number,w:number,h:number,d:number,color:string,rotation:Quaternion)=>void;

function bone(name:string,parent?:Bone,x=0,y=0,z=0) {
  const b=new Bone();
  b.name=name; b.position.set(x,y,z); parent?.add(b);
  return b;
}

const TAU=Math.PI*2;
const sat=(x:number)=>Math.min(1,Math.max(0,x));
function smooth(x:number) { const u=sat(x); return u*u*(3-2*u); }
const DOWN=new Vector3(0,-1,0), X_AXIS=new Vector3(1,0,0), UP=new Vector3(0,1,0);
const SEG=22, STRIDE=42, STANCE=.56;

class Leg {
  readonly upper:Bone;
  readonly lower:Bone;
  readonly paw:Bone;
  readonly socket=new Vector3();
  readonly planted=new Vector3();
  readonly launch=new Vector3();
  readonly target=new Vector3();
  readonly prevSocket=new Vector3();
  onGround=false;
  constructor(parent:Bone,readonly front:boolean,readonly side:number) {
    const id=(front?'fore':'hind')+(side===1?'R':'L');
    this.upper=bone(id,parent,front?8:-6,-4,side*(front?26:25));
    this.lower=bone(id+'.hock',this.upper,0,-SEG);
    this.paw=bone(id+'.paw',this.lower,0,-SEG);
  }
}

export class CookieCatRig {
  readonly root=bone('pelvis');
  readonly back=bone('spine',this.root,24,1);
  readonly chest=bone('chest',this.back,26,0);
  readonly head=bone('head',this.chest,12,15);
  readonly jaw=bone('jaw',this.head,19,-12);
  readonly bell=bone('bell',this.chest,17,-4);
  readonly ears=[-1,1].map(s=>bone(s<0?'earL':'earR',this.head,0,24,21*s));
  readonly legs=[new Leg(this.chest,true,-1),new Leg(this.chest,true,1),
    new Leg(this.root,false,-1),new Leg(this.root,false,1)];
  readonly tail:Bone[]=[];
  private readonly socketMap:BossSocketMap;
  private readonly sockPos=new Vector3();
  private readonly sockDir=new Vector3();
  private readonly sockQuat=new Quaternion();
  private readonly point=new Vector3();
  private readonly stitchDir=new Vector3();
  private readonly stampTurn=new Quaternion();
  private readonly rotation=new Quaternion();
  private readonly inv=new Quaternion();
  private readonly lowerRot=new Quaternion();
  private readonly world=new Quaternion();
  private readonly hip=new Vector3();
  private readonly knee=new Vector3();
  private readonly dir=new Vector3();
  private readonly offset=new Vector3();
  private lastT=-Infinity;
  private x=0;
  private y=0;
  private aim=0;
  private gait=0;
  private moving=0;
  private prev:string|null=null;
  private landed=-Infinity;
  private called=-Infinity;
  private roared=-Infinity;
  private lastLeap=0;
  private lastReach=0;
  private lastCall=0;
  private lastRoar=0;
  private blink=0;
  private mouth=0;

  constructor() {
    for(let n=0;n<8;n++) this.tail.push(n===0?bone('tail0',this.root,-23,-10,12):
      bone('tail'+n,this.tail[n-1],-8.5));
    const empty=():BossSocketPose=>({pos:{x:0,y:0,z:0},dir:{x:1,y:0,z:0}});
    this.socketMap={
      root:empty(), chest:empty(), head:empty(), beak:empty(), crown:empty(),
      weapon:empty(), offhand:empty(), handL:empty(), handR:empty(),
      wingTipL:empty(), wingTipR:empty(), backProp:empty(), tailTip:empty(),
      footL:empty(), footR:empty(), scale:1, yaw:0,
    };
  }

  private fillSocket(
    out:BossSocketPose,
    joint:Bone,
    lx:number,
    ly:number,
    lz:number,
    originX:number,
    originY:number,
    originZ:number,
    rigScale:number,
  ) {
    const p=this.sockPos.set(lx,ly,lz).applyMatrix4(joint.matrixWorld);
    out.pos.x=originX+p.x*rigScale;
    out.pos.y=originY+p.z*rigScale;
    out.pos.z=Math.max(0,originZ+p.y*rigScale);
    this.sockQuat.setFromRotationMatrix(joint.matrixWorld);
    const d=this.sockDir.copy(X_AXIS).applyQuaternion(this.sockQuat).normalize();
    out.dir.x=d.x;
    out.dir.y=d.z;
    out.dir.z=d.y;
  }

  /** Extract world-space sockets from posed CookieCatRig bones (paws, mouth, bell, ears, tail). */
  extractSockets(originX:number,originY:number,originZ:number,rigScale:number,visualScale:number,yaw:number):BossSocketMap {
    const s=this.socketMap;
    const ca=Math.cos(yaw), sa=Math.sin(yaw);
    s.root.pos.x=originX; s.root.pos.y=originY; s.root.pos.z=Math.max(0,originZ);
    s.root.dir.x=ca; s.root.dir.y=sa; s.root.dir.z=0;
    // Swinging golden jingle bell socket on chest & backProp so treat chimes/aroma rings emit right off the bell!
    this.fillSocket(s.chest,this.bell,18,-13,0,originX,originY,originZ,rigScale);
    this.fillSocket(s.head,this.head,8,6,0,originX,originY,originZ,rigScale);
    // Real mouth socket (follows head pitch & open jaw for cookie volleys / nibble treats).
    this.fillSocket(s.beak,this.head,40,-6,0,originX,originY,originZ,rigScale);
    this.fillSocket(s.crown,this.head,4,34,0,originX,originY,originZ,rigScale);
    // Real front paw sockets (weapon/handR = right swiping paw, offhand/handL = left front paw).
    this.fillSocket(s.handL,this.legs[0].paw,10,0,0,originX,originY,originZ,rigScale);
    this.fillSocket(s.offhand,this.legs[0].paw,14,0,0,originX,originY,originZ,rigScale);
    this.fillSocket(s.handR,this.legs[1].paw,10,0,0,originX,originY,originZ,rigScale);
    this.fillSocket(s.weapon,this.legs[1].paw,14,0,0,originX,originY,originZ,rigScale);
    // Ear tips on wingTipL/R for playful audio/confetti accents.
    this.fillSocket(s.wingTipL,this.ears[0],0,18,0,originX,originY,originZ,rigScale);
    this.fillSocket(s.wingTipR,this.ears[1],0,18,0,originX,originY,originZ,rigScale);
    // Real swinging golden jingle bell socket on backProp for chime/aroma rings!
    this.fillSocket(s.backProp,this.bell,18,-13,0,originX,originY,originZ,rigScale);
    this.fillSocket(s.tailTip,this.tail[7],-8,0,0,originX,originY,originZ,rigScale);
    // Real hind paw ground sockets.
    this.fillSocket(s.footL,this.legs[2].paw,6,-6,0,originX,originY,originZ,rigScale);
    this.fillSocket(s.footR,this.legs[3].paw,6,-6,0,originX,originY,originZ,rigScale);
    s.scale=visualScale;
    s.yaw=yaw;
    return s;
  }

  // Solve equal-length upper/lower links for a fixed world-space paw target.
  // Knees point forward on the rear pair, elbows backward on the front.
  private placeLeg(l:Leg,flex:number) {
    const parent=l.upper.parent!;
    this.hip.copy(l.upper.position).applyMatrix4(parent.matrixWorld);
    const axis=this.dir.subVectors(l.target,this.hip);
    const dist=Math.min(2*SEG-.001,axis.length());
    if(dist<.001) axis.copy(DOWN); else axis.normalize();
    const sx=l.front?-1:1, sz=l.side*.22, cs=Math.cos(this.aim), sn=Math.sin(this.aim);
    const bend=this.knee.set(sx*cs-sz*sn,0,sx*sn+sz*cs);
    bend.addScaledVector(axis,-bend.dot(axis)).normalize()
      .multiplyScalar(Math.sqrt(SEG*SEG-dist*dist*.25));
    const v=this.offset.copy(axis).multiplyScalar(dist*.5);
    this.world.setFromUnitVectors(DOWN,v.add(bend).normalize());
    this.lowerRot.setFromUnitVectors(DOWN,v.copy(axis).multiplyScalar(dist*.5).sub(bend).normalize());
    this.inv.setFromRotationMatrix(parent.matrixWorld).invert();
    l.upper.quaternion.multiplyQuaternions(this.inv,this.world);
    l.lower.quaternion.multiplyQuaternions(this.world.invert(),this.lowerRot);
    l.paw.rotation.set(0,-this.aim,flex,'YXZ');
    l.paw.quaternion.premultiply(this.lowerRot.invert());
    l.upper.updateMatrixWorld(true);
  }

  pose(e:Enemy,t:number,motion?:import('./boss-choreography').BossThreadMotion) {
    const scale=e.r/34, a=e.aim, c=Math.cos(a), s=Math.sin(a);
    const dt=t-this.lastT, dist=Math.hypot(e.x-this.x,e.y-this.y)/scale;
    const turn=Math.abs(Math.atan2(Math.sin(a-this.aim),Math.cos(a-this.aim)));
    const reset=dt<0 || dt>.4 || dist>85;
    if(reset) {
      this.prev=null; this.landed=this.called=this.roared=-Infinity;
      this.moving=0;
    }
    const phase=e.def.encounter!.phases[e.skillPhase];
    const move=e.catFight, step=move?catStep(move):0;
    const springing=move?.move==='pounce';
    const wind=springing?step:sat(1-e.specialT/phase.windup);
    const dash=springing?move.step==='act':e.special==='charge';
    // The simulation switches out of charge immediately on contact or wall
    // stun. Preserve the last airborne pose even on those early landings.
    if(this.prev==='charge'&&!dash) this.landed=t;
    if(this.prev==='summonWind'&&e.special!=='summonWind') this.called=t;
    if(this.prev==='honkWind'&&e.special!=='honkWind') this.roared=t;
    const since=t-this.landed;
    const flight=dash?springing?step:sat(1-e.specialT/(phase.range/640)):0;
    const leap=dash?Math.sin(flight*Math.PI):this.lastLeap*(1-smooth(since/.09));
    const reach=dash?smooth(flight/.29)*(1-smooth((flight-.68)/.32)):this.lastReach*(1-smooth(since/.09));
    const gather=e.special==='chargeWind'||springing&&move.step==='wind'?smooth(wind):dash?1-smooth(flight/.27):0;
    const squash=smooth(since/.09)*(1-smooth((since-.09)/.15));
    const recoil=Math.sin(Math.PI*sat((since-.15)/.25));
    const roar=e.special==='honkWind'?smooth(wind/.8):this.lastRoar*(1-smooth((t-this.roared)/.34));
    const call=e.special==='summonWind'?smooth(wind/.58):this.lastCall*(1-smooth((t-this.called)/.32));
    if(dash) { this.lastLeap=leap; this.lastReach=reach; }
    if(e.special==='summonWind') this.lastCall=call;
    if(e.special==='honkWind') this.lastRoar=roar;
    const stun=e.special==='stun'?smooth(e.specialT/.32):0;
    const free=!e.special && (!move||move.step==='approach'||move.move==='volley'&&move.elapsed>.24) && since>.18 && call<.1 && roar<.1;
    if(!reset&&dt>0) {
      const step=dist+turn*33;
      const speed=free?sat(step/dt/35):0;
      this.moving+=(speed-this.moving)*(1-Math.exp(-dt*18));
      if(free) this.gait=(this.gait+step/STRIDE)%1;
    }
    const stride=Math.sin(this.gait*TAU)*this.moving;
    const breath=Math.sin(t*2.65)*(1-.65*this.moving);
    const fastSwipe=move?.move==='swipe';
    const cock=fastSwipe&&move.step==='wind'?smooth(step):0;
    const snap=fastSwipe&&move.step==='act'?1-smooth(step):0;
    const flick=move?.move==='volley'?1-smooth(move.elapsed/.28):0;
    const peeking=move?.move==='box'&&move.step==='wind'?smooth((step??0)*4):0;
    const pawSwipe=move?.step==='act'&&move.move==='box'?1-smooth((step??0)*1.05)
      :move?.step==='act'&&move.move==='toy'?1-smooth((step??0)*4.2):0;
    const hop=move?.step==='act'&&move.move==='box'?Math.sin((step??0)*Math.PI)*7:0;
    const nibble=move?.step==='counter'?(0.74+Math.sin(t*20)*.26):0;
    const lift=leap*43+hop;
    const spring=lift-4*squash+2.5*recoil-6*nibble-8*peeking;
    this.aim=a;
    this.root.position.set(0,39+spring+breath+Math.abs(stride)*1.8-2*gather,0);
    this.root.rotation.set(.047*stride,-a,0,'YXZ');
    this.root.translateX(-30-4*gather);
    this.back.rotation.z=-.098*gather+.058*roar+.056*call-.048*squash+.013*breath;
    this.chest.rotation.set(.15*call+.14*(cock-snap),.26*(cock-snap)-.047*stride,-.16*gather+.095*roar+.085*call-.087*squash+.083*recoil);
    this.head.rotation.set(.09*Math.sin(t*1.85)+.25*call+.27*stun*Math.sin(t*12),
      .13*Math.sin(t*1.35)*(1-gather-roar)+.07*stride,
      .065*breath-.14*gather+.12*reach+.4*roar+.07*call-.26*stun-.14*squash-.45*nibble-.17*peeking+.15*pawSwipe);
    this.blink=Math.max(1-sat(Math.abs((t+1.2)%4.65-.10)/.10),stun*.74);
    this.mouth=Math.max(.58*snap,.7*flick,.42*reach,roar*roar,call*.32,nibble*.64);
    this.jaw.rotation.z=-.60*this.mouth;
    const snapLag=motion?.snap??0, follow=motion?.drift??0, flinch=motion?.flinch??0;
    const arrival=motion?.entrance??0, brake=motion?.brake??0;
    this.bell.rotation.set(.23*stride+.35*follow,0,.24*Math.sin(t*5)+.46*reach-.61*squash+.34*recoil+.29*snapLag+.34*brake);
    for(let i=0;i<2;i++) {
      const twitch=Math.pow(Math.max(0,Math.cos(t*2.6+i*2.3)),18);
      this.ears[i].rotation.set((i?1:-1)*(.18+.45*gather+.22*roar+.16*twitch+.22*arrival+.24*flinch)+.15*follow,0,.15+.55*gather-.16*twitch+.25*snapLag);
    }
    for(let i=0;i<this.tail.length;i++) {
      const wave=Math.sin(t*(e.phase?4.4:2.6)-i*.52);
      // Curl the tip back against the sweep at the base.
      const hook=(motion?.flourish??0)*(i<3?.21:-.26);
      this.tail[i].rotation.set(0,hook+(i ? .104 : .34)*wave+(i?0:.29)+follow*(i?.08:.22)+brake*(i?.055:.14),
        i ? -.27-.047*wave+.22*reach-.036*gather:-.12-.24*gather);
    }
    // The chin relaxes after the first settling beat; only the distal tail
    // and ear felt track these accents. Four paw IK contacts remain unchanged.
    if(motion&&!motion.quiet){
      const arrive=(motion.entrance??0), awake=motion.characterIdle??0;
      const hit=sat(e.flash/.09);
      this.ears[0].rotation.z-=.29*arrive*arrive;
      this.head.rotation.y+=.11*arrive;
      this.tail[7].rotation.z+=.23*awake*(.67+.28*Math.cos(t*1.35));
      this.tail[6].rotation.y-=.095*awake*(.62+.29*Math.cos(t*1.35-.24));
      this.ears[1].rotation.x+=.31*hit;
      this.ears[0].rotation.y-=.13*Math.sqrt(hit);
      const prepare=motion.organWind??0, settle=motion.organRelease??0,
        steering=motion.organTurn??0;
      // Ear turns before the swipe, then only distal tail flicks after a
      // real release. During a moving turn the ears counter-rotate.
      this.ears[1].rotation.y+=.30*prepare;
      this.ears[0].rotation.x-=.17*prepare*prepare;
      this.tail[5].rotation.y-=.41*settle;
      this.tail[7].rotation.x+=.20*Math.sqrt(settle);
      this.ears[0].rotation.y+=.28*steering;
      this.ears[1].rotation.z-=.15*steering;
    }
    this.root.updateMatrixWorld(true);
    for(const l of this.legs) {
      const forward=l.front?36:-37, side=l.side*(l.front?29:26);
      const socket=l.socket.set(e.x/scale+forward*c-side*s,10.5,e.y/scale+forward*s+side*c);
      const u=(this.gait+((l.front===(l.side>0))?0:.5))%1;
      const stepping=free&&!reset&&this.moving>.045;
      const swing=sat((u-STANCE)/(1-STANCE));
      let arc=0;
      if(!stepping) {
        l.planted.copy(socket); l.target.copy(socket);
      } else if(u<STANCE) {
        if(!l.onGround) l.planted.copy(l.target);
        l.target.copy(l.planted);
      } else {
        if(l.onGround) l.launch.copy(l.target);
        const advance=this.offset.subVectors(socket,l.prevSocket).normalize();
        l.target.copy(socket).addScaledVector(advance,STRIDE*STANCE*.5*this.moving)
          .lerp(l.launch,1-smooth(swing));
        arc=Math.sin(swing*Math.PI)*this.moving;
      }
      l.prevSocket.copy(socket);
      l.onGround=!stepping||u<STANCE;
      l.target.x-=e.x/scale; l.target.z-=e.y/scale;
      const wave=l.front&&l.side===1?call:0;
      const swipe=l.front&&l.side===1?pawSwipe+cock*.86+snap:0;
      const extension=(l.front?25:-18)*reach+wave*(9+6*Math.sin(t*13))+22*swipe+
        (l.front?flick*23:0)-(l.front&&l.side===1?cock*26:0);
      const swipeSide=swipe*(fastSwipe?(cock*13-snap*32):move?.move==='box'?16*Math.cos(step*Math.PI):3);
      l.target.x+=extension*c-swipeSide*s; l.target.z+=extension*s+swipeSide*c;
      l.target.y+=lift+arc*9+(l.front?11:7)*reach+wave*(31+4*Math.cos(t*13))+(l.front?flick*28:0)+26*swipe;
      this.placeLeg(l,-arc*.28+(l.front ? .24 : -.58)*reach+wave*(.81+.32*Math.sin(t*13))+swipe*.68);
      // Retain absolute contacts across frames, never animation offsets.
      l.target.x+=e.x/scale-extension*c+swipeSide*s; l.target.z+=e.y/scale-extension*s-swipeSide*c; l.target.y=10.5;
    }
    this.x=e.x; this.y=e.y; this.lastT=t; this.prev=dash?'charge':e.special;
  }

  draw(e:Enemy,p:CatStamp) {
    const fur=e.phase?'#ffbd79':'#ffca86', rust=e.phase?'#bc6a3d':'#bd7647',
      cream='#ffe9c5', patch='#fff0d6', seam='#925633', ink='#2e2127';
    const piece=(joint:Bone,shape:Parameters<CatStamp>[0],x:number,y:number,z:number,
      w:number,h:number,d:number,col:string,angle=0,tilt=0)=>{
      const v=this.point.set(x,y,z).applyMatrix4(joint.matrixWorld);
      this.rotation.setFromRotationMatrix(joint.matrixWorld);
      if (angle || tilt) {
        this.stampTurn.setFromAxisAngle(UP,angle);
        this.rotation.multiply(this.stampTurn);
        if (tilt) this.rotation.multiply(this.stampTurn.setFromAxisAngle(X_AXIS,tilt));
      }
      p(shape,v.x,v.z,v.y,w,h,d,col,this.rotation);
    };
    // Curved embroideries are short raised felt links, not exposed hard bars.
    const stitch=(joint:Bone,col:string,x1:number,y1:number,z1:number,x2:number,y2:number,z2:number,thick:number)=>{
      const v=this.point.set((x1+x2)*.5,(y1+y2)*.5,(z1+z2)*.5).applyMatrix4(joint.matrixWorld);
      const along=this.stitchDir.set(x2-x1,y2-y1,z2-z1);
      const len=along.length();
      this.stampTurn.setFromUnitVectors(X_AXIS,along.multiplyScalar(1/len));
      const rotation=this.rotation.setFromRotationMatrix(joint.matrixWorld).multiply(this.stampTurn);
      p('smooth',v.x,v.z,v.y,len+thick,thick,thick,col,rotation);
    };
    // Reuse the shared in-world brushed-card batches for the large silhouettes.
    // Great thickness is communicated by the tucked cheeks and bear-soft paws,
    // not by stacks of little bright spheres around the outline.
    piece(this.back,'cookieCatBody',-4,0,0,108,73,87,fur);
    piece(this.chest,'plushRound',1,-11,0,65,48,70,cream);
    for(const l of this.legs) {
      piece(l.upper,'plushRound',0,-9,0,l.front?25:34,35,l.front?23:31,fur);
      piece(l.lower,'plushRound',0,-10,0,23,32,22,fur);
      piece(l.paw,'plushRound',2,0,0,30,21,27,cream);
      if(l.front) {
        for(const z of [-4.9,4.9]) stitch(l.paw,'#c18263',13,7,z,16,4,z*.95,1.3);
        // Cute pink plush paw-pad toe beans on underside of front paws (flash on swipe/wave/pounce!).
        piece(l.paw,'plushRound',4.5,-9.4,0,11.5,4.2,12.5,'#ef9b98');
        for(const [tx,tz] of [[11.2,-5.6],[12.8,0],[11.2,5.6]] as const)
          piece(l.paw,'plushRound',tx,-8.2,tz,5.0,3.8,4.8,'#f4aaa6');
      }
    }
    for(let i=0;i<this.tail.length;i++) {
      const r=23-i*.86;
      piece(this.tail[i],'plushRound',0,0,0,r+2.4,r,r,
        i>=7?cream:i%3===2?rust:fur);
    }
    // Slightly recessed purple velvet collar for clean chin/jaw clearance during deep nibble & gather crouches.
    piece(this.chest,'plushRound',14.5,-9.5,0,19.5,16.5,75,'#704584');
    piece(this.chest,'plushRound',19.0,-7.5,0,11.5,3.5,73,'#9b65a3');
    // Cookie-shaped keeper on the existing collar, with raised sewn chips.
    piece(this.chest,'plushRound',15.8,-8.5,35,21,18.5,13,'#774060');
    piece(this.chest,'smooth',15.8,-8.5,41,16.5,15.5,5,'#f5c981');
    for(const [cx,cz] of [[-3,-3],[1,3],[5,-2]] as const)
      piece(this.chest,'round',15.8+cx,-8.5+cz,43.5,2.5,2.5,1.5,'#93543b');
    piece(this.bell,'round',18,-13,0,18,17,17,'#f6b94e');
    piece(this.bell,'smooth',21,-12,0,13,2.0,16,'#ffd887');
    piece(this.bell,'smooth',26.5,-17,0,2.3,2.9,6.2,'#77472d');
    piece(this.bell,'smooth',24,-7.5,-4,3.4,2.6,3.4,'#ffecb4');
    piece(this.head,'cookieCatHead',4,7,0,66,58,76,fur);
    piece(this.head,'plushRound',22,-9,0,37,32,64,cream);
    if(this.mouth>.07)
      piece(this.head,'smooth',39,-8,0,9,3+11*this.mouth,16,'#6c3240');
    piece(this.jaw,'plushRound',12,1,0,22,12,23,cream);
    if(this.mouth>.1) piece(this.jaw,'smooth',16,6,0,13,5,12,'#ed8c94');
    for(let i=0;i<2;i++) {
      const s=i===0?-1:1, ear=this.ears[i];
      // The soft felt base buries the root of the tapered ears.
      piece(ear,'pine',-.5,10,s*.5,25,29,24,rust);
      piece(ear,'pine',5.1,9,0,18,22,17,'#ef9b90');
      const eye=12.8-10.4*this.blink;
      piece(this.head,'smooth',30.7,12.8,s*16.25,7.1,eye+1.6,12.5,'#9b603b',s*-.37);
      piece(this.head,'smooth',33.4,12.8,s*16.9,7.0,eye,11.8,ink,s*-.4);
      if(this.blink<.58) {
        piece(this.head,'smooth',36,15.6,s*16.3-1.0,3.6,3.5,3.7,'#fff1dd');
        piece(this.head,'smooth',36,11.7,s*18.6,1.8,1.7,1.8,'#a57b66');
        // Two warm couching stitches along the native button backing.
        // Same eyelid gate and joint as the original catchlights.
        piece(this.head,'round',33.4,18.9,s*13.8,4.2,2.1,4.6,'#f2b073');
        piece(this.head,'round',32.7,18.4,s*16.7,4.0,1.7,4.0,'#d59562');
      }
      piece(this.head,'plushRound',32.5,-3.7,s*9.0,22,16.2,23,patch);
      for(let k=0;k<3;k++) {
        const dz=19.3+k*.4, y=-2.3-k*2.0;
        stitch(this.head,seam,37.5-k*.26,y,s*dz,33.4-k*.41,y+.6-k*.95,s*(26.6+k*.55),1.65);
      }
      if(this.mouth<.12) {
        stitch(this.head,'#814631',43,-3.95,s*1.0,42.8,-6.6,s*4.7,1.6);
        stitch(this.head,'#814631',42.8,-6.6,s*4.7,42.9,-5.25,s*8,1.55);
      }
    }
    piece(this.head,'plushRound',36,-.1,0,17,10,15,patch);
    piece(this.head,'smooth',43,2.1,0,7.5,5.3,8.8,'#d98479');
    piece(this.head,'smooth',45,3.6,-1,2.5,1.5,3.8,'#faceb4');
  }
}

const rigs=new WeakMap<Enemy,CookieCatRig>();
export function stitchCookieCat(e:Enemy,time:number,p:CatStamp,motion?:import('./boss-choreography').BossThreadMotion) {
  let rig=rigs.get(e);
  if(!rig) { rig=new CookieCatRig(); rigs.set(e,rig); }
  rig.pose(e,time,motion);
  rig.draw(e,p);
}

/**
 * Extract real world-space BossSocketMap (paws, mouth, swinging jingle bell, ears, tail)
 * from the posed CookieCatRig so BossVfxSystem aligns claw arcs, cookie volleys, and aroma rings.
 */
export function extractCookieCatSockets(
  e:Enemy,
  originX=e.x,
  originY=e.y,
  originZ=0,
  visualScale=e.r*1.2,
):BossSocketMap {
  let rig=rigs.get(e);
  if(!rig) {
    rig=new CookieCatRig();
    rigs.set(e,rig);
    rig.root.updateMatrixWorld(true);
  }
  return rig.extractSockets(originX,originY,originZ,e.r/34,visualScale,e.aim);
}



// Local spherical patches follow the rig and the existing felt microsurface.
// Ink never intersects the mesh (or changes the outline), and has no texture fetch.
export function applyCookieCatTabby(shader:WebGLProgramParametersWithUniforms, head:boolean) {
  const pattern = head ? `
    float forward = smoothstep(.015,.12,q.x)*(1.0-smoothstep(.37,.49,q.x));
    float crown = smoothstep(.085,.21,q.y)*forward;
    float stripeWidth = mix(.024,.044,(1.0-smoothstep(.07,.48,q.x)));
    float a = abs(q.z+.007+.02*q.x);
    float b = abs(abs(q.z)-(.123+.09*q.x));
    float crownStripe = crown*(1.0-smoothstep(stripeWidth-.006,stripeWidth+.009,min(a,b*1.15)+fray));
    float faceSide = smoothstep(.23,.37,abs(q.z))*smoothstep(-.22,.02,q.x);
    float high = abs(q.y-.098-.25*(abs(q.z)-.38)+.15*q.x);
    float low = abs(q.y-.005-.26*(abs(q.z)-.38)+.12*q.x);
    float cheek = faceSide*(1.0-smoothstep(.022,.039,min(high,low)+fray));
    float stripe = max(crownStripe,cheek);
  ` : `
    float bend = q.x-.12*q.z*q.z+.19*abs(q.z)+.017*sin(q.z*11.0);
    float dBand = min(abs(bend+.26),min(abs(bend+.062),abs(bend-.138)));
    float stripeWidth=.025+.030*smoothstep(-.1,.46,q.y);
    float stripe = (1.0-smoothstep(stripeWidth-.008,stripeWidth+.014,dBand+fray)) *
      smoothstep(-.19,.115,q.y+.017*sin(q.x*14.0));
  `;
  shader.fragmentShader=shader.fragmentShader.replace('diffuseColor.rgb += vec3(.085,.059,.037)*max(0.,relief);', `
    diffuseColor.rgb += vec3(.085,.059,.037)*max(0.,relief);
    vec3 q = vFeltLocal;
    float fray = (fibre-.5)*.031;
    ${pattern}
    diffuseColor.rgb *= mix(vec3(1.0),vec3(.68,.49,.39),stripe*.88);
  `);
}
