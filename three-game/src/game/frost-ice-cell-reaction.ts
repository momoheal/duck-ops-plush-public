type Cell={id:string;age:number;duration:number;ice?:readonly {dead:boolean}[]};
type Actor={link?:Cell;dead:boolean;special:unknown;specialT:number};

// Weak, render-only observation: never synthesize gameplay events.
export class FrostCellReaction {
  private readonly samples=new WeakMap<Actor,{time:number;cell?:Cell;start?:number}>();
  sample(e:Actor,time:number,quiet:boolean,active:boolean):number {
    if (!active || quiet || e.dead || !Number.isFinite(time)) {this.samples.delete(e);return 0;}
    const old=this.samples.get(e);
    const current=e.link?.id==='frostMarshal' && e.link.age<e.link.duration && !!e.link.ice?.some(w=>!w.dead) ? e.link : undefined;
    const continuous=!!old && time>=old.time && time-old.time<=.18;
    let start=continuous ? old.start : undefined;
    if (current || e.link || e.special!=='stun' || !(e.specialT>0 && e.specialT<=.900001)) start=undefined;
    if (continuous && old.cell && !e.link && e.special==='stun' && e.specialT>=.72 && e.specialT<=.900001 &&
      old.cell.age<old.cell.duration && old.cell.ice?.length && old.cell.ice.every(w=>w.dead)) start=time;
    this.samples.set(e,{time,cell:current,start});
    const age=start===undefined ? -1 : time-start;
    if (!(age>0 && age<.39)) return 0;
    const t=age<.12 ? age/.12 : (.39-age)/.27;
    return t*t*(3-2*t);
  }
}
