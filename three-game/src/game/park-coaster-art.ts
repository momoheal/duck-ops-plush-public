import { COASTER_CARS, COASTER_GAUGE, COASTER_SLEEPERS, COASTER_TOWERS, COASTER_TRACK, coasterTrain } from './park-coaster';

type Shape='distantBlock'|'distantRound'|'plushPanel'|'plushRound'|'horizontalDrum'|'block';
type Stamp=(shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw:number,slope?:number)=>void;
const CREAM='#ffe4bd', BRASS='#e6b76b', PLUM='#674c6c', DEEP='#484457';
const MAPLE='#c28d70', BEAM='#8d688c', DUSTY='#7f758f';
const PAINT=[
  {side:'#dc8c7d', seat:'#7b4a55', rim:'#fbd1a2', nose:'#efad79'},
  {side:'#73b3ad', seat:'#456b72', rim:'#d7dfb4', nose:'#9ac4b9'},
  {side:'#b88cba', seat:'#6a5078', rim:'#ecd0d0', nose:'#d7abd1'},
] as const;

type Vec={x:number;y:number;z:number};
const fixed:Parameters<Stamp>[]=[];
const accents:Parameters<Stamp>[]=[];
const staticPart:Stamp=(...r)=>{fixed.push(r);};
const detailPart:Stamp=(...r)=>{accents.push(r);};
const at=(x:number,y:number,z:number):Vec=>({x,y,z});
const between=(s:Stamp,a:Vec,b:Vec,h:number,d:number,col:string,overlap=0)=>{
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,planar=Math.hypot(x,y);
  s('distantBlock',(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,Math.hypot(planar,z)+overlap,
    h,d,col,Math.atan2(y,x),Math.atan2(z,planar));
};
const keep=(x:number,a:number)=>Math.min(a,Math.max(-a,x));

/** Ground pads never grow outside the 484 x 116 authored collision box.
 * The widened end curves are carried on short inward-raked trestles. */
export const COASTER_FOOTINGS=COASTER_TOWERS.map(t=>({x:keep(t.x,221),y:keep(t.y,40),w:25,d:25}));
for(let i=0;i<COASTER_TOWERS.length;i++){
  const t=COASTER_TOWERS[i], f=COASTER_FOOTINGS[i];
  const cap=t.z-8, tone=i%2===0?BEAM:DUSTY;
  staticPart('distantBlock',f.x,f.y,2,25,4,25,MAPLE,0);
  staticPart('distantBlock',f.x,f.y,4,18,4,19,PLUM,0);
  const spread=t.z>=107?8:5.8;
  for(const side of [-1,1]){
    const a=at(f.x,f.y+side*spread,5), b=at(t.x,t.y+side*6.6,cap);
    // Keep the walk-height segment vertical inside old collision. Only
    // the high bracket, above the knee block, projects over ground.
    const knee=at(a.x,a.y,Math.min(cap-3,30));
    between(staticPart,a,knee,6.7,7.6,tone,1.45);
    between(staticPart,knee,b,6.7,7.6,tone,1.45);
    staticPart('distantBlock',knee.x,knee.y,knee.z-1.5,7.2,4,8.7,MAPLE,0);
  }
  staticPart('distantBlock',t.x,t.y,cap,12,6,24,MAPLE,0);
  if(t.z>65){
    const p=at(f.x+(t.x-f.x)*.22,f.y+(t.y-f.y)*.22,5+(cap-5)*.22);
    const q=at(f.x+(t.x-f.x)*.72,f.y+(t.y-f.y)*.72,5+(cap-5)*.72);
    between(staticPart,at(p.x,p.y-spread,p.z),at(q.x,q.y+7,q.z),3.5,4.2,PLUM,1.5);
    detailPart('distantRound',t.x,t.y+11,cap,4.7,4.7,4.7,BRASS,0);
  }
}

for(let i=0;i<COASTER_TRACK.length;i++){
  const p=COASTER_TRACK[i],q=COASTER_TRACK[(i+1)%COASTER_TRACK.length];
  const sideColor=p.y+q.y>36?'#d296a5':p.y+q.y< -36?'#76b9af':'#b48eaf';
  const outsideColor=p.y+q.y>36?'#bb7b96':p.y+q.y< -36?'#5d9f99':'#9d769d';
  for(const side of [-COASTER_GAUGE,COASTER_GAUGE]){
    const a=at(p.x+p.nx*side,p.y+p.ny*side,p.z),b=at(q.x+q.nx*side,q.y+q.ny*side,q.z);
    between(staticPart,a,b,5.3,4.7,side>0?sideColor:outsideColor,1.0);
  }
}
for(let i=0;i<COASTER_SLEEPERS.length;i++){
  const t=COASTER_SLEEPERS[i];
  staticPart('distantBlock',t.x,t.y,t.z-2.7,4.8,3.8,27.7,i%3===0?'#d9a888':'#efc49f',t.yaw,t.pitch);
  if(i%5===0){
    const u=-Math.sin(t.yaw),v=Math.cos(t.yaw),s=12;
    detailPart('distantRound',t.x+u*s,t.y+v*s,t.z-.9,2.7,2.2,2.7,BRASS,t.yaw,t.pitch);
  }
}

export function drawParkCoasterArt(stamp:Stamp,shadow:(w:number,d:number)=>void,time:number,detail:boolean){
  shadow(601,126);
  for(const p of fixed)stamp(...p);
  if(detail)for(const p of accents)stamp(...p);
  for(let car=0;car<COASTER_CARS;car++){
    const c=coasterTrain(time,car),skin=PAINT[car];
    const ca=Math.cos(c.yaw),sa=Math.sin(c.yaw),cp=Math.cos(c.pitch),sp=Math.sin(c.pitch);
    const pose=(dx:number,dy:number,z:number):Vec=>{
      const along=dx*cp-z*sp;
      return {x:c.x+along*ca-dy*sa,y:c.y+along*sa+dy*ca,z:c.z+dx*sp+z*cp};
    };
    const p=(shape:Shape,dx:number,dy:number,z:number,w:number,h:number,d:number,color:string)=>{
      const a=pose(dx,dy,z);
      stamp(shape,a.x,a.y,a.z,w,h,d,color,c.yaw,c.pitch);
    };
    if(car>0){
      const gap=coasterTrain(time,car-.5);
      stamp('distantBlock',gap.x,gap.y,gap.z+5.7,14,2.8,3.6,PLUM,gap.yaw,gap.pitch);
    }
    // An open pocket with independent seat padding, a safety bow, and
    // stitched flank piping, rather than a single solid slab.
    p('distantBlock',0,0,8.2,25.6,5.7,19.6,DEEP);
    p('plushPanel',0,0,11.1,26.5,6.7,22.6,skin.side);
    p('distantBlock',-3.4,0,15,10,4.3,14,skin.seat);
    p('plushPanel',-9.3,0,18.5,5.8,11.8,15.4,skin.seat);
    p('plushPanel',8.8,0,16.1,11.1,10.4,21.6,skin.nose);
    p('distantBlock',6.5,0,21.8,4.4,3.2,16.2,CREAM);
    for(const side of [-1,1]){
      p('distantBlock',-.3,side*9.2,14.9,17.3,8.6,4.9,skin.side);
      p('distantBlock',.0,side*11.1,15.3,18.4,2,1.9,skin.rim);
      p('distantRound',3.8,side*11.26,15.4,3.8,3.8,2.9,BRASS);
      for(const fore of [-8.1,8.3]){
        p('horizontalDrum',fore,side*COASTER_GAUGE,6.2,7.3,7.3,3.5,DEEP);
        if(detail)p('distantRound',fore,side*(COASTER_GAUGE+1.9),6.25,4,4,1.2,BRASS);
      }
      if(detail)for(const dx of [-6,0,6])p('distantRound',dx,side*11.45,17.0,2.2,1.45,1,CREAM);
    }
    if(car===0){
      // The leading duck shows direction unambiguously on the far curves.
      p('plushRound',10.5,0,21.8,11.5,13.5,12.4,'#e7ab67');
      p('plushRound',15.7,0,20,7,4.5,8.8,'#e99465');
      for(const side of [-1,1]){
        p('distantRound',13,side*5.4,23.5,2.8,3.2,1.45,DEEP);
        if(detail)p('distantRound',11.3,side*6.06,20,3.2,2.8,1,'#f08881');
      }
    }
  }
}
