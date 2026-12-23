import type { Enemy } from './game';
import { catStep, catVisible } from './cookie-cat-fight';
interface Style { lift:number; lean:number; turn:number; spread:number; accent:number; rate:number }
const style=(lift:number,lean:number,turn:number,spread:number,accent:number,rate:number):Style=>({lift,lean,turn,spread,accent,rate});
const costumes: Partial<Record<Enemy['type'],Style>> = {
 harvest:style(.18,.14,.18,.19,.07,.92),goose:style(.24,.26,.08,.06,.06,1.75),
 blackSail:style(.25,.13,.23,.29,.11,1.15),harborBoss:style(.11,.27,.18,.2,.08,.77),
 foundryBoss:style(.09,.31,.08,.23,.1,.61),broodQueen:style(.21,.10,.22,.30,.10,.81),
 frostMarshal:style(.17,.12,.16,.20,.09,1.04),ironGuard:style(.08,.32,.05,.20,.07,.55),
 flameAce:style(.34,.23,.12,.25,.08,1.45),radarWarden:style(.20,.08,.29,.18,.09,.89),
 pharaohFalcon:style(.31,.15,.20,.32,.105,.94),teddyBear:style(.29,.18,.18,.28,.14,1.31),
 duckKing:style(.26,.13,.25,.23,.11,.76),cookieCat:style(.20,.18,.16,.12,.06,.95),
};
export interface BossPose { bend:number; tip:number; z:number; twist:number; spread:number; stride:number; gesture:number; frostCellBrace?:number; thread?: BossThreadMotion }
// Keep the original pad cadence and anticipation. Only soften Bear's body.
export function teddyParadePose(time:number,next:number,quiet=false):BossPose{
 const beat=time-1.32-(next-1)*.69;
 const bounce=next>0&&beat<.37?Math.sin(Math.max(0,beat)/.37*Math.PI):0;
 const lift=Math.max(0,1-Math.abs(beat-.46)*3.7);
 const b=quiet?bounce*.35:bounce, l=quiet?lift*.40:lift;
 return {bend:.15*l-.25*b,tip:.23*b,z:10*l-5*b,twist:.13*l,spread:.19*l,stride:0,gesture:l};
}
export interface BossThreadMotion { gooseQuakeRelease?:number; organWind?:number; organRelease?:number; organTurn?:number; quiet?:boolean; characterIdle?:number; flourish?:number; entrance:number; breath:number; drift:number; brake:number; draw:number; snap:number; flinch:number }
const TAU=Math.PI*2;
// Normalized bounded mass/spring response: settles at exactly zero rather than drifting.
const rebound=(age:number, duration:number, cycles:number)=>{
 const u=clamp(age/duration);
 return u>=1?0:Math.sin(u*TAU*cycles)*(1-u)**2;
};
export function bossKeepsakeSettle(age:number,quiet=false) {
 // The pre-existing ghost is opaque first, then clears at .62 s. Peak after
 // that opacity window so the keepsake can actually be seen to land.
 const delay=.56, duration=.37, q=quiet?.4:1;
 const t=clamp((age-delay)/duration);
 return {lift:t>=1?0:14*q*Math.sin(Math.PI*t)*(1-t)**.65,roll:.15*q*rebound(age-delay,duration,1.2)};
}
type Memory={organWind:boolean; organStage:string; organCount:number; organReleasedAt:number; turnInput:number; turnAt:number; wind:boolean;skill:string;cue:number;release:number;moving:number;stop:number; seen:number;clock:number;aim:number;drift:number;stopAt:number;strikeAt:number;hitAt:number;flash:number;active:boolean;hidden:boolean};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const u=clamp(x);return u*u*(3-2*u);};

// Render-only memory. Timing and attack footprints still come from the combat simulation.
export class BossChoreography {
 private readonly traces=new WeakMap<Enemy,Memory>();
 sample(e:Enemy,time:number,dt:number,windup=.7,quiet=false):BossPose|undefined {
  const a=costumes[e.type];
  if(!a)return;
  const cat=e.type==='cookieCat'?e.catFight:undefined;
  const hidden=e.type==='cookieCat'&&!catVisible(e);
  const wind=cat?.step==='wind'||!!e.special?.endsWith('Wind') && e.specialT>0;
  const skill=cat?.move??e.castSkill??e.special??'';
  const t=wind?(cat?smooth(catStep(cat)):smooth(1-e.specialT/Math.max(.01,windup))):0;
  const move=clamp(Math.hypot(e.vx,e.vy)/155);
  const previous=this.traces.get(e);
  const stale=!!previous&&time-previous.clock>.85;
  const fresh=!previous||time<previous.clock||stale;
  const memo=(!fresh&&previous)||{organWind:false,organStage:'',organCount:e.castCount,organReleasedAt:-Infinity,turnInput:0,turnAt:-Infinity,
    wind:false,skill,cue:0,release:0,moving:move,stop:0,
    seen:stale&&previous?previous.seen:time,clock:time,aim:e.aim,drift:0,stopAt:-Infinity,strikeAt:-Infinity,hitAt:-Infinity,flash:stale?e.flash:0,active:false,hidden};
  const step=Math.max(0,Math.min(.07,dt));
  const aimDiff=Math.atan2(Math.sin(e.aim-memo.aim),Math.cos(e.aim-memo.aim));
  const rate=Math.max(-1,Math.min(1,aimDiff/Math.max(.04,step*8)));
  memo.drift+=(rate-memo.drift)*(1-Math.exp(-step*10));
  if(memo.moving>.32&&move<.14)memo.stopAt=time;
  const striking=cat?.step==='act'||e.special==='charge';
  // Interrupted telegraphs do not get a successful attack accent.
  if((striking&&!memo.active)||(memo.wind&&!wind&&memo.cue>.64&&e.stunT<=0&&e.special!=='stun'))memo.strikeAt=time;
  if(e.flash>memo.flash+.002)memo.hitAt=time;
  if(memo.hidden&&!hidden&&cat?.step==='act')memo.seen=time;
  const mag=quiet?.36:1;
  const thread={entrance:wind?0:mag*(1-smooth((time-memo.seen)/.38)),breath:(.5+.5*Math.sin(time*a.rate*2.9+e.id*.83))*(1-move)*(1-t),
    drift:memo.drift*mag,brake:mag*rebound(time-memo.stopAt,.32,1.25),draw:t,
    snap:mag*rebound(time-memo.strikeAt+.035,.38,1.18),flinch:mag*rebound(time-memo.hitAt+.037,.31,1.32)};
  // These tracks observe the already-resolved move, never call the combat engine.
  // Old flourish/release continues to serve the original tactical art.
  const teddy=e.teddyPounce;
  const off=hidden||e.dead||e.stunT>0||e.special==='stun';
  const organStage=cat?.step??teddy?.stage??e.special??'';
  const organWind=!off&&(wind||teddy?.stage==='wind');
  const nativeStart=cat?.step==='act'||teddy?.stage==='air'||e.special==='charge'||e.special==='heatWave';
  const start=!off&&!fresh&&memo.organWind&&!organWind&&nativeStart&&organStage!==memo.organStage;
  const counted=!off&&!fresh&&memo.organWind&&e.castCount>memo.organCount;
  if(off||organWind)memo.organReleasedAt=-Infinity;
  if(start||counted)memo.organReleasedAt=time;
  const shownWind=cat?.step==='wind'?t:teddy?.stage==='wind'?smooth(teddy.t/Math.max(.01,teddy.duration)):t;
  const releaseAge=time-memo.organReleasedAt;
  const organRelease=off||organWind?0:Math.max(0,1-releaseAge/.34)**2;
  if(!fresh&&step>0&&Math.abs(aimDiff)>1e-5){
    memo.turnInput=Math.max(-1,Math.min(1,aimDiff/(step*5)));
    memo.turnAt=time;
  }
  if(off||move<.08){memo.turnAt=-Infinity;memo.turnInput=0;}
  const organTurn=off||organWind?0:memo.turnInput*move*Math.max(0,1-(time-memo.turnAt)/.12);
  memo.organWind=organWind;memo.organStage=organStage;memo.organCount=e.castCount;
  memo.clock=time;memo.aim=e.aim;memo.active=striking;memo.flash=e.flash;memo.hidden=hidden;
  if(wind){memo.cue=t;memo.skill=skill;memo.release=0;}
  else if(memo.wind && memo.cue>.56) memo.release=.44;
  else memo.release=Math.max(0,memo.release-step);
  if(move<.12 && memo.moving>.3)memo.stop=.24;
  else memo.stop=Math.max(0,memo.stop-step);
  memo.wind=wind;memo.moving=move;this.traces.set(e,memo);
  const recoil=memo.release>0 ? Math.sin(Math.PI*memo.release/.44)*(memo.release/.44+.25) : 0;
  const braking=memo.stop/.24*(1-move);
  const idle=Math.sin(time*a.rate*3.3)*(1-move)*(1-t);
  const sway=Math.sin(time*a.rate*2.2+.9)*(1-move)*(1-t);
  const phase=e.phase>0?1.08:1;
  const pose={bend:a.accent*.6*idle,tip:a.lean*(.43*move+.72*braking),z:a.lift*idle*.24,
    twist:a.turn*sway*.38,spread:a.spread*(.20+sway*.14)*move,stride:1+.44*move,gesture:.13+.10*idle};
  const active=wind?skill:memo.skill;
  if(wind||recoil>0){
   if(/charge|surf/.test(active)){
    pose.tip+=a.lean*(.85*t+1.45*recoil);pose.bend-=.22*t+.09*recoil;
    pose.spread+=a.spread*(recoil*.7-.45*t);
   }else if(/quake|slam|reap|stomp/.test(active)){
    pose.z+=a.lift*1.1*t-.12*recoil;pose.tip-=.18*t;pose.tip+=.34*recoil;
    pose.twist+=a.turn*(.65*t-1.15*recoil);pose.spread+=a.spread*(.4*t+recoil);
   }else if(/summon|mark|pulse|tide|honk/i.test(active)){
    pose.z+=a.lift*(t*.63+recoil*.40);pose.spread+=a.spread*(1.4*t+recoil*.58);
    pose.twist+=a.turn*(.7*t-.32*recoil);pose.tip+=a.lean*(-t*.55+recoil*.33);
   }else{
    pose.tip+=a.lean*(-.62*t+recoil*.92);pose.bend-=a.accent*t*.65;
    pose.spread+=a.spread*(t*.9+recoil*.82);pose.twist+=a.turn*(t*.6-recoil*.55);
   }
   pose.gesture=clamp(Math.max(t,recoil));
  }
  const hit=clamp(e.flash/.09);
  pose.bend*=phase;pose.tip=pose.tip*phase-hit*.085;
  pose.z-=hit*.034;pose.spread*=phase;
  pose.bend+=a.accent*(.45*thread.breath-.95*thread.entrance+.58*thread.flinch);
  pose.tip+=a.lean*(.5*thread.entrance+.88*thread.brake-.24*thread.snap);
  pose.z+=a.lift*(.21*thread.breath-.78*thread.entrance+.43*thread.snap);
  pose.twist+=a.turn*(.60*thread.drift-.32*thread.flinch);
  pose.spread+=a.spread*(.28*thread.snap-.20*thread.entrance);
  // Carry the last sampled wind-up through recovery. No idle oscillation.
  const flourish=hidden?0:mag*(wind?t:memo.cue*smooth(memo.release/.44));
  const isResting=!quiet&&!hidden&&!wind&&!striking&&memo.release===0&&cat?.step!=='counter'&&e.stunT<=0&&e.special!=='stun';
  const characterIdle=isResting?(1-move)**2:0;
  return {...pose,thread:{...thread,flourish,quiet,characterIdle,
    organWind:quiet||!organWind?0:shownWind,organRelease:quiet?0:organRelease,organTurn:quiet?0:organTurn,
    gooseQuakeRelease:!quiet&&e.type==='goose'&&memo.skill==='quake'&&e.special===null&&(e.echo??0)===0?organRelease:0}};
 }
}
