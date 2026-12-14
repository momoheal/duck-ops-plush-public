import type { CharacterId } from './data';

export type HeroGesture = 'idle' | 'move' | 'search' | 'heal' | 'reload' | 'swap';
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
export interface HeroPose {
  gesture: HeroGesture;
  lean: number; squash: number; headYaw: number; headDip: number;
  handDip: number; handBack: number;
  left: WingPose; right: WingPose;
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
interface Track { speed: number; launch: number; brake: number; slot: number; swap: number; pose: HeroPose }

/** Presentation only. Never touches input, world coordinates, or gameplay timers. */
export class HeroActorMotion {
  private readonly tracks = new WeakMap<object,Track>();
  sample(actor: object, s: HeroMotionInput): HeroPose {
    let m=this.tracks.get(actor);
    const desired=clamp((s.speed-13)/145);
    if(!m){
      m={speed:desired,launch:0,brake:0,slot:s.slot,swap:0,pose:neutral()};
      this.tracks.set(actor,m);
    }
    const dt=clamp(s.dt,0,.08);
    if(s.protected){
      // Rolls, hits, vehicle and scripted victory keep their existing framing.
      m.slot=s.slot;m.speed=desired;m.launch=m.brake=m.swap=0;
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
    const k=1-Math.exp(-dt*(t.gesture==='move'?19:15));
    const p=m.pose;
    const w=(a:WingPose,b:WingPose)=>wing(blend(a.forward,b.forward,k),blend(a.inwards,b.inwards,k),blend(a.lift,b.lift,k),blend(a.pitch,b.pitch,k),blend(a.yaw,b.yaw,k));
    return m.pose={gesture:t.gesture,lean:blend(p.lean,t.lean,k),squash:blend(p.squash,t.squash,k),headYaw:blend(p.headYaw,t.headYaw,k),
      headDip:blend(p.headDip,t.headDip,k),handDip:blend(p.handDip,t.handDip,k),handBack:blend(p.handBack,t.handBack,k),left:w(p.left,t.left),right:w(p.right,t.right)};
  }
}
