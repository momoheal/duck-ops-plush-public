import { RoyalReach } from './duck-king-reach';
import { Bone, Quaternion, Vector3 } from 'three';
import type { Enemy } from './game';
import type { BossPose } from './boss-choreography';

// Rest space: nose +X, vertical +Y, right +Z. One rigid parent per soft
// pattern piece, as in the cat rig. These bones are NOT attached to a scene:
// the existing instance batches receive their resolved transforms directly.
export class BossJoint extends Bone {
  readonly bind = new Vector3();
  readonly turn = new Quaternion();
  constructor(name:string, parent:BossJoint|null, x:number, h:number, y:number){
    super();
    this.name=name;
    this.bind.set(x,h,y);
    this.position.copy(this.bind);
    if(parent){this.position.sub(parent.bind);parent.add(this);}
  }
  finish(){
    this.turn.setFromRotationMatrix(this.matrixWorld);
  }
  place(out:Vector3, x:number, y:number, h:number){
    return out.set(x,h,y).sub(this.bind).applyMatrix4(this.matrixWorld);
  }
}

const sat=(x:number)=>Math.min(1,Math.max(0,x));
const ease=(x:number)=>{const t=sat(x);return t*t*(3-2*t)};
const down=new Vector3(0,-1,0);
const leg=.34;

// Goose beats 1 and 2 remain in honkWind while the real quake echoes reset
// their countdown. The final beat has a separately confirmed render signal.
export function gooseJawAngle(e:Pick<Enemy,'type'|'special'|'castSkill'|'specialT'|'echo'|'stunT'|'dead'>,m:BossPose['thread']){
  if(e.type!=='goose'||!m||m.quiet||e.dead||e.stunT>0||e.special==='stun')return 0;
  const beat=e.echo??0;
  if(e.special==='honkWind'&&e.castSkill==='quake'&&(beat===1||beat===2)){
    const age=.45-e.specialT;
    if(age<0||age>=.21)return 0;
    return -(beat===1?.145:.178)*Math.sin(Math.PI*Math.sqrt(age/.21));
  }
  return e.special===null&&beat===0?-.19*(m.gooseQuakeRelease??0):0;
}

// How far the primaries fan, shoulder stroke, leading wing, head turn,
// breathing tempo, and stride length. The heavy apron and shield silhouettes
// stay compact; the flying bosses can lift both wings above the shoulders.
const styles = {
  harvest:       [.68,.49, .48,.19,2.8, .32],
  goose:         [.82,.62,-.08,.12,4.5, .38],
  blackSail:     [.77,.41, .54,.26,3.4, .34],
  harborBoss:    [.53,.30,-.42,.13,2.6, .30],
  foundryBoss:   [.54,.36, .19,.13,2.2, .29],
  broodQueen:    [.94,.56,-.08,.21,2.7, .29],
  frostMarshal:  [.81,.55,-.46,.17,3.0, .34],
  ironGuard:     [.44,.34, .41,.11,1.9, .27],
  flameAce:      [1.0,.64,-.20,.16,4.6, .40],
  radarWarden:   [.65,.41, .17,.34,3.1, .33],
  pharaohFalcon: [1.02,.76,.07,.25,3.5, .37],
  teddyBear:     [.26,.74, .23,.15,3.7, .37],
  duckKing:      [.78,.47,-.55,.24,2.3, .30],
} as const;

// Render-only joint tracks: arrival, neutral idle, and contact recoil. Each pair
// shares a primary joint and a lighter follow-up in a different local axis.
// These do not drive attack timing, collision, a projectile, or an IK target.
type JointCode='head'|'neck'|'chest'|'elbow.L'|'elbow.R'|'tip.L'|'tip.R';
type Stroke=readonly [JointCode,'x'|'y'|'z',number,JointCode,'x'|'y'|'z',number];
const accents:Record<keyof typeof styles,readonly [Stroke,Stroke,Stroke]>={
  harvest:       [['head','x',.31,'neck','z',-.19],['tip.L','z',.24,'tip.R','x',.10],['elbow.R','x',.32,'tip.R','z',-.18]],
  goose:         [['neck','x',-.27,'head','y',.16],['head','z',.18,'neck','x',.07],['neck','z',-.28,'head','x',.19]],
  blackSail:     [['elbow.R','x',-.29,'head','z',.15],['neck','z',.23,'head','x',-.10],['head','y',.29,'elbow.L','z',-.17]],
  harborBoss:    [['tip.R','y',-.32,'elbow.R','x',.16],['elbow.R','x',.24,'tip.R','z',-.10],['tip.R','z',-.34,'head','x',.13]],
  foundryBoss:   [['elbow.L','y',.29,'elbow.R','z',-.17],['tip.R','x',.28,'tip.L','z',.11],['elbow.R','z',-.36,'elbow.L','x',.16]],
  broodQueen:    [['neck','z',-.28,'head','x',.16],['tip.L','x',-.23,'tip.R','y',.10],['tip.R','y',.29,'neck','x',-.17]],
  frostMarshal:  [['head','z',-.22,'neck','y',.16],['elbow.R','z',.23,'tip.R','x',-.12],['tip.R','x',-.31,'elbow.R','y',.15]],
  ironGuard:     [['elbow.L','x',.26,'elbow.R','x',-.13],['chest','z',.13,'neck','y',-.08],['elbow.R','x',-.33,'head','z',.15]],
  flameAce:      [['tip.L','y',.31,'tip.R','y',-.15],['tip.R','z',.24,'chest','x',-.11],['tip.L','x',-.30,'head','x',.14]],
  radarWarden:   [['neck','y',.31,'head','x',-.14],['head','x',.21,'neck','z',.09],['head','z',-.27,'neck','y',.21]],
  pharaohFalcon: [['elbow.L','z',.29,'tip.R','x',-.17],['tip.R','y',.23,'tip.L','z',-.12],['elbow.R','y',.32,'tip.R','x',-.18]],
  teddyBear:     [['tip.L','z',-.27,'head','y',.14],['head','x',.19,'tip.R','z',-.11],['tip.R','z',.32,'head','y',-.16]],
  duckKing:      [['head','y',-.22,'neck','z',.14],['neck','x',.19,'head','z',-.09],['head','x',.26,'neck','z',-.13]],
};
// Secondary charge, resolved-release and steering moves; the original
// windup signal is still present. Arms driving weapons are never repositioned.
const castAccents:Record<keyof typeof styles,readonly [Stroke,Stroke,Stroke]>={
 harvest:       [['neck','y',.24,'tip.L','x',-.18],['tip.R','y',.35,'elbow.R','x',-.20],['head','x',-.29,'tip.L','z',.18]],
 goose:         [['head','x',.24,'neck','z',-.14],['neck','y',.34,'head','z',.20],['head','y',-.28,'neck','x',.21]],
 blackSail:     [['neck','x',-.28,'tip.L','y',.15],['head','z',.32,'elbow.L','y',-.13],['elbow.L','x',.32,'head','y',-.18]],
 harborBoss:    [['elbow.R','y',-.31,'tip.R','x',.23],['tip.R','x',.44,'elbow.R','y',-.14],['elbow.R','z',-.30,'head','x',.15]],
 foundryBoss:   [['tip.L','y',.28,'tip.R','x',-.16],['tip.R','y',-.36,'elbow.L','z',.21],['chest','x',.24,'tip.L','z',.15]],
 broodQueen:    [['tip.R','z',.31,'tip.L','x',-.18],['tip.L','z',-.38,'neck','x',.14],['head','x',.28,'tip.R','y',-.18]],
 frostMarshal:  [['tip.R','y',-.28,'elbow.R','x',.21],['elbow.R','y',.34,'tip.R','x',-.14],['neck','z',.26,'head','y',-.16]],
 ironGuard:     [['elbow.L','z',.26,'chest','x',.12],['head','x',-.29,'elbow.R','y',.19],['elbow.L','y',-.25,'elbow.R','x',.14]],
 flameAce:      [['tip.L','x',.30,'tip.R','z',-.21],['tip.R','z',.42,'tip.L','y',-.19],['tip.L','z',.34,'head','x',-.17]],
 radarWarden:   [['head','z',.25,'neck','x',-.13],['neck','x',-.31,'head','y',.16],['neck','y',-.32,'head','z',.15]],
 pharaohFalcon: [['tip.L','y',-.32,'elbow.R','x',.16],['tip.R','x',-.40,'elbow.R','z',.19],['tip.R','y',.34,'head','y',-.17]],
 teddyBear:     [['head','y',-.22,'neck','x',.15],['head','z',.31,'neck','y',-.13],['head','y',-.28,'neck','x',.15]],
 duckKing:      [['head','x',-.20,'neck','x',.13],['head','z',.29,'neck','z',-.12],['neck','y',-.26,'head','x',.17]],
};
class Side {
  readonly upper:BossJoint;
  readonly fore:BossJoint;
  readonly tip:BossJoint;
  readonly hip:BossJoint;
  readonly knee:BossJoint;
  readonly foot:BossJoint;
  private readonly line=new Vector3();
  private readonly bend=new Vector3();
  private readonly target=new Vector3();
  private readonly lower=new Quaternion();
  constructor(root:BossJoint,chest:BossJoint,readonly s:number,readonly width:number, bear:boolean){
    const tag=s<0?'.L':'.R';
    this.upper=new BossJoint('shoulder'+tag,chest,bear?.02:-.08,1.02,s*width*.35);
    this.fore=new BossJoint('elbow'+tag,this.upper,bear?.39:-.46,.78,s*width*(bear?.453:.397));
    this.tip=new BossJoint('wrist'+tag,this.fore,bear?.78:-.78,bear?.63:.71,s*width*(bear?.476:.435));
    this.hip=new BossJoint('hip'+tag,root,-.04,.12+leg*2,s*.42);
    this.hip.position.y-=.09;
    this.knee=new BossJoint('knee'+tag,this.hip,-.04,.12+leg,s*.42);
    this.foot=new BossJoint('ankle'+tag,this.knee,-.04,.12,s*.42);
  }

  // Analytic two-link leg: the planted foot stays level while the chest
  // swings and the knee folds outward on the returning side of the stride.
  step(dx:number,dy:number,rise:number,tilt:number) {
    const v=this.target.set(dx,rise-leg*2,dy);
    const length=Math.min(leg*2-.0001,Math.max(.001,v.length()));
    const axis=this.line.copy(v).normalize();
    const bend=this.bend.set(-.93,0,.36*this.s);
    bend.addScaledVector(axis,-bend.dot(axis)).normalize()
      .multiplyScalar(Math.sqrt(leg*leg-length*length*.25));
    this.hip.quaternion.setFromUnitVectors(down,v.copy(axis).multiplyScalar(length*.5).add(bend).normalize());
    this.lower.setFromUnitVectors(down,v.copy(axis).multiplyScalar(length*.5).sub(bend).normalize());
    this.knee.quaternion.copy(this.hip.quaternion).invert().multiply(this.lower);
    this.foot.rotation.set(0,0,tilt);
    this.foot.quaternion.premultiply(this.lower.invert());
  }
}

export type Sew = (joint:BossJoint,shape:'smooth'|'heroFur'|'round',x:number,y:number,h:number,
  w:number,height:number,d:number,color:string,angle?:number,lift?:number)=>void;

export class PlushBossRig {
  readonly root=new BossJoint('root',null,0,0,0);
  readonly chest=new BossJoint('chest',this.root,0,.79,0);
  readonly neck:BossJoint;
  readonly head:BossJoint;
  readonly jaw?:BossJoint;
  readonly sides:Side[];
  readonly joints:BossJoint[]=[];
  readonly bear:boolean;
  readonly king?:RoyalReach;
  readonly style:typeof styles[keyof typeof styles];
  constructor(readonly type:Enemy['type'],width:number){
    this.bear=type==='teddyBear';
    if(type==='duckKing') this.king=new RoyalReach();
    this.style=styles[type as keyof typeof styles]??styles.goose;
    this.neck=new BossJoint('neck',this.chest,.24,1.08,0);
    this.head=new BossJoint('head',this.neck,.36,type==='goose'?1.94:1.51,0);
    if(type==='goose')this.jaw=new BossJoint('lowerBill',this.head,.81,1.96,0);
    this.sides=[new Side(this.root,this.chest,-1,width,this.bear),new Side(this.root,this.chest,1,width,this.bear)];
    this.root.traverse(obj=>this.joints.push(obj as BossJoint));
  }

  pose(e:Enemy,p:BossPose,yaw:number,walk:number,now:number,scale=e.r*1.2,jx=0,jy=0){
    const [fan,arm,lead,glance,rate,stride]=this.style;
    const speed=Math.hypot(e.vx,e.vy);
    const angle=Math.atan2(e.vy,e.vx)-yaw;
    const jumping=e.teddyPounce;
    const march=e.teddyParade;
    const u=jumping?sat(jumping.t/jumping.duration):0;
    const air=jumping?.stage==='air'?u:0;
    const arc=4*air*(1-air);
    const crouch=jumping?.stage==='wind'?ease(u):jumping?.stage==='air'?1-ease(u*4):0;
    const land=jumping?.stage==='recover'?1-ease(u):jumping?.stage==='air'?ease((u-.76)/.24):0;
    const reach=jumping?.stage==='air'?ease(u*3):land;
    const charging=e.special==='charge';
    const walking=jumping||march?0:sat(speed/95);
    const wind=e.special?.endsWith('Wind')&&e.specialT>0?p.gesture:0;
    const release=wind||jumping||march?0:sat((p.gesture-.225)/.52);
    const accent=e.phase?1.10:1;
    const swing=Math.sin(walk)*walking;
    const heave=Math.sin(now*rate);
    const rest=heave*(1-walking)*(1-wind);
    const dazed=e.stunT>0||e.special==='stun';
    const duck=dazed?.14:0;
    const hit=sat(e.flash/.09);
    const kick=sat(e.kick/8);
    const cast=wind*accent;
    const paradeLift=march?p.gesture:0, stomp=march?Math.max(0,p.tip/.23):0;
    const idle=march||jumping?0:rest;
    const motion=jumping||march?undefined:p.thread;
    const follow=motion?.drift??0, snap=motion?.snap??0, catchBeat=motion?.flinch??0;
    const arrive=motion?.entrance??0, breath=motion?.breath??0, brake=motion?.brake??0;
    const pitch=jumping?.stage==='air'?.25*Math.sin(air*Math.PI*2)-.16*arc:0;
    const lean=(charging?-.37:-p.tip*.49)-.105*walking+.095*hit+.08*kick;
    const headRoll=this.type==='radarWarden'?.21*Math.sin(now*2.9):.077*Math.sin(now*rate*.58);

    this.root.rotation.set(0,-yaw,0);
    this.root.position.y=arc*1.51+paradeLift*.43;
    this.chest.position.set(.14*reach-.16*crouch+.09*release,
      .79+.069*swing*swing+.035*idle-.19*crouch-.195*land-.10*stomp-.08*hit-duck-.10*arrive+.043*breath+.036*snap, .09*swing+.061*follow);
    this.chest.rotation.set(.098*swing+lead*cast*.14, -.16*swing-p.twist*.83,
      lean+pitch-.24*crouch-.30*land+(march?0:p.bend*.46));
    this.neck.position.y=.29+.08*idle+.085*cast-.13*land-.091*hit;
    this.neck.rotation.set(-.06*swing+.052*catchBeat,p.twist*.28-.13*follow, .086*idle+.10*cast-lean*.42-.10*release-.075*brake+.048*snap+(p.frostCellBrace??0)*.185);
    this.head.rotation.set(headRoll*.58-.07*swing+hit*.18+.15*catchBeat+.05*follow,
      .095*swing+glance*(Math.sin(now*rate*.65)*.58*(1-walking)+lead*cast)-.06*release,
      -.11*cast+.13*crouch-.09*reach-.15*land+.055*idle-.22*duck-.09*hit);
    for(const side of this.sides){
      const s=side.s, stroke=s*swing;
      const cue=cast*(1+s*lead);
      const flap=this.type==='pharaohFalcon'||this.type==='flameAce'?
        Math.sin(now*8.2)*(.16+.32*walking):0;
      const push=charging?.66:0;
      if(this.bear){
        // Draw the paws back, spread them on takeoff, then reach out in
        // front of the nose. Recovery lowers the wrists before the chest.
        side.upper.rotation.set(-s*(.04+.19*crouch+.48*arc+.14*cue),
          s*(.06-.14*arc+.14*land), .31*stroke+.05*rest+arm*cue-.68*crouch+.81*reach-.35*land+.84*paradeLift-.32*stomp);
        side.fore.position.x=.37+.17*reach;
        side.fore.rotation.set(-s*.09*arc,s*.19*crouch,-.14*stroke+.48*crouch-.18*reach+.21*cue-.17*land);
        side.tip.position.x=.39+.13*reach;
        side.tip.rotation.set(0,s*land*.07,-.28*reach-.22*land+.15*idle-.31*cue+.16*Math.cos(walk)*walking-.18*snap+s*.10*follow);
      }else{
        // Forewing lag and a separate, faster tip stroke keep the ribbon
        // seams attached even at full extension.
        const open=fan*(.12+.06*idle+.27*walking+.80*cue+.48*release+push);
        side.upper.rotation.set(-s*(.07+.1*cue),s*open,-arm*(cue+.18*rest+.54*stroke+.32*push)-flap+.22*release);
        side.fore.rotation.set(-s*.09*cue,s*(.12+.29*cue+.15*release),
          -.12*rest+.22*stroke-.34*cue+.49*release-flap*.52);
        side.tip.rotation.set(s*.11*release+s*.08*follow,s*(.10*cue-.22*release-.22*snap),-.21*cue+.36*release+.14*Math.cos(walk)*walking+.19*snap-.12*catchBeat+.09*brake);
      }
      const pace=stroke*stride*(charging?.69:1);
      const lift=Math.max(0,-s*Math.cos(walk))*walking;
      side.step(pace*Math.cos(angle)-arc*.35,pace*Math.sin(angle)*.76+s*(crouch+land)*.10,
        .09+.22*lift+.21*arc+.09*paradeLift, .24*lift-.66*arc);
    }
    if(p.thread?.flourish) this.signal(p.thread.flourish);
    // Leave bespoke jump/parade and the king's right-hand commitment alone.
    const royalBinding=this.king&&(e.castSkill==='royalBind'||e.link?.id==='duckKing');
    if(motion&&!motion.quiet&&!royalBinding){
      const profile=accents[this.type as keyof typeof accents];
      if(profile){
        const soak=arrive*arrive;
        const idle=breath*.20+(motion.characterIdle??0)*(.58+.35*Math.sin(now*rate*.64+lead));
        this.stroke(profile[0],soak,arrive);
        this.stroke(profile[1],idle*(motion.characterIdle??0),idle*(motion.characterIdle??0)*.82);
        this.stroke(profile[2],hit,Math.sqrt(hit)*.82);
      }
    }
    this.king?.pose(this,e,yaw,walk,now,scale,jx,jy);
    // After RoyalReach: only its neck/head may move, never the scepter or arms.
    const action=p.thread, secondary=castAccents[this.type as keyof typeof castAccents];
    if(action&&!action.quiet&&secondary){
      const prepare=action.organWind??0, settle=action.organRelease??0, steering=action.organTurn??0;
      this.stroke(secondary[0],prepare,prepare*prepare);
      this.stroke(secondary[1],settle,Math.sqrt(settle)*.78);
      this.stroke(secondary[2],steering,steering*.76);
    }
    if(this.jaw)this.jaw.rotation.z=gooseJawAngle(e,p.thread);
    this.root.updateMatrixWorld(true);
    for(const joint of this.joints)joint.finish();
    return this;
  }

  private organ(id:JointCode):BossJoint {
    switch(id){
      case 'head': return this.head;
      case 'neck': return this.neck;
      case 'chest':return this.chest;
      case 'elbow.L': return this.sides[0].fore;
      case 'elbow.R': return this.sides[1].fore;
      case 'tip.L': return this.sides[0].tip;
      case 'tip.R': return this.sides[1].tip;
    }
  }
  private stroke(s:Stroke, drive:number, follow:number){
    if(drive===0&&follow===0)return;
    this.organ(s[0]).rotation[s[1]]+=s[2]*drive;
    this.organ(s[3]).rotation[s[4]]+=s[5]*follow;
  }

  // Local rotations are reset by pose() every sample. The hat, hook and
  // other bound costume pieces follow the joints without new draw calls.
  private signal(u:number) {
    const [l,r]=this.sides, head=this.head.rotation, neck=this.neck.rotation;
    const sweep=Math.sin(Math.PI*u), late=u*u, double=Math.sin(2*Math.PI*u)*u;
    switch(this.type) {
      case 'harvest': // Tip the straw brim, then look out from underneath.
        head.z-=.31*sweep; head.x+=.27*u; neck.y-=.21*late; break;
      case 'goose': // Two short honks with a rising chin.
        neck.z+=.22*double+.18*u; head.z+=.15*late; break;
      case 'blackSail': // Sight along the horizon, one wing shading the brow.
        r.upper.rotation.z+=.53*u; r.fore.rotation.y-=.36*late; head.y+=.35*(sweep-late); break;
      case 'harborBoss': // Draw back the actual hook, roll its point inward.
        l.upper.rotation.y-=.43*sweep; l.upper.rotation.z+=.56*late; l.upper.rotation.x+=.37*u; break;
      case 'foundryBoss': // Ratchet both elbows up in sequence.
        l.upper.rotation.z+=.39*(u+sweep*.28); r.upper.rotation.z+=.45*late;
        this.chest.rotation.z-=.16*late; break;
      case 'broodQueen': // Unfold the petal sleeves from wrist to shoulder.
        l.fore.rotation.x+=.52*u; r.fore.rotation.x-=.52*u;
        l.upper.rotation.y-=.34*late; r.upper.rotation.y+=.34*late; head.z+=.17*u; break;
      case 'frostMarshal': // Single crisp salute.
        r.upper.rotation.z+=.57*Math.min(1,1.6*u); r.fore.rotation.y-=.45*u; head.z-=.16*late; break;
      case 'ironGuard': // Lock the pauldrons in front of the face.
        l.upper.rotation.y+=.46*u; r.upper.rotation.y-=.46*u; neck.z-=.26*late; break;
      case 'flameAce': // Bank into the takeoff, eyes level.
        this.chest.rotation.x+=.29*u; head.x-=.18*u;
        l.upper.rotation.z+=.40*u; r.upper.rotation.z-=.32*u; break;
      case 'radarWarden': // Track across the sector, settle on the bearing.
        neck.y+=.51*double; head.y+=.24*sweep; head.x-=.18*late; break;
      case 'pharaohFalcon': // Spread the wings in a stepped fan.
        l.upper.rotation.x+=.43*u; r.upper.rotation.x-=.43*u;
        l.fore.rotation.z+=.44*late; r.fore.rotation.z+=.44*late; neck.z+=.23*u; break;
      case 'teddyBear': // Wind up one paw and tuck the other under the chin.
        l.upper.rotation.z-=.47*sweep; r.fore.rotation.z+=.61*u; head.x-=.26*late; break;
      case 'duckKing': // A measured bow under the crown, followed by a decree.
        neck.z-=.34*sweep; head.z+=.23*late; l.upper.rotation.y-=.48*late; break;
    }
  }

  // Existing costume generators share an authored coordinate system. They
  // don't all have named sockets: reserve explicit attachment bands for hats
  // and shoulder pieces; backpacks, shields and mantles stay on chest.
  costume(x:number,y:number,h:number){
    const ay=Math.abs(y), side=this.sides[y<0?0:1];
    if(this.king)return h>=1.71?this.head:this.chest;
    if(this.type==='ironGuard'&&x>1.09)return this.chest;
    if(this.type==='blackSail'&&y<-1&&h>1.5)return this.chest; // parrot
    if(this.type==='harborBoss'&&ay>=.675&&x>=.08&&h<1.18)return side.upper;
    if(this.type==='harvest'&&ay>.60&&x<.0&&h<2.15)return side.upper;
    if(this.type==='goose'&&h>1.69)return this.head;
    if(this.type==='blackSail'&&x>=.25&&ay<.77&&h>=1.43)return this.head;
    if(h>=1.71 && (x>-.48 || (this.type==='harvest'&&h>2.15)))return this.head;
    if(this.type==='pharaohFalcon'&&h>1.27&&x>=-.21)return this.head;
    if(!this.bear&&ay>=.675&&x<=.41&&x>-.58&&h<1.60)return side.upper;
    return this.chest;
  }

  sew(draw:Sew,trim:string,thread:string){
    for(const side of this.sides){
      const {s,upper,fore,tip,width,knee,foot}=side;
      draw(knee,'smooth',-.04,.42*s,.29,.29,.43,.30,this.bear?'#a57460':'#d58b43');
      if(this.king&&s>0){this.king.sew(this,draw);continue;}
      if(this.bear){
        draw(foot,'heroFur',.08,.42*s,.185,.76,.38,.52,'#bc8366');
        draw(foot,'smooth',.369,.42*s,.18,.24,.23,.38,'#efbf9c');
        draw(upper,'heroFur',.20,s*.92,.88,.94,.63,.62,'#a95873',s*.15,-.36);
        draw(fore,'smooth',.39,s*.99,.78,.32,.60,.59,'#f6d6bd',0,-.34);
        draw(fore,'heroFur',.57,s*1.02,.69,.76,.57,.59,'#bb8469',s*.11,-.29);
        draw(tip,'heroFur',.85,s*1.06,.63,.60,.68,.68,'#d29a7c');
        draw(tip,'smooth',1.10,s*1.06,.55,.13,.29,.37,'#9c5260');
        for(const j of [-1,0,1]){
          draw(tip,'smooth',1.074,s*1.06+j*.155,.734-.051*Math.abs(j),
            .122,.15,.132,'#ac6270');
        }
      }else{
        const y=width*.38;
        draw(upper,'round',-.37,s*y,.83,.96,.82,.49,trim);
        draw(fore,'heroFur',-.62,s*(y+.08),.75,.82,.64,.42,trim);
        draw(tip,'round',-.93,s*(y+.138),.65,.52,.41,.32,trim,s*.13);
        draw(tip,'smooth',-.96,s*(y+.267),.658,.26,.066,.064,thread,s*.12,-.065);
      }
    }
  }
}

const actors=new WeakMap<Enemy,PlushBossRig>();

export function samplePlushBoss(e:Enemy,p:BossPose,yaw:number,walk:number,time:number,width:number,scale=e.r*1.2,jx=0,jy=0){
  let rig=actors.get(e);
  if(!rig||rig.type!==e.type){
    rig=new PlushBossRig(e.type,width);
    actors.set(e,rig);
  }
  return rig.pose(e,p,yaw,walk,time,scale,jx,jy);
}

