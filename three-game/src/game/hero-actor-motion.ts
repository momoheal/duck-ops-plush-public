import type { CharacterId } from './data';

export type HeroGesture = 'idle' | 'move' | 'search' | 'heal' | 'reload' | 'swap' | 'extract';
export interface HeroMotionInput {
  id: CharacterId;
  dt: number;
  time: number;
  walk: number;
  speed: number;
  slot: number;
  protected?: boolean;
  search?: number;
  healing?: number;
  reloading?: number;
}

interface WingPose { forward: number; inwards: number; lift: number; pitch: number; yaw: number }
export interface FootPose { fwd: number; lift: number; splay?: number }
export interface HeroPose {
  gesture: HeroGesture;
  lean: number; squash: number; headYaw: number; headDip: number;
  handDip: number; handBack: number;
  left: WingPose; right: WingPose;
  bodyPitch?: number;
  bodyRoll?: number;
  headRoll?: number;
  footL?: FootPose;
  footR?: FootPose;
  tailWag?: number;
  tailLift?: number;
}

const clamp = (v: number, lo=0, hi=1) => Math.min(hi,Math.max(lo,v));
const blend = (a: number,b: number,t: number) => a+(b-a)*t;
const ease = (t: number) => { t=clamp(t); return t*t*(3-2*t); };
const pulse = (t: number) => Math.sin(Math.PI*clamp(t));
const wave = (s: number) => Math.sin(s*2*Math.PI);
const personality: Record<CharacterId, readonly [number,number,number]> = {
  duck:[1,1,.04], chick:[1.18,1.08,.29], pilot:[.98,1.14,.64], tank:[.75,.77,.48],
  scout:[1.27,1.17,.92], rabbit:[1.13,1.13,.20], hamster:[.88,.91,.81], gull:[.94,1.04,.51],
};
const wing = (forward=0,inwards=0,lift=0,pitch=0,yaw=0): WingPose => ({forward,inwards,lift,pitch,yaw});
const neutral = (): HeroPose => ({gesture:'idle',lean:0,squash:0,headYaw:0,headDip:0,handDip:0,handBack:0,left:wing(),right:wing()});
interface Track { rest: number; speed: number; launch: number; brake: number; slot: number; swap: number; pose: HeroPose }


// Beats use seconds since the gesture began, with separate anticipation and return.
// The right wing stays near its grip so the same silhouette works armed or unarmed.
const beat = (s: number, begin: number, peak: number, end: number) =>
  ease((s-begin)/(peak-begin))*ease((end-s)/(end-peak));
function signatureIdle(id: CharacterId, s: number, t: HeroPose): void {
  const b=(start:number,peak:number,end:number)=>beat(s,start,peak,end);
  switch(id) {
    case 'duck': { // Settle the scarf, then nod.
      const tuck=b(.05,.44,.86), nod=b(.68,.91,1.24);
      t.left=wing(.34*tuck,.30*tuck,.26*tuck,.43*tuck,-.10*tuck);
      t.headDip+=.14*tuck+.19*nod; t.headYaw-=.20*tuck; t.lean+=.09*nod;
      break;
    }
    case 'pilot': { // Tap the goggles; lift the chin as if checking the sky.
      const tap=b(.05,.42,.78), sky=b(.51,.99,1.48);
      t.left=wing(.27*tap,.07*tap,.48*tap,.58*tap,-.19*tap);
      t.headDip-=.19*sky; t.headYaw+=.16*sky; t.lean-=.12*sky;
      break;
    }
    case 'tank': { // Sink under the pack, then hitch the shoulder strap twice.
      const weight=b(0,.48,1.38), shrug=b(.24,.46,.66)+.7*b(.66,.85,1.13);
      t.squash+=.18*weight; t.headDip+=.13*weight; t.lean-=.10*weight;
      t.left=wing(-.18*shrug,.12*shrug,.31*shrug,.51*shrug,-.16*shrug);
      t.right.lift+=.07*shrug;
      break;
    }
    case 'scout': { // Lean into a low sweep, looking from one side to the other.
      const duck=b(0,.57,1.42), scan=b(.12,.43,.78)-b(.65,.96,1.37);
      t.squash+=.17*duck; t.lean+=.24*duck; t.headYaw+=.59*scan;
      t.headDip+=.08*duck; t.left=wing(-.19*duck,-.12*duck,-.10*duck,-.25*duck);
      break;
    }
    case 'hamster': { // Pat the pocket and tilt down to check what is inside.
      const glance=b(.08,.57,1.4), pat=b(.31,.48,.67)+b(.66,.83,1.03);
      t.left=wing(.25*glance,.24*glance,.12*glance-.15*pat,.33*pat,.24*glance);
      t.headDip+=.27*glance; t.headYaw-=.26*glance; t.lean+=.14*glance;
      break;
    }
    case 'rabbit': { // Two curious sniffs with a quick turn between them.
      const sniff=b(.06,.30,.56)+b(.68,.90,1.2), turn=b(.23,.63,1.32);
      t.headDip-=.21*sniff; t.headYaw+=.43*turn; t.lean+=.18*sniff;
      t.squash-=.07*sniff; t.left=wing(.08*sniff,-.12*turn,.09*sniff,.14*sniff);
      break;
    }
    case 'gull': { // One slow shoulder stretch, then look back over it.
      const spread=b(.05,.66,1.59), back=b(.45,.91,1.44);
      t.left=wing(-.24*spread,-.52*spread,.27*spread,-.39*spread,-.40*spread);
      t.headYaw-=.42*back; t.headDip-=.11*spread; t.lean-=.12*spread;
      break;
    }
    case 'chick': { // Two impatient feather flicks and a tiny puff-up.
      const flick=b(.12,.29,.52)-.65*b(.55,.72,.94), puff=b(.68,.97,1.29);
      t.left=wing(.16*flick,-.20*Math.abs(flick),.27*flick,.44*flick,-.32*flick);
      t.squash-=.11*puff; t.headDip-=.11*puff; t.headYaw+=.23*flick;
      t.right.yaw+=.09*flick;
      break;
    }
  }
}

/** Presentation only. Never touches input, world coordinates, or gameplay timers. */
export class HeroActorMotion {
  private readonly tracks = new WeakMap<object,Track>();
  sample(actor: object, s: HeroMotionInput): HeroPose {
    let m=this.tracks.get(actor);
    const desired=clamp((s.speed-13)/145);
    if(!m){
      m={rest:0,speed:desired,launch:0,brake:0,slot:s.slot,swap:0,pose:neutral()};
      this.tracks.set(actor,m);
    }
    const dt=clamp(s.dt,0,.08);
    if(s.protected){
      // Rolls, hits, vehicle and scripted victory keep their existing framing.
      m.slot=s.slot;m.speed=desired;m.launch=m.brake=m.swap=m.rest=0;
      return m.pose=neutral();
    }
    if (m.speed < .18 && desired>.45) {m.launch=1;m.brake=0;}
    if (m.speed > .45 && desired<.13) {m.brake=1;m.launch=0;}
    if(s.slot!==m.slot){m.slot=s.slot;m.swap=1;}
    m.speed=blend(m.speed,desired,1-Math.exp(-dt*23));
    m.launch=Math.max(0,m.launch-dt*5.7);
    m.brake=Math.max(0,m.brake-dt*4.2);
    m.swap=Math.max(0,m.swap-dt*3.8);
    const [pace,amount,seed]=personality[s.id];
    const t=neutral();
    const moving=m.speed;
    const stride=Math.sin(s.walk);
    const breath=wave(s.time*(.53*pace)+seed);
    const idleClock=s.time*.26*pace+seed, idlePhase=idleClock%1;
    const peep=pulse((idlePhase-.25)/.48)*(Math.floor(idleClock)%2?-1:1);
    t.gesture=moving>.12?'move':'idle';
    t.lean=(.14*moving+.27*m.launch-.16*m.brake)*amount;
    t.squash=.15*m.brake + .018*breath*(1-moving);
    t.headYaw=.2*peep*(1-moving);
    t.headDip=.058*breath*(1-moving)+.087*m.brake;
    const step=stride*moving*amount;
    t.left=wing(.24*step,-.07*moving, .13*step+ .09*moving, .38*step, -.08*step);
    t.right=wing(-.24*step,-.07*moving,-.13*step+ .09*moving,-.38*step, .08*step);
    if (s.healing !== undefined) {
      const progress=clamp(s.healing), envelope=ease(progress/.16)*ease((1-progress)/.17);
      t.gesture='heal';t.lean=.12*envelope;t.squash=.10*envelope;t.headDip=.20*envelope;t.headYaw=-.18*envelope;
      t.left=wing(.43*envelope,.40*envelope,.17*envelope,.48*envelope,.18*envelope);
      t.right=wing((.48+.07*wave(progress*3))*envelope,.43*envelope,.20*envelope,.46*envelope,-.22*envelope);
      t.handDip=.30*envelope;t.handBack=.19*envelope;
    } else if (s.search !== undefined && desired<.44) {
      const reach=ease(s.search/.28);
      t.gesture='search';t.lean=.25*reach;t.squash=.24*reach;t.headDip=.24*reach;t.headYaw=-.12*reach;
      t.left=wing(.21*reach,.08*reach,-.14*reach,-.37*reach,.12*reach);
      t.right=wing((.40+.08*wave(s.search*2))*reach,.13*reach,-.21*reach,-.62*reach,-.13*reach);
      t.handDip=.34*reach;t.handBack=.24*reach;
    } else if(s.reloading!==undefined || m.swap>0){
      const swap=s.reloading===undefined;
      const p=swap?1-m.swap:clamp(s.reloading!);
      // Abstract toy-gear mime: a tuck, glance and ready-up, not mechanics.
      const tuck=ease(p/.21)*ease((1-p)/.24);
      t.gesture=swap?'swap':'reload';t.lean-=.10*tuck;t.squash+=.045*tuck;t.headDip+=.19*tuck;t.headYaw-=.21*tuck;
      t.left=wing(.24*tuck,.31*tuck,.08*tuck,.27*tuck,.19*tuck);
      t.right=wing(.25*tuck,.26*tuck,.12*tuck,-.30*tuck,-.16*tuck);
      t.handDip=.29*tuck;t.handBack=.28*tuck;
    }
    if (t.gesture==='idle' && s.speed<13 && s.search===undefined) {
      m.rest+=dt;
      const interval=5.5+seed*2;
      const signatureTime=(m.rest+interval-(.70+seed*.48))%interval;
      signatureIdle(s.id,signatureTime,t);
    } else m.rest=0;
    const k=1-Math.exp(-dt*(t.gesture==='move'?19:15));
    const p=m.pose;
    const w=(a:WingPose,b:WingPose)=>wing(blend(a.forward,b.forward,k),blend(a.inwards,b.inwards,k),blend(a.lift,b.lift,k),blend(a.pitch,b.pitch,k),blend(a.yaw,b.yaw,k));
    return m.pose={gesture:t.gesture,lean:blend(p.lean,t.lean,k),squash:blend(p.squash,t.squash,k),headYaw:blend(p.headYaw,t.headYaw,k),
      headDip:blend(p.headDip,t.headDip,k),handDip:blend(p.handDip,t.handDip,k),handBack:blend(p.handBack,t.handBack,k),left:w(p.left,t.left),right:w(p.right,t.right)};
  }
}

/** Chestnut takes the next walking step, then hugs herself and shakes it off. */
export function chestnutReliefPose(base:HeroPose, age:number): HeroPose {
  if (age<=.13 || age>=1.38) return base;
  const ease=(x:number)=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t);};
  const tuck=ease((age-.13)/.33)*ease((1.38-age)/.35);
  const shiver=Math.sin((age-.39)*33)*ease((age-.39)/.12)*ease((1.04-age)/.23);
  const hug=(p:WingPose, side:number)=>wing(
    p.forward*(1-tuck)+(.41+.025*shiver)*tuck,
    p.inwards*(1-tuck)+.51*tuck,
    p.lift*(1-tuck)+(.28+side*.024*shiver)*tuck,
    p.pitch*(1-tuck)+.46*tuck,
    p.yaw*(1-tuck)+side*.27*tuck);
  return {...base, lean:base.lean+.09*tuck, squash:base.squash+.11*tuck,
    headDip:base.headDip+.13*tuck, headYaw:base.headYaw+.19*shiver,
    left:hug(base.left,1),right:hug(base.right,-1)};
}
