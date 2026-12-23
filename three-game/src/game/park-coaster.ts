/** Closed Coaster loop. Rails, timber ties, wheel trucks and the Canvas
 * fallback all use this one distance-sampled centerline. This change is
 * scenery only: permanent cover is still the authored Playland solid. */
type Point = {x:number; y:number; z:number};
export const COASTER_SCALE = {x:1.12,y:1.26,z:1.30} as const;
export const COASTER_GAUGE = 9.35;
export const COASTER_CAR_GAP = 33;
export const COASTER_CARS = 3;
export const COASTER_ART_BOUNDS = {halfWidth:339,halfDepth:78,height:244} as const;
const PROFILE=[[-230,31],[-185,47],[-125,103],[-68,158],[-20,157],[37,109],[85,54],[132,50],[177,100],[225,87]];
const enlarge=(p:Point):Point=>({x:p.x*COASTER_SCALE.x,y:p.y*COASTER_SCALE.y,z:p.z*COASTER_SCALE.z});
const high:Point[]=PROFILE.map(([x,z])=>enlarge({x,y:-44,z}));
const low:Point[]=PROFILE.map(([x,z])=>enlarge({x,y:44,z:43+z*.22}));
const points:Point[]=[...high,enlarge({x:266,y:-31,z:76}),enlarge({x:272,y:3,z:66}),enlarge({x:262,y:32,z:63}),
  ...[...low].reverse(),enlarge({x:-264,y:30,z:50}),enlarge({x:-275,y:0,z:43}),enlarge({x:-263,y:-29,z:35})];
const at=(i:number)=>points[(i+points.length)%points.length];
const smooth=(a:number,b:number,c:number,d:number,t:number)=>
  b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const raw:Point[]=[];
for(let i=0;i<points.length;i++)for(let j=0;j<3;j++){
  const p=at(i-1),q=at(i),r=at(i+1),s=at(i+2),t=j/3;
  raw.push({x:smooth(p.x,q.x,r.x,s.x,t),y:smooth(p.y,q.y,r.y,s.y,t),z:smooth(p.z,q.z,r.z,s.z,t)});
}
export const COASTER_TOWERS=[...high.filter((_,i)=>i%2===0||i===9),...low.filter((_,i)=>i%2===0||i===9),
  points[11],points[24]];
let length=0,duration=0;
export const COASTER_TRACK=raw.map((p,i)=>{
  const a=raw[(i+raw.length-1)%raw.length],b=raw[(i+1)%raw.length];
  const dx=b.x-p.x,dy=b.y-p.y,dz=b.z-p.z,ds=Math.hypot(dx,dy,dz);
  const planar=Math.hypot(b.x-a.x,b.y-a.y);
  // The cars still gain speed on the drop and slow on the climb.
  const dt=ds/(76-34*dz/ds);
  const k={...p,nx:(a.y-b.y)/planar,ny:(b.x-a.x)/planar,s:length,t:duration,ds,dt};
  length+=ds;duration+=dt;
  return k;
});
export const COASTER_DURATION=duration;
export const COASTER_LENGTH=length;
const wrap=(x:number,max:number)=>((x%max)+max)%max;
function indexAt(value:number,key:'s'|'t'){
  let lo=0,hi=COASTER_TRACK.length;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(COASTER_TRACK[mid][key]<=value)lo=mid;else hi=mid;}
  return lo;
}
function trackAt(d:number):Point{
  const s=wrap(d,length),i=indexAt(s,'s');
  const a=COASTER_TRACK[i],b=COASTER_TRACK[(i+1)%COASTER_TRACK.length],t=(s-a.s)/a.ds;
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t};
}
export function coasterPoseAtDistance(d:number,tangentReach=8){
  const p=trackAt(d),a=trackAt(d-tangentReach),b=trackAt(d+tangentReach);
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  return {...p,yaw:Math.atan2(dy,dx),pitch:Math.atan2(dz,Math.hypot(dx,dy))};
}
const ties=Math.round(length/16.9);
export const COASTER_SLEEPERS=Array.from({length:ties},(_,i)=>coasterPoseAtDistance(i*length/ties,3));
export function coasterTrainDistance(time:number,car:number){
  const t=wrap(time+5.4,duration),k=COASTER_TRACK[indexAt(t,'t')];
  return k.s+k.ds*(t-k.t)/k.dt-car*COASTER_CAR_GAP;
}
export function coasterTrain(time:number,car:number){
  return coasterPoseAtDistance(coasterTrainDistance(time,car));
}
