import { CONTAINER_DEFS } from './data';

import type { ContainerSpot, GameMap, Pad, SceneryProp, Solid } from './map';
import type { Seascape } from './seascape';

type Point = [number, number];
type Coast = { seascape: Seascape; water: GameMap['water'] };

export const AVIATION_ISLAND_NAME = '雾针岛';
export const AVIATION_AIRSTRIP: Readonly<Pad> = { type:'runway', x:3267, y:1902, w:426, h:192 };
export const AVIATION_TOUCHDOWN = { x:3480, y:1998 } as const;
export const AVIATION_ISLAND_CACHE = {
  type:'treasure_chest', x:3490, y:1835, fixedItem:'armor6',
} as const satisfies ContainerSpot;
export const isAviationCache = (p: Pick<ContainerSpot, 'type'|'x'|'y'>) =>
  p.type===AVIATION_ISLAND_CACHE.type && p.x===AVIATION_ISLAND_CACHE.x && p.y===AVIATION_ISLAND_CACHE.y;
export const isAviationAirstrip = (p: Pad) => p.type==='runway' && p.x===AVIATION_AIRSTRIP.x && p.y===AVIATION_AIRSTRIP.y;

/** Cotton shoal. There is intentionally no connection from any bridge/deck polygon. */
export function aviationBank(): Point[] {
  return Array.from({length:144},(_,i)=>{
    const t=i*Math.PI/72;
    const r=1+.058*Math.cos(3*t+.42)+.031*Math.sin(5*t-1.31)+.017*Math.cos(9*t+.85);
    return [3480+324*r*Math.cos(t),1940+317*r*Math.sin(t)];
  });
}

/** Cut the new bank from the existing water scan rows, not from a rectangle
 * or a collision-less render-only layer. Preserve every unedited strip. */
export function extendAviationCoast<T extends Coast>(coast: T): T {
  const bank=aviationBank();
  const water:GameMap['water']=[];
  for(const row of coast.water) {
    if(!row.w||!row.h||row.y<1600||row.y>2290){ water.push(row);continue; }
    const edges:number[]=[];
    for(let j=0;j<bank.length;j++) {
      const [x,y]=bank[j],[nx,ny]=bank[(j+1)%bank.length];
      if ((y>row.y)!==(ny>row.y)) edges.push(x+(nx-x)*(row.y-y)/(ny-y));
    }
    edges.sort((a,b)=>a-b);
    if (!edges.length) {water.push(row);continue;}
    const left=row.x-row.w/2,right=row.x+row.w/2;
    if (edges.at(-1)!<=left||edges[0]>=right) {water.push(row);continue;}
    const add=(a:number,b:number)=> {if (b>a) water.push({x:(a+b)/2,y:row.y,w:b-a,h:row.h,r:0});};
    let from=left;
    for(let j=0;j+1<edges.length;j+=2) {
      const l=Math.max(from,edges[j]),r=Math.min(right,edges[j+1]);
      if (r<=l) continue;
      add(from,l);
      from=r;
    }
    add(from,right);
  }
  return {...coast,seascape:{...coast.seascape,banks:[...coast.seascape.banks,bank]},water};
}

/** Append after the existing island foliage and side-quests are laid out.
 * A ground route ends at the observatory. No island spawn, extract, enemies,
 * reserve plane, boat or separate inventory/save schema. */
export function addAviationIsland(map:GameMap,solidMask:number,amphibiousMask:number,moveMask=1):GameMap {
  if (!map.seascape) return map;
  if (map.w!==3904||map.h!==2400) return map;
  const prop=(kind:SceneryProp['kind'],x:number,y:number,scale=1,rot=0):SceneryProp=>
    ({kind,x,y,scale,rot,solid:false});
  map.props.push(
    prop('aviation_windsock',1565,1178,.83,.25),
    prop('aviation_observatory',3490,1725),
    prop('aviation_armor_dais',AVIATION_ISLAND_CACHE.x,AVIATION_ISLAND_CACHE.y),
    prop('aviation_windsock',3237,1944,1,-.18),
    ...([[3215,1900,1.05,-.95],[3265,2135,1.12,.62],[3370,2202,.85,.22],[3515,2223,1.23,-.24],[3672,2150,1.06,-.26],
      [3763,2014,.97,-1.02],[3734,1859,.90,-1.03],[3651,1742,1.12,.25],[3321,1747,.96,-.45]] as const)
      .map(([x,y,s,rot])=>prop('aviation_mist',x,y,s,rot)),
  );
  for (const x of [3280,3345,3410,3475,3540,3605,3670]) for(const y of [1898,2098])
    map.props.push(prop('aviation_runway_lamp',x,y));
  map.trees.push(
    ...([[3330,1810,28,1],[3279,1854,24,2],[3642,1826,36,3],[3686,1837,24,4],[3590,2164,36,5],
         [3524,2191,26,6],[3396,2173,23,0],[3353,1737,19,1],[3620,1755,29,2]] as const)
      .map(([x,y,r,v])=>({x,y,r,v,solid:false as const,kind:'cedar' as const})),
  );
  map.pads.push({...AVIATION_AIRSTRIP});
  const route=[3490,1901,3490,1870,3490,1843];
  const pavingCount=map.doorPaving?.length??0;
  const roadIndex=map.roads.length-pavingCount;
  map.roads.splice(roadIndex,0,route);
  map.roadWidths?.splice(roadIndex,0,51);
  map.containers.push({...AVIATION_ISLAND_CACHE});
  map.zones.unshift({x:3150,y:1630,w:685,h:646,name:AVIATION_ISLAND_NAME});
  let id=map.solids.reduce((a,s)=>Math.max(a,s.id),-1)+1;
  // Amphibious movement normally ignores ordinary water. Guard this bay only:
  // intersect each water strip with the local envelope, keeping all ordinary
  // shore/bridge water masks outside it completely unchanged.
  const bankLeft=3095,bankTop=1500,bankBottom=2330;
  const blockers:Solid[]=[];
  for(const s of map.solids){
    if (s.kind!=='water'||s.t!==0||s.y<bankTop||s.y+s.h>bankBottom||s.x+s.w<=bankLeft) continue;
    const start=Math.max(s.x,bankLeft);
    if(start===s.x){s.f|=amphibiousMask;continue;}
    blockers.push({...s,id:id++,x:start,w:s.x+s.w-start,f:s.f|amphibiousMask,stamp:0});
    s.w=start-s.x;
  }
  map.solids.push(...blockers);
  // Stop players at the actual observatory walls; the surrounding step is low
  // dressing, and the runway/chest path never crosses this footprint.
  const wall:Solid={id:id++,t:0,x:3394,y:1665,w:192,h:128,r:0,f:solidMask,
    kind:'asset',v:0,stamp:0,dead:false,hp:0};
  const def=CONTAINER_DEFS[AVIATION_ISLAND_CACHE.type];
  const cache:Solid={id:id++,t:0,x:AVIATION_ISLAND_CACHE.x-def.w/2,
    y:AVIATION_ISLAND_CACHE.y-def.h/2,w:def.w,h:def.h,r:0,f:moveMask,
    kind:'container',v:0,stamp:0,dead:false,hp:0};
  map.solids.push(wall,cache);
  return map;
}

/** Once-baked into the terrain atlas, no added draw call or per-frame paint. */
export function paintAviationRunway(c:CanvasRenderingContext2D,p:Pad) {
  c.save();
  c.translate(p.x,p.y);
  const {w,h}=p;
  c.beginPath();c.roundRect(0,0,w,h,23);c.fillStyle='#756861';c.fill();
  c.beginPath();c.roundRect(5,5,w-10,h-10,19);c.fillStyle='#6e7d78';c.fill();
  c.beginPath();c.roundRect(15,16,w-30,h-32,15);c.fillStyle='#8b8f80';c.fill();
  c.strokeStyle='#ecdcaf';c.lineWidth=3.5;c.setLineDash([11,8]);c.stroke();c.setLineDash([]);
  c.fillStyle='#f1e2b5';
  for(let x=74;x<w-82;x+=57)c.fillRect(x,h/2-2.5,28,5);
  for(const x of [29,w-53])for(let y=45;y<h-38;y+=15)c.fillRect(x,y,24,4.5);
  c.strokeStyle='#d9bd8d';c.lineWidth=2.5;c.beginPath();
  for (const x of [64,w-65]){c.moveTo(x,43);c.lineTo(x,h-43);}
  c.stroke();
  c.restore();
}
