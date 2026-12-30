import type { GameMap } from './map';
import { BLACK_SAIL_SINK_SECONDS } from './plush-black-sail-sink';

type Point = Readonly<{x:number;y:number}>;
export type PiratePuff = {x:number;y:number;originX:number;originY:number;left:number;duration:number};
export type PirateShipState = {x:number;y:number;heading:number;hp:number;maxHp:number;cool:number;seen:boolean;sunk:number;
  route:readonly Point[];next:number;direction:1|-1;underway:boolean;puff?:PiratePuff};

// The full 120-unit visual envelope (bowsprit and turning hull) stays in open
// water of this protected channel. No sailing on bridge decks or walking land.
const CHANNEL = [[1940,811],[1895,850],[1940,935],[1965,978],[2015,951],[1995,885],[2000,830]]
  .map(([x,y])=>({x,y}));
export const SHIP_CLEAR_RADIUS = 120;
export const SHIP_DIRECT_RANGE = 720;
export const SHIP_CAPTAIN_RANGE = 900;
export const SHIP_PATROL_SPEED = 68;
const CIRCLES = [0,.5,.8,1].flatMap(k=>k===0 ? [{x:0,y:0}] :
  Array.from({length:36},(_,i)=>({x:Math.cos(i*Math.PI/18)*SHIP_CLEAR_RADIUS*k,y:Math.sin(i*Math.PI/18)*SHIP_CLEAR_RADIUS*k})));

export function shipClearanceProbe(map:GameMap) {
  const minX=1750,maxX=2140,minY=650,maxY=1110;
  const waters=map.water.filter(w=>w.w&&w.h&&w.x+w.w/2>=minX&&w.x-w.w/2<=maxX&&w.y+w.h/2>=minY&&w.y-w.h/2<=maxY);
  const boats=map.seascape?.boats??[];
  const reefs=map.props.filter(p=>/^reef_(seastack|strata|shingle)$/.test(p.kind));
  const wet=(x:number,y:number)=>waters.some(w=>Math.abs(x-w.x)<=w.w!/2+.05&&Math.abs(y-w.y)<=w.h!/2+.05);
  return (x:number,y:number)=>CIRCLES.every(d=>wet(x+d.x,y+d.y)) &&
    !boats.some(b=>Math.hypot(x-b.x,y-b.y)<SHIP_CLEAR_RADIUS+Math.max(65,60*b.scale)) &&
    !reefs.some(p=>Math.hypot(x-p.x,y-p.y)<SHIP_CLEAR_RADIUS+70*p.scale);
}

export function createPirateShip(map:GameMap):PirateShipState {
  const safe=shipClearanceProbe(map);
  const route=CHANNEL.every((a,i)=>{
    const b=CHANNEL[(i+1)%CHANNEL.length],n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/4);
    for(let j=0;j<=n;j++)if(!safe(a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n))return false;
    return true;
  }) ? CHANNEL : [];
  // If a future terrain changes the channel, don't drive into new land: keep
  // the optional encounter at a verified wet anchor, exactly as an anchored ship.
  const home=route[0]??CHANNEL.find(p=>safe(p.x,p.y))??{x:2180,y:748};
  return {...home,heading:route.length?Math.atan2(route[1].y-home.y,route[1].x-home.x):0,
    hp:320,maxHp:320,cool:1.25,seen:false,sunk:0,route,next:1,direction:1,underway:false};
}

function sail(s:PirateShipState,dt:number) {
  s.underway=s.route.length>1;
  if(!s.underway)return;
  let budget=dt*SHIP_PATROL_SPEED;
  for(let step=0;budget>0&&step<s.route.length;step++){
    const target=s.route[s.next],dx=target.x-s.x,dy=target.y-s.y,dist=Math.hypot(dx,dy);
    if(dist<.001){s.next=(s.next+s.direction+s.route.length)%s.route.length;continue;}
    const angle=Math.atan2(dy,dx);
    const turn=Math.atan2(Math.sin(angle-s.heading),Math.cos(angle-s.heading));
    s.heading+=Math.max(-dt*2.6,Math.min(dt*2.6,turn));
    const advance=Math.min(budget,dist);
    s.x+=dx/dist*advance;s.y+=dy/dist*advance;budget-=advance;
    if(advance>=dist-.001)s.next=(s.next+s.direction+s.route.length)%s.route.length;
  }
}

type ShipContext = {player:Point;captainEngaged:boolean;ended:boolean;lineOfSight:(x:number,y:number,px:number,py:number)=>boolean};
export function stepPirateShip(s:PirateShipState,dt:number,c:ShipContext):{spotted?:boolean;launched?:boolean;impact?:PiratePuff} {
  s.underway=false;
  if(s.hp<=0){s.puff=undefined;s.sunk=Math.min(1,s.sunk+dt/BLACK_SAIL_SINK_SECONDS);return {};}
  if(c.ended)return {};
  const p=c.player;
  const d=Math.hypot(p.x-s.x,p.y-s.y);
  const direct=d<=SHIP_DIRECT_RANGE&&c.lineOfSight(s.x,s.y,p.x,p.y);
  const spotted=!s.seen&&(direct||c.captainEngaged||s.hp<s.maxHp);
  if(spotted){
    s.seen=true;
    if(s.route.length>1){
      const first=s.route[1],last=s.route[s.route.length-1];
      s.direction=Math.hypot(last.x-p.x,last.y-p.y)<Math.hypot(first.x-p.x,first.y-p.y)?-1:1;
      s.next=s.direction===1?1:s.route.length-1;
    }
  }
  // Discovered support stays in motion through the encounter, including
  // telegraphs; a far-away player never receives map-wide orbital strikes.
  if(s.seen&&(c.captainEngaged||d<=1050))sail(s,dt);
  if(s.puff){
    s.puff.left-=dt;
    if(s.puff.left<=0){const impact=s.puff;s.puff=undefined;s.cool=3.6;return {spotted,impact};}
    return {spotted};
  }
  const range=c.captainEngaged?SHIP_CAPTAIN_RANGE:SHIP_DIRECT_RANGE;
  if(!s.seen||Math.hypot(p.x-s.x,p.y-s.y)>range||!c.lineOfSight(s.x,s.y,p.x,p.y))return {spotted};
  s.cool-=dt;
  if(s.cool<=0){
    const ca=Math.cos(s.heading),sa=Math.sin(s.heading);
    s.puff={x:p.x,y:p.y,originX:s.x+ca*45-sa*18,originY:s.y+sa*45+ca*18,left:1.45,duration:1.45};
    return {spotted,launched:true};
  }
  return {spotted};
}

export function shipImpactHits(impact:PiratePuff,p:Point,los:ShipContext['lineOfSight']) {
  return Math.hypot(p.x-impact.x,p.y-impact.y)<=54 && los(impact.originX,impact.originY,p.x,p.y);
}

export function shipHullPoint(ship:Pick<PirateShipState,'x'|'y'|'heading'>,offset:number):Point {
  return {x:ship.x+Math.cos(ship.heading)*offset,y:ship.y+Math.sin(ship.heading)*offset};
}
export function shipHullDistance(ship:Pick<PirateShipState,'x'|'y'|'heading'>,x:number,y:number) {
  const dx=x-ship.x,dy=y-ship.y,c=Math.cos(ship.heading),s=Math.sin(ship.heading);
  return Math.max(0,Math.hypot(Math.max(0,Math.abs(dx*c+dy*s)-38),-dx*s+dy*c)-33);
}
