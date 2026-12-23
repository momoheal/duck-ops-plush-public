import type { CharacterId } from './data';
import type { HeroPose } from './hero-actor-motion';

const clamp = (p:number) => Math.max(0,Math.min(1,p));
const ease = (p:number) => { p=clamp(p); return p*p*(3-2*p); };
const rise = (p:number,a:number,b:number) => ease((p-a)/(b-a));
const hold = (p:number,a:number,b:number,c:number,d:number) => rise(p,a,b)*(1-rise(p,c,d));
const bounce = (p:number,a:number,b:number) => {
  const t=(p-a)/(b-a);
  return t>0&&t<1?4*t*(1-t):0;
};
const wing = (forward=0,inwards=0,lift=0,pitch=0,yaw=0) => ({forward,inwards,lift,pitch,yaw});

/** Cosmetic timelines in normalized extraction time. No world displacement or weapon effects. */
export function sampleHeroCelebration(id:CharacterId,time:number,duration:number): {pose:HeroPose;yaw:number;hop:number} {
  const p=clamp(time/Math.max(.001,duration));
  const pose:HeroPose={gesture:'idle',lean:0,squash:0,headYaw:0,headDip:0,handDip:0,handBack:0,left:wing(),right:wing()};
  let yaw=0,hop=0;
  switch(id) {
    case 'duck': { // Rally salute, then a proud nod.
      const a=hold(p,.06,.19,.54,.78), nod=bounce(p,.53,.85);
      pose.right=wing(.38*a,.09*a,.48*a,1.04*a,-.24*a);
      pose.left=wing(-.13*a,-.05*a,.04*a,-.2*a);
      pose.lean=-.08*a;
      pose.headDip=.13*nod;
      break;
    }
    case 'pilot': { // Airplane banking from one wingtip to the other.
      const a=hold(p,.04,.23,.68,.94);
      const bank=a*Math.cos((p-.24)*Math.PI*3);
      pose.left=wing(-.15*a,-.36*a,.27*a+.22*bank,.32*a+bank,-.72*a);
      pose.right=wing(-.15*a,-.36*a,.27*a-.22*bank,.32*a-bank,.72*a);
      pose.headYaw=.33*bank;
      yaw=.62*bank;
      hop=.36*bounce(p,.19,.78);
      break;
    }
    case 'tank': { // Wind up, stomp, flex both wings.
      const wind=bounce(p,.06,.35), a=hold(p,.30,.40,.68,.95), stomp=bounce(p,.42,.61);
      pose.squash=.20*wind+.12*stomp;
      pose.lean=.14*wind-.19*a;
      pose.headDip=.12*wind-.10*a;
      pose.left=wing(.14*a,-.24*a,.31*a,.85*a,-.55*a);
      pose.right=wing(.14*a,-.24*a,.31*a,.85*a,.55*a);
      hop=.24*bounce(p,.27,.46);
      break;
    }
    case 'scout': { // Quiet victory signal followed by a sidelong glance.
      const a=hold(p,.11,.24,.55,.85), look=hold(p,.35,.56,.71,.94);
      pose.left=wing(.31*a,.02*a,.42*a,.92*a,.24*a);
      pose.right=wing(-.25*a,.07*a,-.12*a,-.35*a);
      pose.squash=.08*a;
      pose.headYaw=-.44*look;
      yaw=.50*a;
      break;
    }
    case 'hamster': { // Pat the bulging cheeks, twice.
      const first=bounce(p,.14,.39), second=bounce(p,.40,.65), a=hold(p,.08,.23,.67,.91);
      const pat=first+second;
      pose.left=wing(.42*a,.23*a,.28*a+.16*first,.61*a+.28*first,.17*a);
      pose.right=wing(.42*a,.23*a,.28*a+.16*second,.61*a+.28*second,-.17*a);
      pose.squash=.09*pat;
      pose.headDip=.07*pat;
      break;
    }
    case 'rabbit': { // Two springy hops, ears dipping to catch each landing.
      const one=bounce(p,.12,.36), two=bounce(p,.43,.75);
      const dip=bounce(p,.03,.13)+bounce(p,.35,.46)+bounce(p,.74,.89);
      hop=.34*one+.62*two;
      pose.squash=.17*dip;
      pose.headDip=.13*dip;
      pose.left=wing(-.23*one+.18*two,-.15*two,.36*one+.45*two,.97*one+.67*two);
      pose.right=wing(.18*one-.23*two,-.15*one,.45*one+.36*two,.67*one+.97*two);
      yaw=.22*(one-two);
      break;
    }
    case 'gull': { // Unhurried bow with a wide feather fan.
      const a=hold(p,.08,.36,.59,.96);
      pose.lean=.32*a;
      pose.headDip=.31*a;
      pose.squash=.05*a;
      pose.left=wing(-.22*a,-.39*a,.04*a,-.32*a,-.74*a);
      pose.right=wing(-.22*a,-.39*a,.04*a,-.32*a,.74*a);
      break;
    }
    case 'chick': { // Windmill twirl, hands sweep around opposite sides.
      const a=hold(p,.08,.23,.72,.94), wobble=a*Math.cos(p*Math.PI*8);
      yaw=Math.PI*2*rise(p,.19,.78);
      pose.headYaw=.24*wobble;
      pose.left=wing(.26*wobble,-.21*a,.22*a+.19*wobble,.52*a+.33*wobble,-.40*a);
      pose.right=wing(-.26*wobble,-.21*a,.22*a-.19*wobble,.52*a-.33*wobble,.40*a);
      hop=.24*bounce(p,.29,.64);
      break;
    }
  }
  return {pose,yaw,hop};
}
