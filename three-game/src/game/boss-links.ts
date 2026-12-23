/** A short, interruptible second beat. Uses snapshots from the actual cast, never
 * a freshly aimed invisible attack. No permanent solids or map gates are added. */
import type { Enemy, Game, Icewall } from './game';
import type { EnemyType } from './data';
import { F_SIGHT } from './map';

type Point = { x: number; y: number };
type Patch = Point & { radius: number; hole: number };
type Seam = { a: Point; b: Point; width: number };
type LinkSpec = [name: string, cue: string, colour: string, seconds: number];

// One motif per encounter. Mint four-hole buttons are always optional counters,
// while striped ribbon and dotted rims always denote areas to leave.
export const BOSS_LINKS = {
  harvest:       ['回垄风', '换到刚割过的麦垄', '#ffd45c', 1.65],
  goose:         ['脚印回响', '别踩回三次震地的脚印', '#ffb868', 1.55],
  blackSail:     ['退潮漩涡', '翻滚横穿拖索可扯断它，也可离开危险区', '#66e4ff', 1.7],
  harborBoss:    ['铁钩收缆', '离开身后的拖索', '#79d3ff', 1.45],
  foundryBoss:   ['炉心回压', '站稳泄压钮，或退出热圈躲到实墙后', '#ff975d', 1.9],
  broodQueen:    ['绒线哺育', '踩断绿线，阻止幼崽披甲', '#9ff4b6', 3.4],
  frostMarshal:  ['冰室封冻', '走出缺口或打破一块冰', '#9ce8ff', 2.3],
  ironGuard:     ['铁幕换防', '抢占任一绿扣，打断换防', '#94f7c9', 2.2],
  flameAce:      ['双翼余焰', '离开两侧余焰带', '#ff8757', 2.5],
  radarWarden:   ['静默回声', '停步半秒或躲到墙后', '#90eaff', 2.2],
  pharaohFalcon: ['日蚀反转', '日斑熄灭后，圆心安全', '#ffd566', 3.85],
  teddyBear:     ['脱线玩偶', '踩住任一纽扣，缝合裂口', '#9bf6cd', 2.45],
  duckKing:      ['金印征召', '进入绿印，阻止近卫登场', '#ffe094', 2.7],
} satisfies Partial<Record<EnemyType, LinkSpec>>;

type LinkId = keyof typeof BOSS_LINKS;

/** Optional counters leave the original danger geometry and fallback in place. */
export const BOSS_COUNTERS = {
  blackSail: { kind:'roll-seam', grace:.2, stun:1.15, success:'拖索扯断！' },
  foundryBoss: { kind:'hold-vent', hold:[.48,.58], radius:28, speed:30, stun:1.6, success:'泄压成功！' },
} as const;
export interface BossLink {
  id: LinkId;
  age: number;
  duration: number;
  circles: Patch[];
  seams: Seam[];
  buttons: Patch[];
  units?: Enemy[];
  ice?: Icewall[];
  still: number;
  counterHold?: number;
  priorPlayer?: Point;
  face?: number;
  locked?: boolean;
  start: Point;
}

const pos = (p: Point): Point => ({ x:p.x, y:p.y });
const dist = (a: Point, b: Point) => Math.hypot(a.x-b.x, a.y-b.y);
const along = (a: Point, b: Point, t: number): Point =>
  ({x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t});
const spot = (p: Point, radius: number, hole=0): Patch => ({...pos(p), radius, hole});
const left = (p: Point, angle: number, d: number) =>
  ({x:p.x-Math.sin(angle)*d, y:p.y+Math.cos(angle)*d});
const seen = (g: Game, a: Point, b: Point) => g.grid.los(a.x,a.y,b.x,b.y,F_SIGHT);
function nearSeam(p: Point, {a,b,width}: Seam) {
  const dx=b.x-a.x, dy=b.y-a.y;
  const f=((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy || 1);
  return dist(p,along(a,b,Math.max(0,Math.min(f,1)))) <= width*.5;
}

function crossesTowline(from:Point,to:Point,{a,b}:Seam) {
  const dx=b.x-a.x,dy=b.y-a.y, span=dx*dx+dy*dy;
  if (span<1) return false;
  const pre=dx*(from.y-a.y)-dy*(from.x-a.x), post=dx*(to.y-a.y)-dy*(to.x-a.x);
  if (!pre || pre*post>0) return false;
  const hit=along(from,to,pre/(pre-post));
  const t=((hit.x-a.x)*dx+(hit.y-a.y)*dy)/span;
  return t>=0 && t<=1;
}

/** Called while the original warning geometry still exists. */
export function beginBossLink(g: Game, e: Enemy, additions?: Enemy[]) {
  const id=e.type;
  if (!(id in BOSS_LINKS) || !e.def.encounter || e.dead || g.player.dead || g.ended || g.mode==='demo') return;
  const key=id as LinkId;
  const [name, cue, colour, seconds]=BOSS_LINKS[key];
  const c: BossLink={id:key, age:0, duration:seconds, circles:[], seams:[], buttons:[], still:0, start:pos(e)};
  const p=g.player, phase=e.def.encounter.phases[e.skillPhase];
  const angle=Math.atan2(p.y-e.y,p.x-e.x);
  switch (key) {
    case 'harvest':
      // Reap marked the stems; the wind now sweeps ONLY the gaps between them.
      for (let i=1;i<e.lines.length;i++) {
        const l=e.lines[i], x=(l.x0+e.lines[i-1].x0)/2;
        c.seams.push({a:{x,y:l.y0}, b:{x,y:l.y1}, width:72});
      }
      if (!c.seams.length) return;
      break;
    case 'goose':
      for (const mark of e.linkTrail??[]) c.circles.push(spot(mark, e.skillPhase?69:57));
      if (!c.circles.length) return;
      break;
    case 'blackSail': {
      if (!e.tideTarget || e.castSkill==='summon') return;
      const target=pos(e.tideTarget);
      c.priorPlayer=pos(p);
      // Remaining crew tow their own lines to the old anchor; no live homing.
      c.seams.push({a:pos(e),b:target,width:62});
      for (const mate of g.enemies.filter(m=>m.pirate&&!m.dead&&dist(m,target)<360).slice(0,2))
        c.seams.push({a:pos(mate),b:target,width:36});
      c.circles.push(spot(target,e.castSkill==='dropAnchor'?85:49));
      break;
    }
    case 'harborBoss':
      if (!e.linkTrail?.length) return;
      c.seams.push({a:e.linkTrail[0], b:pos(e), width:74});
      break;
    case 'foundryBoss': {
      const inner=phase.range*.73, {radius,hold}=BOSS_COUNTERS.foundryBoss;
      c.counterHold=hold[g.difficulty==='hero'?1:0];
      c.circles.push(spot(e,phase.range+74,inner));
      // Place the optional vent just inside the safe eye, on a walkable,
      // visible lane. Never promise a counter when no unblocked site exists.
      const offset=inner-radius-8;
      if (offset>e.r+radius+12) for (const turn of [0,Math.PI/3,-Math.PI/3,2*Math.PI/3,-2*Math.PI/3,Math.PI]) {
        const a=angle+turn, node={x:e.x+Math.cos(a)*offset,y:e.y+Math.sin(a)*offset};
        if (g.nav.isOpen(node.x,node.y) && g.squadSpace(node.x,node.y,p.r+2) && seen(g,node,e)) {
          c.buttons.push(spot(node,radius)); break;
        }
      }
      break;
    }
    case 'broodQueen':
      if (!additions?.length) return;
      c.units=additions.filter(unit=>!unit.dead&&!unit.def.boss);
      if (!c.units.length) return;
      break;
    case 'frostMarshal': {
      const back=e.lines[2];
      if (!back || !g.icewalls.length) return;
      const [a,b]=e.lines;
      const centre={x:(a.x0+a.x1+b.x0+b.x1)*.25, y:(a.y0+a.y1+b.y0+b.y1)*.25};
      c.ice=g.icewalls.slice();
      c.circles.push(spot(centre, Math.hypot(back.x0-back.x1,back.y0-back.y1)*.46));
      break;
    }
    case 'ironGuard': {
      const l=e.lines[Math.floor(e.lines.length/2)];
      c.face=l?Math.atan2(l.y1-l.y0,l.x1-l.x0):angle;
      for (const side of [-1,1]) {
        for (const offset of [115,78,158]) {
          const node=left(e,c.face,offset*side);
          if (g.nav.isOpen(node.x,node.y)&&seen(g,node,e)) {c.buttons.push(spot(node,46));break;}
        }
      }
      if (!c.buttons.length) return;
      break;
    }
    case 'flameAce':
      for (const l of e.lines) {
        const a={x:l.x0,y:l.y0}, b={x:l.x1,y:l.y1}, heading=Math.atan2(b.y-a.y,b.x-a.x);
        for (const side of [-1,1]) c.seams.push({
          a:left(along(a,b,.29),heading,side*105), b:left(along(a,b,.71),heading,side*105),width:62
        });
      }
      if (!c.seams.length) return;
      break;
    case 'radarWarden':
      if (!seen(g,e,p) || dist(e,p)>phase.range) return;
      c.circles.push(spot(p,e.skillPhase?188:154));
      break;
    case 'pharaohFalcon':
      for (const m of e.marks) {
        const r=m.radius??75;
        // All three dark eyelets stay safe even where two glints overlap.
        c.circles.push(spot(m,r+69,r*.83));
      }
      if (!c.circles.length) return;
      c.duration=e.skillPhase?4.4:3.9;
      break;
    case 'teddyBear':
      for (const l of e.lines) {
        const a={x:l.x0,y:l.y0}, b={x:l.x1,y:l.y1};
        for (const t of [.66,.84,.48]) {
          const node=along(a,b,t);
          if (g.nav.isOpen(node.x,node.y)) { c.buttons.push(spot(node,35)); break; }
        }
      }
      if (!c.buttons.length) return;
      break;
    case 'duckKing': {
      const m=e.marks[0];
      if (!m) return;
      // No free prevention by staying in the purple bind: exit first, then contest.
      c.buttons.push(spot(m,m.radius??78));
      c.locked=dist(p,m)<=(m.radius??78);
      break;
    }
  }
  e.link=c;
  const hint=key==='foundryBoss'&&!c.buttons.length?'退出热圈或躲到实墙后':cue;
  g.msg(name+' · '+(c.locked?'先离开王印，再回踩':hint), colour);
  g.sfx.beep(585);
}

/** Returns true only if the royal seal completed uncontested. The Game owns
 * guard placement, so it can reuse the original collision and population checks. */
export function tickBossLink(g: Game, e: Enemy, dt: number): boolean {
  const c=e.link, p=g.player;
  if (!c || e.dead || p.dead || g.ended || e.stunT>0 || g.mode==='demo') {
    e.link=undefined;
    return false;
  }
  c.age+=dt;
  const free=!g.activeVehicle;
  const [name,,colour]=BOSS_LINKS[c.id];
  const success=(message:string,stun=.9) => {
    e.link=undefined;
    if (stun>0) { e.special='stun'; e.specialT=stun; }
    g.text(e.x,e.y-53,message,'#99ffd1',18,true);
    g.sfx.beep(850);
    return false;
  };
  if (c.id==='broodQueen' && c.units) {
    for (let i=c.units.length-1;i>=0;i--) {
      const u=c.units[i];
      if (u.dead || !seen(g,e,u) || (free && nearSeam(p,{a:e,b:u,width:44}))) {
        c.units.splice(i,1);
        if (!u.dead) g.text(u.x,u.y-26,'断线','#92ffd5',14);
      }
    }
    if (!c.units.length) return success('绒线全断！',1.15);
  }
  if (c.id==='frostMarshal' && c.ice?.some(w=>w.dead||!g.icewalls.includes(w))) {
    // The other two sides crumble as well. Never keep a closed cage.
    for (const w of c.ice) w.dead=true;
    return success('冰室瓦解！');
  }
  if (c.id==='radarWarden') {
    if (!seen(g,e,p) || dist(c.circles[0],p)>c.circles[0].radius) return success('回声丢失',.45);
    c.still=free && Math.hypot(p.vx,p.vy)<12 && p.rollT<=0 ? c.still+dt : 0;
    if (c.still>=.5) return success('静默成功！');
  }
  if (c.id==='blackSail') {
    const prior=c.priorPlayer;
    c.priorPlayer=pos(p);
    if (prior && c.age<c.duration && free && p.rootT<=0 && p.rollT>0 &&
      c.age>=BOSS_COUNTERS.blackSail.grace && dist(prior,p)<=Math.max(14,dt*850) &&
      c.seams.some(seam=>crossesTowline(prior,p,seam)) && seen(g,c.start,p)) {
      return success(BOSS_COUNTERS.blackSail.success,BOSS_COUNTERS.blackSail.stun);
    }
  }
  if (c.age<c.duration && c.id==='foundryBoss') {
    const vent=BOSS_COUNTERS.foundryBoss, button=c.buttons[0];
    const holding=free && !!button && dist(p,button)<=button.radius &&
      p.rootT<=0 && p.rollT<=0 && Math.hypot(p.vx,p.vy)<=vent.speed && seen(g,p,button);
    c.still=holding?c.still+dt:0;
    if (c.still>=(c.counterHold??vent.hold[g.difficulty==='hero'?1:0])) return success(vent.success,vent.stun);
  }
  if (c.buttons.length && c.id!=='foundryBoss') {
    const touching=c.buttons.some(node=>dist(node,p)<=node.radius);
    if (c.locked && !touching) {
      c.locked=false;
      g.text(p.x,p.y-38,'回踩王印！','#96ffce',15);
    }
    if (free && !c.locked && touching && c.age>=.15 && p.rootT<=0) {
      if (c.id==='duckKing') return success('王印已夺！',1.25);
      if (c.id==='ironGuard') return success('换防中断！',1.1);
      return success('缝好了！',1.35);
    }
  }
  if (c.age<c.duration) return false;
  e.link=undefined;
  if (c.id==='duckKing') return true;
  if (c.id==='ironGuard') {
    e.armor=Math.min(e.armorMax,e.armor+(e.skillPhase?24:15));
    g.text(e.x,e.y-45,'换防完成',colour,16);
    return false;
  }
  if (c.id==='broodQueen') {
    for (const unit of c.units??[]) {
      unit.armor+=e.skillPhase?18:12;
      unit.armorMax=Math.max(unit.armorMax,unit.armor);
      g.text(unit.x,unit.y-30,'绒甲',colour,14);
    }
    return false;
  }
  if (c.id==='teddyBear') {
    for (const b of c.buttons) g.fires.push({x:b.x,y:b.y,r:64,t:0,dur:2.6,tick:0,hostile:true,cotton:true});
    g.text(e.x,e.y-46,'棉絮漏出来了！','#fff2cb',16);
    return false;
  }
  const hit=c.seams.some(s=>nearSeam(p,s)) ||
    (c.circles.some(m=>dist(p,m)<=m.radius) && !c.circles.some(m=>dist(p,m)<m.hole));
  if (!free || !hit || p.rollT>0 || p.armorInvuln>0 || !seen(g,c.start,p)) {
    if (c.id==='foundryBoss') return success('炉心过热！',1.25);
    if (c.id==='goose') return success('回声落空！',.7);
    return false;
  }
  // The warning uses the player's ground centre, NOT an inflated hit radius;
  // overlapping areas resolve at most once. All pulls use collision-safe velocity.
  switch(c.id) {
    case 'blackSail':
    case 'harborBoss': {
      const source=c.id==='blackSail'?c.seams[0].a:c.seams[0].b;
      const force=530/Math.max(1,dist(source,p));
      p.kvx+=(source.x-p.x)*force;
      p.kvy+=(source.y-p.y)*force;
      break;
    }
    case 'harvest':
    case 'frostMarshal':
    case 'radarWarden':
      p.chillT=Math.max(p.chillT,c.id==='harvest'?.8:1.45);
      break;
    default: {
      const dmg=e.def.encounter?.phases[e.skillPhase].damage??0;
      g.damagePlayer(Math.round(dmg*.38),c.start.x,c.start.y,true);
    }
  }
  g.text(p.x,p.y-38,name,colour,16);
  return false;
}
