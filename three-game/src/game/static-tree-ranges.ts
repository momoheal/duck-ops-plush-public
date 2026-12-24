import type { InstancedMesh } from 'three';
import type { Tree } from './map';
import { stampLayeredTree } from './tree-layer-art';
import { stampCoconut } from './seascape-palms';
import { snowFir } from './winter-assets';
import { stampOutpostFir } from './art-r4-outpost';
import { captureStaticRanges, replayStaticRanges, type StaticRanges } from './static-render-ranges';
type TreeShape = 'block'|'round'|'distantRound'|'distantCanopy'|'distantBlock'|'plushPanel'|'drum'|'hangarRoof'|'pine'|'smooth'|'crown'|'treeBark'|'mushroomDome'|'mushroomBell'|'mushroomShelf';
export type TreeStamp = (shape:TreeShape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw?:number,alpha?:number,pitch?:number,roll?:number)=>void;
type TargetBatch = { mesh: InstancedMesh; outline?: InstancedMesh; used:number };
const MUSHROOM_VARIANTS = [
  ['mushroomDome', '#ce6249', '#e5b594', .63],
  ['mushroomBell', '#bf8946', '#edcb86', .86],
  ['mushroomShelf', '#9370a6', '#cea5ca', .43],
] as const;
const CEDAR_COLORS = ['#31554f', '#3d655d', '#527b71', '#689083'] as const;

export function emitTreeStamps(draw:TreeStamp,t:Tree,mapId:string,mapWidth:number,seascape:boolean,clear:boolean,hidden:boolean,zoom:number){
      if(t.kind==='palm' && seascape){
        stampCoconut(draw,t,hidden,zoom);
        return;
      }
      if (t.kind === 'mushroom') {
        const { x, y, r, v } = t;
        const angle = v * 1.7 + x * .01;
        const [shape, color, rim, height] = MUSHROOM_VARIANTS[v];
        draw('round', x, y, .35, r * 1.58, .45, r * 1.1, '#40382e', angle, .27);
        draw('drum', x, y, r * .44, r * .35, r * .88, r * .35, '#d5bb92', angle, clear ? .18 : 1);
        if (clear) return;
        draw('drum', x, y, r * .88, r * 1.47, r * .1, r * 1.39, rim, angle);
        draw(shape, x, y, r * (.88 + height * .45), r * 1.62, r * height, r * (v === 2 ? 1.31 : 1.54), color, angle);
        if (v === 0) for (let i = 0; i < 4; i++) {
          const dotAngle = angle + i * 2.4;
          const offset = r * (.18 + (i % 2) * .24);
          draw('round', x + Math.cos(dotAngle) * offset, y + Math.sin(dotAngle) * offset,
            r * (i % 2 ? 1.35 : 1.47), r * .21, r * .075, r * .17, '#f5e0b3', angle);
        }
        return;
      }
      if (mapId==='outpost' || (mapId==='airbase' && t.kind==='cedar' && t.x>mapWidth/2)) {
        (mapId==='outpost' ? stampOutpostFir : snowFir)(draw,t.x,t.y,t.r,t.v,clear,t.kind==='cedar');
        return;
      }
      draw('round',t.x+t.r*.15,t.y-t.r*.18,.4,t.r*1.85,.5,t.r*1.65,'#3c513a',0,.25);
      if (t.kind === 'cedar') {
        const { x, y, r, v } = t;
        draw('drum', x, y, r * .43, r * .33, r * .86, r * .33, '#68564d', 0, clear ? .18 : 1);
        if (clear) return;
        const height = 1 + v * .08;
        for (let tier = 0; tier < 4; tier++) {
          const z = r * (.91 + tier * .51) * height;
          const width = r * (1.60 - tier * .26);
          const coneHeight = r * (1.21 - tier * .09) * height;
          draw('pine', x, y, z, width, coneHeight, width, CEDAR_COLORS[tier], v * .9 + tier * .2);
          if ((tier + v) % 3 !== 0) draw('pine', x, y, z + coneHeight * .19, width * .68, coneHeight * .71, width * .68,
            tier === 3 ? '#d9e9e3' : '#bdd2cb', v * .9 + tier * .2);
        }
        return;
      }
      if (mapId === 'hatchery') {
        const { x, y, r, v } = t;
        draw('drum', x, y, r*.66, r*.48, r*1.32, r*.48, '#5d4634', 0, clear ? .18 : 1);
        if (clear) return;
        const angle = v * 2.1 + x * .03;
        for (const [offset, height, width, color] of [[0,1.74,1.7,'#536d40'],
          [-.51,1.4,1.29,'#48603b'], [.53,1.64,1.35,'#64804a']] as const) {
          draw('crown', x + Math.cos(angle)*r*offset, y + Math.sin(angle)*r*offset,
            r*height, r*width, r*1.3, r*width*.85, color, angle);
        }
        draw('crown', x-r*.12, y-r*.14, r*2.07, r*1.08, r*.74, r*.98, '#829359', angle);
        return;
      }
      if (mapId === 'mausoleum' && !t.kind) {
        const { x, y, r, v } = t;
        draw('drum', x, y, r*.42, r*.46, r*.84, r*.46, '#53463a', 0, clear ? .18 : 1);
        if (clear) return;
        draw('pine', x, y, r*1.22, r*1.54, r*1.6, r*1.54, '#314d42', v);
        draw('pine', x, y, r*1.88, r*1.23, r*1.55, r*1.23, '#446755', v+.2);
        draw('pine', x, y, r*2.48, r*.89, r*1.5, r*.89, '#5f7c64', v+.4);
        return;
      }
      stampLayeredTree(draw,t,mapId,clear,zoom);
}
// Keep open zoom intervals: an exact threshold (or floating-point neighbor)
// never uses a cache entry authored on the opposite side of a strict predicate.
const EDGE_GUARD=1e-12;
const MOBILE_THRESHOLDS=[14,54,110,115,190,300] as const;
const DESKTOP_THRESHOLDS=[54] as const;
const MAX_RETAINED_BYTES=4*1024*1024, MAX_VARIANTS=4, COMPILE_BUDGET=6;
type ZoomGuard={at:number;low:number;high:number};
export function observeTreeZoom(guard:ZoomGuard,size:number,threshold:number) {
  const boundary=threshold/size, px=size*guard.at;
  if(!(size>0)||!Number.isFinite(size)||!(guard.at>0)||!Number.isFinite(guard.at)||!Number.isFinite(boundary)||boundary<=0||boundary<Number.MIN_VALUE*1e4||!Number.isFinite(px)||px===threshold){guard.low=Infinity;guard.high=-Infinity;return;}
  if(px>threshold)guard.low=Math.max(guard.low,boundary*(1+EDGE_GUARD));else guard.high=Math.min(guard.high,boundary*(1-EDGE_GUARD));
}
export function treeZoomMatches(guard:ZoomGuard,zoom:number){return zoom===guard.at||(zoom>guard.low&&zoom<guard.high&&Number.isFinite(zoom));}
type Entry={x:number;y:number;r:number;v:number;kind:Tree['kind'];mapId:string;mapWidth:number;seascape:boolean;clear:boolean;hidden:boolean;alpha:number;mobile:boolean;zoom:ZoomGuard;ranges:StaticRanges;bytes:number};
export class StaticTreeRangeCache {
  private map?:object;private entries=new WeakMap<Tree,Entry[]>();private compileBudget=COMPILE_BUDGET;
  readonly metrics={enabled:true,hits:0,misses:0,fallback:0,compiledInstances:0,replayedInstances:0,retainedBytes:0,skippedBudget:0};
  beginFrame(map:object){if(map!==this.map){this.map=map;this.entries=new WeakMap();this.metrics.retainedBytes=0;}this.compileBudget=COMPILE_BUDGET;}
  draw(batches:ReadonlyMap<string,TargetBatch>,draw:TreeStamp,t:Tree,mapId:string,mapWidth:number,seascape:boolean,clear:boolean,hidden:boolean,alpha:number,mobile:boolean,zoom:number,enabled=true){
    const normal=()=>emitTreeStamps(draw,t,mapId,mapWidth,seascape,clear,hidden,zoom);
    if(!enabled||!this.metrics.enabled){normal();return;}
    let variants=this.entries.get(t);
    if(variants)for(const e of variants){
      if(e.x!==t.x||e.y!==t.y||e.r!==t.r||e.v!==t.v||e.kind!==t.kind||e.mapId!==mapId||e.mapWidth!==mapWidth||e.seascape!==seascape||e.clear!==clear||e.hidden !== hidden||e.alpha!==alpha||e.mobile!==mobile||!treeZoomMatches(e.zoom,zoom))continue;
      if(replayStaticRanges(batches,e.ranges)){this.metrics.hits++;this.metrics.replayedInstances+=e.ranges.instances;return;}this.metrics.fallback++;normal();return;
    }
    if(this.compileBudget<=0||this.metrics.retainedBytes>=MAX_RETAINED_BYTES){this.metrics.skippedBudget++;normal();return;}
    this.compileBudget--;this.metrics.misses++;
    const before=new Map<string,number>();for(const [key,b] of batches)before.set(key,b.used);
    const guard:ZoomGuard={at:zoom,low:0,high:Infinity};observeTreeZoom(guard,t.r,27);observeTreeZoom(guard,t.r,30);
    emitTreeStamps((shape,x,y,z,w,h,d,color,yaw,a,pitch,roll)=>{const size=Math.max(w,h,d);for(const threshold of mobile?MOBILE_THRESHOLDS:DESKTOP_THRESHOLDS)observeTreeZoom(guard,size,threshold);draw(shape,x,y,z,w,h,d,color,yaw,a,pitch,roll);},t,mapId,mapWidth,seascape,clear,hidden,zoom);
    const ranges=captureStaticRanges(batches,before);if(!ranges)return;this.metrics.compiledInstances+=ranges.instances;
    const bytes=ranges.ranges.reduce((sum,r)=>sum+r.matrix.byteLength+r.colors.byteLength+(r.outline?.byteLength??0),0);
    if(bytes>MAX_RETAINED_BYTES)return;if(!variants){variants=[];this.entries.set(t,variants);}
    while(variants.length>=MAX_VARIANTS){const old=variants.shift()!;this.metrics.retainedBytes-=old.bytes;}
    if(this.metrics.retainedBytes+bytes>MAX_RETAINED_BYTES)return;
    variants.push({x:t.x,y:t.y,r:t.r,v:t.v,kind:t.kind,mapId,mapWidth,seascape,clear,hidden,alpha,mobile,zoom:guard,ranges,bytes});this.metrics.retainedBytes+=bytes;
  }
}
