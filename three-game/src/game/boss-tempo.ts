import type { Enemy, Game } from './game';
import type { EnemyType } from './data';
import { F_BULLET, F_SIGHT } from './map';
import type { ProjectileShape } from './projectiles';

type Volley = [shape: ProjectileShape, colour: string, speed: number, damage: number, spacing: number, delay: number];

// A: a readable moving object replaces a burst, not another timed warning.
// Spacing is the gap between lanes at the target, independent of range.
const THREADS: Partial<Record<EnemyType, Volley>> = {
  harvest:       ['spindle', '#ce8619', 305, 12, 87, 6.2],
  goose:         ['star',    '#f9824c', 335, 13, 94, 6.2],
  blackSail:     ['oval',    '#24afce', 362, 15, 77, 5.5],
  harborBoss:    ['spindle', '#1ca89f', 370, 15, 76, 5.5],
  foundryBoss:   ['star',    '#f67031', 345, 16, 80, 5.4],
  broodQueen:    ['oval',    '#75b338', 330, 17, 74, 4.9],
  frostMarshal:  ['spindle', '#34bff3', 405, 17, 82, 5.3],
  ironGuard:     ['star',    '#e85150', 352, 16, 70, 6.0],
  flameAce:      ['star',    '#f35c32', 418, 17, 86, 5.6],
  radarWarden:   ['spindle', '#17b5ba', 440, 18, 76, 5.8],
  pharaohFalcon: ['oval',    '#c59024', 346, 18, 72, 5.4],
  duckKing:      ['star',    '#b05bf2', 415, 20, 70, 5.2],
};

export function visibleToPlayer(g:Game, e:Enemy) {
  if (!e.canSee || e.visA < .72 || g.player.dead || g.ended) return false;
  // The ortho ground extents take the current 3D zoom/tilt into account.
  const a = g.screenToWorld(0,0), b = g.screenToWorld(g.viewW,g.viewH);
  return e.x >= Math.min(a.x,b.x) && e.x <= Math.max(a.x,b.x) &&
    e.y >= Math.min(a.y,b.y) && e.y <= Math.max(a.y,b.y);
}

export function throwStitches(g:Game, e:Enemy, dt:number, d:number, axis:number) {
  const pattern = THREADS[e.type];
  if (!pattern || !visibleToPlayer(g,e) || g.training || g.mode!=='raid') {
    e.threadSeen = 0;
    return false;
  }
  e.threadSeen = (e.threadSeen ?? 0) + dt;
  e.threadCd = (e.threadCd ?? 1.55) - dt;
  if (e.threadSeen < .65 || e.threadCd > 0 || e.reloadT > 0 || e.cd > 0 ||
    d < 190 || d > 555 || Math.cos(e.aim-axis)<.90 || g.player.rootT > 0) return false;
  // Never layer a volley over a signature that's about to start.
  const ready = e.type === 'harborBoss' ? e.chargeCd : e.honkCd;
  const [shape,color,speed,damage,spacing,delay] = pattern;
  if (ready < d/speed + .4 || g.segmentInSmoke(e.x,e.y,g.player.x,g.player.y) ||
      !g.grid.los(e.x,e.y,g.player.x,g.player.y,F_SIGHT | F_BULLET)) return false;
  const bossVolley = {hit:false};
  const n = e.phase && e.type !== 'goose' && e.type !== 'harvest' ? 2 : 1;
  for (let i=-n;i<=n;i++) {
    const a = axis+Math.atan2(i*spacing,d), vx=Math.cos(a)*speed, vy=Math.sin(a)*speed;
    // Start at the root so even a thin wall beside the caster stops a side lane.
    g.bullets.push({x:e.x,y:e.y,ox:e.x,oy:e.y,vx,vy,z:14,from:1,src:e,crit:false,pierce:0,
      life:(d+138)/speed,dmg:damage+3*e.phase,bossVolley,color,shape,w:5,scarab:e.type==='pharaohFalcon'});
  }
  e.threadCd = delay;
  e.burst = 0; e.burstPause = Math.max(1.05,d/speed+.16);
  e.kick = 1;
  g.sfx.play('throw',e.x,e.y,.78);
  return true;
}

// B: a short tell followed by a committed dash. The same speed sets both
// displacement and the lifetime of the existing charge.
export const rushSpeed = (e:Enemy) => e.type==='harborBoss' ? (e.skillPhase?1230:1080) : 640;

export interface TeddyPounce {
  stage:'wind'|'air'|'recover';
  t:number; duration:number;
  sx:number; sy:number; x:number; y:number;
  r:number; flight:number; damage:number;
}
type Free = (x:number,y:number) => boolean;

// Trace the full path at bear width, back off from blocked landing points,
// and never teleport into the player, a wall or an extraction zone.
export function tryTeddyPounce(g:Game,e:Enemy,dist:number,a:number,free:Free) {
  if (!visibleToPlayer(g,e) || dist>385 || e.chargeCd>0 || e.stunT>0 ||
      g.ended || g.player.dead || g.mode!=='raid' || g.training ||
      g.segmentInSmoke(e.x,e.y,g.player.x,g.player.y) ||
      !g.grid.los(e.x,e.y,g.player.x,g.player.y,F_SIGHT)) return false;
  const dx=Math.cos(a), dy=Math.sin(a);
  const target=Math.max(0,dist-e.r-g.player.r-2);
  let end=0;
  for(let i=1,n=Math.ceil(target/7);i<=n;i++){
    const d=target*i/n, x=e.x+dx*d, y=e.y+dy*d;
    if(!free(x,y)) break;
    end=d;
  }
  const r=e.phase?86:78;
  if(dist-end>=r-3) return false;
  const x=e.x+dx*end,y=e.y+dy*end;
  if(g.extracts.some(z=>Math.hypot(x-z.x,y-z.y)<r+z.r)) return false;
  e.teddyPounce={stage:'wind', t:0, duration:e.phase?.43:.55, sx:e.x,sy:e.y,x,y,r,
    flight:Math.min(.33,Math.max(.18,end/(e.phase?1275:1070))),damage:e.phase?35:28};
  e.aim=a; e.vx=e.vy=e.kvx=e.kvy=0;
  e.castSkill=null;
  g.sfx.play('honk',e.x,e.y,.75);
  return true;
}

export function tickTeddyPounce(g:Game,e:Enemy,dt:number,free:Free) {
  const s=e.teddyPounce;
  if(!s) return;
  e.vx=e.vy=e.kvx=e.kvy=0;
  if(g.ended || g.player.dead || e.dead || e.stunT>0) {
    e.teddyPounce=undefined; e.chargeCd=1.6;
    return;
  }
  const settle=()=>{
    s.stage='recover'; s.t=0; s.duration=e.phase?.49:.68;
    e.chargeCd=e.phase?2.25:2.95;
    e.honkCd=Math.max(e.honkCd,.48);
    e.losT=0;
  };
  s.t+=dt;
  if(s.stage==='wind'){
    if(s.t<s.duration) return;
    s.stage='air';s.t-=s.duration;s.duration=s.flight;
    g.puff(s.sx,s.sy,8,'#f6dac3',6,91,.24);
  }
  if(s.stage==='air'){
    const t=Math.min(1,s.t/s.duration);
    const x=s.sx+(s.x-s.sx)*t,y=s.sy+(s.y-s.sy)*t;
    // Re-sweep against moving cars and any new obstacle; an interrupted
    // flight cannot deal damage remotely at its original advertised point.
    const x0=e.x,y0=e.y,n=Math.max(1,Math.ceil(Math.hypot(x-x0,y-y0)/7));
    for(let i=1;i<=n;i++){
      const px=x0+(x-x0)*i/n,py=y0+(y-y0)*i/n;
      if(!free(px,py)) { settle(); return; }
      e.x=px; e.y=py;
    }
    e.losT=0;
    if(t<1) return;
    settle();
    g.puff(e.x,e.y,14,'#f5aa78',8,154,.33);
    g.sfx.play('stun',e.x,e.y,.87);
    const p=g.player, d=Math.hypot(p.x-e.x,p.y-e.y);
    g.addTrauma(d<s.r?.4:.14);
    if(d < s.r && g.grid.los(e.x,e.y,p.x,p.y,F_SIGHT)) {
      g.damageBossTarget(s.damage,e.x,e.y);
      if(!g.activeVehicle && p.rollT<=0 && p.armorInvuln<=0 && !p.dead) {
        p.kvx+=Math.cos(e.aim)*410; p.kvy+=Math.sin(e.aim)*410;
      }
    }
    return;
  }
  if(s.t>=s.duration) e.teddyPounce=undefined;
}

// C: a slow heavy ring. Both renderers read the exact front used by collision.
// The first contact spends the entire wave, even if rolled through or blocked.
export interface HeatWave {x:number;y:number;r:number;range:number;hit:boolean}
export const WAVE_HALF_WIDTH=12;
export function tickHeatWave(g:Game,e:Enemy) {
  const w=e.heatWave;
  if(!w) return;
  const previous=w.r, p=g.player, speed=e.skillPhase?255:225;
  w.r=Math.max(0,w.range-speed*Math.max(0,e.specialT));
  const d=Math.hypot(p.x-w.x,p.y-w.y);
  if(!w.hit && !p.dead && !g.ended && d>=previous-WAVE_HALF_WIDTH-p.r && d<=w.r+WAVE_HALF_WIDTH+p.r) {
    w.hit=true;
    if(!g.grid.los(w.x,w.y,p.x,p.y,F_SIGHT)) return;
    g.damageBossTarget(e.def.encounter!.phases[e.skillPhase].damage,w.x,w.y,e.type);
    if(!g.activeVehicle && p.rollT<=0 && p.armorInvuln<=0 && !p.dead && d>0){
      p.kvx+=(p.x-w.x)/d*555; p.kvy+=(p.y-w.y)/d*555;
    }
  }
}
