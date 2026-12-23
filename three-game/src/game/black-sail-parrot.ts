import { BOSS_COUNTERS } from './boss-links';

type Tow={id:string;age:number;duration:number;seams:readonly unknown[]};
type Actor={dead:boolean;special:unknown;specialT:number;stunT:number;link?:Tow};

// Watch the existing counter's result; never affect the roll, towline, or stun.
export class ParrotStartle {
  private readonly samples=new WeakMap<Actor,{time:number;tow?:Tow;start?:number}>();
  sample(e:Actor,time:number,quiet:boolean,active:boolean) {
    if (quiet||!active||e.dead||e.stunT>0||!Number.isFinite(time)) {this.samples.delete(e);return 0;}
    const rule=BOSS_COUNTERS.blackSail;
    const old=this.samples.get(e);
    const live=e.link?.id==='blackSail'&&e.link.seams.length&&e.link.age<e.link.duration?e.link:undefined;
    const continuous=!!old&&time>=old.time&&time-old.time<=.16;
    let start=continuous?old.start:undefined;
    if(e.link||e.special!=='stun'||!(e.specialT>0&&e.specialT<=rule.stun)) start=undefined;
    if(continuous&&old.tow&&!e.link&&e.special==='stun'&&e.specialT>=rule.stun-.16&&e.specialT<=rule.stun&&
      old.tow.age>=rule.grace&&old.tow.age<old.tow.duration) start=time;
    this.samples.set(e,{time,tow:live,start});
    const age=start===undefined?-1:time-start;
    if(!(age>0&&age<.42))return 0;
    const t=age<.13?age/.13:(.42-age)/.29;
    return t*t*(3-2*t);
  }
}

export type ParrotWingPart=(shape:'smooth',dx:number,dy:number,z:number,w:number,h:number,d:number,color:string,yaw?:number,lift?:number)=>void;
export function stampStartledParrot(part:ParrotWingPart,z:number,startle:number) {
  if (!(startle>0)) return;
  for(const s of [-1,1]) {
    const edge=startle*(s<0?1:.78);
    // Feather pads open from the seated cloth trunk. No detached tips or flight.
    part('smooth',-.27-edge*.10,-1.15+s*(.125+edge*.185),z+.035+edge*.27,
      .40,.18,.35,s<0?'#63b898':'#4b9775',s*(.18+edge*.28),-.20-edge*.68);
  }
}
