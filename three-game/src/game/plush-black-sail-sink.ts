
/** Presentation-only keyframes for the toy Black Sail's breakup. */
export type BlackSailSection = 'stern'|'bow'|'rig'|'wake';

export const BLACK_SAIL_SINK_SECONDS = 3.4;

const clamp = (n:number) => Math.max(0,Math.min(1,n));
const beat = (progress:number,start:number,end:number) => {
  const n=clamp((progress-start)/(end-start));
  return n*n*(3-2*n);
};

export function blackSailMotion(section:BlackSailSection,sunk:number,time:number) {
  const u=clamp(sunk), bob=2*Math.sin(time*2.8)*(1-beat(u,.12,.52));
  if(u===0)return {x:0,y:0,z:section==='wake'?0:bob,yaw:0,roll:0,alpha:1};
  const impact = Math.sin(u*54)*4*(1-beat(u,0,.19));
  const split = beat(u,.10,.48);
  const bowIn = beat(u,.29,.86), sternIn = beat(u,.48,.96);
  if (section==='stern') return {x:-68*split,y:impact+27*split,z:bob+13*split-126*sternIn,
    yaw:-.29*split,roll:-.32*split-.43*sternIn,alpha:1-beat(u,.74,1)};
  if (section==='bow') return {x:67*split,y:impact-24*split,z:bob+8*split-131*bowIn,
    yaw:.35*split,roll:.25*split+.54*bowIn,alpha:1-beat(u,.65,.92)};
  if (section==='rig') {
    const tumble=beat(u,.17,.64), underwater=beat(u,.51,.89);
    return {x:-17*split,y:impact+43*tumble,z:bob+4*split-147*underwater,
      yaw:.32*tumble,roll:-1.39*tumble,alpha:1-beat(u,.69,.93)};
  }
  return {x:0,y:0,z:0,yaw:0,roll:0,alpha:1-beat(u,0,.16)};
}

export const BLACK_SAIL_DEBRIS = [
  {a:.13,d:65,h:36,c:'#f8e5bd',w:16},{a:1.4,d:54,h:59,c:'#ba5453',w:12},
  {a:2.2,d:81,h:32,c:'#e5a15d',w:19},{a:3.32,d:64,h:47,c:'#684063',w:14},
  {a:4.19,d:59,h:49,c:'#edd7ad',w:16},{a:5.53,d:83,h:36,c:'#b77549',w:11},
] as const;

