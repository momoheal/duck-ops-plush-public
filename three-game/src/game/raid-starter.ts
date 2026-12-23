import type { Container, Enemy, Game } from './game';
import { F_MOVE, F_SIGHT } from './map';
import type { Vehicle } from './vehicles';
import type { GuideCue, GuidePoint } from './training';

export type RaidStarter = {
  origin: GuidePoint; box: Container; phase: 'search' | 'grace' | 'practice' | 'done';
  before: Enemy[]; vehicles: Vehicle[]; ship: Game['pirateShip']; practice: Enemy[]; grace: number;
};
export const STARTER_POCKET_RADIUS = 220;

const angles = [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8].map(i => i*Math.PI/8);
function nearby(origin: GuidePoint, distance: number, angle: number): GuidePoint {
  return { x:origin.x+Math.cos(angle)*distance, y:origin.y+Math.sin(angle)*distance };
}

/** Find free floor, not a prop surface, and a reachable reading position for E. */
export function starterBoxPoint(g: Game, approach: GuidePoint): GuidePoint | undefined {
  const p=g.player, origin={x:p.x,y:p.y};
  const nearestMid=Math.atan2(g.map.h*.5-origin.y,g.map.w*.5-origin.x);
  for(const distance of g.activeVehicle ? [57,67,78,91,104,123] : [50,58,68,79,90,103]) for(const a of angles){
    const q=nearby(origin,distance,nearestMid+a);
    if (!g.squadSpace(q.x,q.y,19) || g.containers.some(c=>Math.hypot(c.x-q.x,c.y-q.y)<38)) continue;
    if (g.map.extractions.some(e=>Math.hypot(e.x-q.x,e.y-q.y)<Math.min(e.r,55))) continue;
    const d=Math.hypot(q.x-approach.x,q.y-approach.y);
    const w=nearby(q,Math.min(31,d),Math.atan2(approach.y-q.y,approach.x-q.x));
    if (g.squadSpace(w.x,w.y,p.r) && g.grid.los(approach.x,approach.y,w.x,w.y,F_MOVE) &&
      g.grid.los(w.x,w.y,q.x,q.y,F_MOVE)) return q;
  }
}

export function starterPracticePoints(g: Game, count: number): GuidePoint[] {
  const p=g.player, origin={x:p.x,y:p.y};
  const a0=Math.atan2(g.map.h*.5-p.y,g.map.w*.5-p.x);
  const found: GuidePoint[]=[];
  for(const distance of [166,188,144,212,125]) for(const a of angles) {
    const q=nearby(origin,distance,a0+a);
    if (!g.nav.isOpen(q.x,q.y) || !g.squadSpace(q.x,q.y,21) || !g.grid.los(p.x,p.y,q.x,q.y,F_SIGHT)) continue;
    if (g.map.extractions.some(e=>Math.hypot(q.x-e.x,q.y-e.y)<e.r+32)) continue;
    if (found.some(x=>Math.hypot(x.x-q.x,x.y-q.y)<76)) continue;
    found.push(q);if(found.length===count)return found;
  }
  return found;
}
export function starterCue(g:Game,touch:boolean,en:boolean): GuideCue|undefined {
  const s=g.raidStarter;
  if (!s || s.phase==='done') return;
  const t=(zh:string,english:string)=>en?english:zh;
  const use=touch?t('点交互键','Tap Interact'):t('按 E','Press E');
  if(s.phase==='search'){
    const near=g.nearC===s.box;
    return {title:t('起步 · 搜补给箱','START · Search the supply box'),
      hint:g.activeVehicle ? use+t(' 下车，去旁边的补给箱',' to get out and search the nearby box') :
        g.search?.c===s.box ? t('留在箱旁，物资会自动拾取','Stay by the box to collect supplies') :
        near ? use+t(' 搜箱，原地等搜索完成',' to search. Stay until it finishes.') :
          t('跟黄色箭头去箱子旁','Follow the yellow arrows to the box'),
      point:s.box,label:t('起步补给','Starter supplies'),interact:near&&!g.search,route:!near&&!g.activeVehicle};
  }
  if(s.phase==='grace') return {title:t('补给已拿到','Supplies collected'),hint:t('小怪马上出现，可以先站稳','Get your bearings. Small enemies are approaching.')};
  return {title:t('击退附近的小怪','Defeat the nearby critters'),
    hint:touch?t('拖右摇杆瞄准并开火','Drag right stick to aim and fire'):t('移动鼠标瞄准，左键开火','Mouse to aim, left click to fire'),
    point:s.practice.find(e=>!e.dead),label:t('小怪','Critter')};
}
