import type { Enemy } from './game';
interface Style { lift:number; lean:number; turn:number; spread:number; accent:number; rate:number }
const style=(lift:number,lean:number,turn:number,spread:number,accent:number,rate:number):Style=>({lift,lean,turn,spread,accent,rate});
const costumes: Partial<Record<Enemy['type'],Style>> = {
 harvest:style(.18,.14,.18,.19,.07,.92),goose:style(.24,.26,.08,.06,.06,1.75),
 blackSail:style(.25,.13,.23,.29,.11,1.15),harborBoss:style(.11,.27,.18,.2,.08,.77),
 foundryBoss:style(.09,.31,.08,.23,.1,.61),broodQueen:style(.21,.10,.22,.30,.10,.81),
 frostMarshal:style(.17,.12,.16,.20,.09,1.04),ironGuard:style(.08,.32,.05,.20,.07,.55),
 flameAce:style(.34,.23,.12,.25,.08,1.45),radarWarden:style(.20,.08,.29,.18,.09,.89),
 pharaohFalcon:style(.31,.15,.20,.32,.105,.94),teddyBear:style(.29,.18,.18,.28,.14,1.31),
 duckKing:style(.26,.13,.25,.23,.11,.76),
};
export interface BossPose { bend:number; tip:number; z:number; twist:number; spread:number; stride:number; gesture:number }
type Memory={wind:boolean;skill:string;cue:number;release:number;moving:number;stop:number};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const u=clamp(x);return u*u*(3-2*u);};

// Render-only memory. Timing and attack footprints still come from the combat simulation.
export class BossChoreography {
 private readonly traces=new WeakMap<Enemy,Memory>();
 sample(e:Enemy,time:number,dt:number,windup=.7):BossPose|undefined {
  const a=costumes[e.type];
  if(!a)return;
  const wind=!!e.special?.endsWith('Wind') && e.specialT>0;
  const skill=e.castSkill??e.special??'';
  const t=wind?smooth(1-e.specialT/Math.max(.01,windup)):0;
  const move=clamp(Math.hypot(e.vx,e.vy)/155);
  const memo=this.traces.get(e)??{wind:false,skill,cue:0,release:0,moving:move,stop:0};
  const step=Math.max(0,Math.min(.07,dt));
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
  return pose;
 }
}
