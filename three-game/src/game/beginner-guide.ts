import type { Game } from './game';
import { F_MOVE, type Solid } from './map';
import { Nav } from './physics';
import type { GuideCue, GuidePoint } from './training';

const supplies = new WeakMap<Game['grid'], number>();
export function bedroomCue(g: Game, touch: boolean, en: boolean): GuideCue | undefined {
  if (g.mapId !== 'bedroom' || g.training || g.mode !== 'raid') return;
  const t = (zh: string, eng: string) => en ? eng : zh;
  const boss = g.enemies.find(e => e.type === 'cookieCat' && !e.dead);
  const use = touch ? t('点交互键', 'Tap Interact') : t('按 E', 'Press E');
  if (!boss && g.stats.killsBy.cookieCat) return {
    title:t('主线 · 从星线门撤离', 'MAIN · Leave through the Threadgate'),
    hint:t('沿箭头进绿圈，等倒数走完','Follow the arrows into the ring and wait'),
    point:g.extracts[0], label:t('星线门','Threadgate'), route:true,
  };
  if (!boss) return;
  const p = g.player;
  // The optional first task uses the closest accessible-looking starter container
  // and remains stable as the player crosses the map.
  if (!supplies.has(g.grid)) {
    let best = Infinity, index = -1;
    g.containers.forEach((c, i) => {
      if (c.body || !c.items.length || (c.type !== 'crate' && c.type !== 'duffel' && c.type !== 'toolbox')) return;
      const distance = Math.hypot(c.x-p.x,c.y-p.y);
      if (distance < best) { best = distance; index = i; }
    });
    supplies.set(g.grid,index);
  }
  const box = g.containers[supplies.get(g.grid) ?? -1];
  const fightingCat = boss.canSee || boss.state === 'engage' || !!boss.catFight;
  if (!g.raidStarter && box && !box.items.some(i => i.taken) && !p.backpack.length && g.t < 50 &&
      Math.hypot(p.x-boss.x,p.y-boss.y) > 245 && !fightingCat) {
    const near = g.nearC === box;
    return { title:t('可选 · 先搜一个箱子','OPTIONAL · Search a supply box'),
      hint:g.search?.c === box ? t('站在箱旁，等自动拾取', 'Stay close to collect the supplies') :
        near ? use+t(' 搜索，原地等一下',' to search. Stay near the box.') :
        t('跟黄箭头走，小地图也有标记','Follow yellow arrows or the minimap pin'),
      point:box, label:t('可搜物资','Supplies'), route:!near, interact:near && !g.search };
  }
  return { title:t('主线 · 击败胖团','MAIN · Defeat Chonk'),
    hint:fightingCat ? (touch ? t('躲开红色预警，再用右摇杆开火','Dodge the red warning, then fire with right stick') :
       t('看见红色预警就躲开，再瞄准开火','Dodge the red warning, then aim and fire')) :
       t('跟黄色标记去找胖团','Follow the yellow marker to Chonk'),
    point:boss, label:t('胖团','Chonk'), route:!fightingCat && Math.hypot(p.x-boss.x,p.y-boss.y)>165 };
}

type Step = { x:number; y:number; angle:number };
type Field = { nav:Nav; cell:number };
const routes = new WeakMap<Game['grid'], Field>();
/** Guidance has its own navigation field; never steer players or overwrite enemy AI. */
function rawGuideSteps(g: Game, point: GuidePoint): Step[] {
  const p = g.player;
  const distance = Math.hypot(point.x-p.x,point.y-p.y);
  if (distance < 72) return [];
  const cap = Math.min(distance-28,226);
  const out: Step[] = [];
  const clear = (x:number,y:number,nx:number,ny:number) =>
    g.grid.los(x,y,nx,ny,F_MOVE) && g.squadSpace(nx,ny,p.r);
  if (clear(p.x,p.y,point.x,point.y)) {
    const x = (point.x-p.x)/distance, y = (point.y-p.y)/distance;
    for (let d=42; d<=cap;d+=38) {
      const nx=p.x+x*d,ny=p.y+y*d;
      if (!clear(p.x,p.y,nx,ny)) break;
      out.push({x:nx,y:ny,angle:Math.atan2(y,x)});
    }
    // The center ray can clear a corner that the player's whole body cannot.
    if (out.length) return out;
  }
  let field = routes.get(g.grid);
  if (!field) { field={nav:new Nav(g.map.w,g.map.h,g.grid,p.r),cell:-1}; routes.set(g.grid,field); }
  const {nav} = field;
  const cell=nav.idx(point.x,point.y);
  if (cell!==field.cell) { nav.compute(point.x,point.y); field.cell=cell; }
  let x=p.x,y=p.y,d=0;
  const v={x:0,y:0};
  for (let i=0;i<16&&d<cap;i++) {
    const gx=x,gy=y;
    if (!nav.dir(x,y,v,false)) break;
    const hop=Math.min(cap-d,26);
    if (hop<1) break;
    const factor=hop;
    x+=v.x*factor; y+=v.y*factor;
    if (!clear(gx,gy,x,y)) break;
    d+=hop;
    if (d>35 && (out.length===0 || Math.hypot(x-out.at(-1)!.x,y-out.at(-1)!.y)>31))
      out.push({x,y,angle:Math.atan2(v.y,v.x)});
  }
  return out;
}


// One neighborhood query per displayed chord. Rectangle corners remain
// round: an expanded AABB alone would reject valid diagonal approaches.
const nearbySolids: Solid[] = [];
function guideCrossesBox(x:number,y:number,dx:number,dy:number,l:number,t:number,r:number,b:number) {
  let lo=0,hi=1;
  if(Math.abs(dx)<1e-9) { if(x < l || x > r) return false; }
  else { const a=(l-x)/dx,c=(r-x)/dx; lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c)); }
  if(Math.abs(dy)<1e-9) { if(y < t || y > b) return false; }
  else { const a=(t-y)/dy,c=(b-y)/dy; lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c)); }
  return lo<=hi;
}
export function bedroomGuideChord(g:Game,x:number,y:number,nx:number,ny:number) {
  const dx=nx-x,dy=ny-y,len=dx*dx+dy*dy,r=g.player.r-1e-6;
  const n=g.grid.query(Math.min(x,nx)-r,Math.min(y,ny)-r,Math.max(x,nx)+r,Math.max(y,ny)+r,F_MOVE,nearbySolids);
  const close=(px:number,py:number,limit:number)=>{
    const k=len ? Math.max(0,Math.min(1,((px-x)*dx+(py-y)*dy)/len)) : 0;
    return (px-x-k*dx)**2+(py-y-k*dy)**2 < limit*limit;
  };
  for(let i=0;i<n;i++) {
    const s=nearbySolids[i];
    if(s.t!==0) { if(close(s.x,s.y,r+s.r)) return false; continue; }
    const l=s.x,t=s.y,a=l+s.w,b=t+s.h;
    if(guideCrossesBox(x,y,dx,dy,l-r,t,a+r,b) || guideCrossesBox(x,y,dx,dy,l,t-r,a,b+r)
        || close(l,t,r) || close(a,t,r) || close(l,b,r) || close(a,b,r)) return false;
  }
  return true;
}

/** Check the chords the player can actually see and follow. This neither
 * recomputes Nav nor stores door state. Only the first bad chord may add a
 * local bend; never put an arrow after an unverified gap. */
export function guideSteps(g:Game,point:GuidePoint):Step[] {
  const raw=rawGuideSteps(g,point);
  if(g.mapId!=='bedroom' || g.training || !raw.length) return raw;
  let {x,y}=g.player;
  let added=false;
  const safe:Step[]=[];
  for(const next of raw) {
    if(bedroomGuideChord(g,x,y,next.x,next.y)) {
      safe.push(next);x=next.x;y=next.y;continue;
    }
    if(added) break;
    const angle=Math.atan2(next.y-y,next.x-x);
    let bx=0,by=0,best=Infinity;
    for(const d of [15,27,39]) {
      // Six side samples per ring plus a reverse fallback.
      for(const offset of [-1,1,-2,2,-3,3,4]) {
        const a=angle+offset*Math.PI/4,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
        if(!g.squadSpace(px,py,g.player.r) || !bedroomGuideChord(g,x,y,px,py)
            || !bedroomGuideChord(g,px,py,next.x,next.y)) continue;
        const score=d+Math.hypot(next.x-px,next.y-py);
        if(score<best){best=score;bx=px;by=py;}
      }
      // A more distant ring can't improve a near-direct solution.
      if(best<Math.hypot(next.x-x,next.y-y)+d*.33) break;
    }
    if(!Number.isFinite(best)) break;
    safe.push({x:bx,y:by,angle:Math.atan2(by-y,bx-x)});
    safe.push({...next,angle:Math.atan2(next.y-by,next.x-bx)});
    x=next.x;y=next.y;added=true;
  }
  return safe;
}
