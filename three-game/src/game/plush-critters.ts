import type { EnemyType } from './data';
import type { Enemy, Game } from './game';
import { F_MOVE, type RaidMapId } from './map';

export type Critter = 'tideCrab' | 'bellFinch' | 'springHare' | 'crumbMouse';
export function isCritter(id?: EnemyType): id is Critter {
  return id === 'tideCrab' || id === 'bellFinch' || id === 'springHare' || id === 'crumbMouse';
}
export interface CritterBeat {
  phase: 'watch' | 'call' | 'tuck' | 'leap' | 'recover' | 'flee' | 'pinch' | 'snap';
  left: number;
  dx: number;
  dy: number;
}

// Authored chicken packs only. The opening ambush, demo, training, bosses and escorts stay untouched.
const colonies: Partial<Record<RaidMapId, Critter[]>> = {
  harbor: ['bellFinch', 'crumbMouse'], foundry: ['crumbMouse'],
  playland: ['springHare', 'crumbMouse'], hatchery: ['bellFinch', 'springHare'],
  outpost: ['springHare', 'bellFinch'], skerries: ['bellFinch'],
  spool: ['crumbMouse'], desert: ['crumbMouse', 'springHare'],
};

/** Exchange one existing chick per flock. Keep a clear halo around doors, exits and player spawns. */
export function addCritter(game: Game, cx: number, cy: number, slot: number) {
  const kind = colonies[game.mapId]?.[slot];
  if (!kind || game.training || game.mode !== 'raid' || game.map.gauntlet) return false;
  const { map } = game;
  for (let i = 0; i < 25; i++) {
    const a = i * Math.PI / 4, d = Math.ceil(i / 8) * 35;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    if (!game.nav.isOpen(x,y) || game.grid.resolve({ x, y }, 28, F_MOVE)) continue;
    if (map.spawns.some(s => Math.hypot(x-s.x,y-s.y) < 510) ||
        map.extractions.some(z => Math.hypot(x-z.x,y-z.y) < z.r + 110) ||
        (map.rescue && Math.hypot(x-map.rescue.x,y-map.rescue.y) < 120) ||
        map.floors.some(f => f.roofed && x > f.x-65 && y > f.y-65 && x < f.x+f.w+65 && y < f.y+f.h+65) ||
        map.floors.some(f => f.doors?.some(q => Math.hypot(q.x-x,q.y-y) < 96)) ||
        game.vehicles.some(v => Math.hypot(v.x-x,v.y-y) < 85) ||
        game.enemies.some(e => Math.hypot(e.x-x,e.y-y) < e.r + 28)) continue;
    game.spawnEnemy(kind,x,y);
    return true;
  }
  return false;
}

/** Called only inside the existing engage state. Keep the game's movement, walls, stun and fog. */
export function tickCritter(g: Game, e: Enemy, dt: number, dist: number, nx: number, ny: number,
  dv: { x: number; y: number }) {
  const beat = e.critter ??= { phase: 'watch', left: 0, dx: nx, dy: ny };
  const steer = (forward: number, side = 0) => {
    dv.x = (nx * forward - ny * side) * e.def.speed;
    dv.y = (ny * forward + nx * side) * e.def.speed;
  };
  const touch = () => {
    if (e.atkCd > 0 || dist > g.player.r + e.r + 5 ||
        !g.grid.los(e.x,e.y,g.player.x,g.player.y,F_MOVE)) return false;
    g.damagePlayer(e.def.melee, e.x,e.y);
    g.sfx.play('peck',e.x,e.y);
    e.atkCd = 1.15;
    return true;
  };
  beat.left -= dt;
  if (e.type === 'tideCrab') {
    // The claws open and commit to one facing. Walking out of the arc cancels
    // the hit; a miss still makes the crab retreat, never a second free pinch.
    const reach = e.r + g.player.r + 10;
    if (beat.phase === 'pinch') {
      if (beat.left > 0) return;
      beat.phase = 'snap'; beat.left = .13; e.atkCd = 1.42;
      if (!g.player.dead && dist <= reach && nx*beat.dx + ny*beat.dy > .5 &&
          g.grid.los(e.x,e.y,g.player.x,g.player.y,F_MOVE)) g.damagePlayer(e.def.melee,e.x,e.y);
      g.sfx.play('peck',e.x,e.y);
      return;
    }
    if (beat.phase === 'snap') {
      if (beat.left > 0) return;
      beat.phase = 'recover'; beat.left = .54; e.strafe *= -1;
    }
    if (beat.phase === 'recover' && beat.left > 0) {
      steer(-.37,.59*e.strafe);
      return;
    }
    if (dist < reach && e.atkCd <= 0) {
      beat.phase = 'pinch'; beat.left = .35; beat.dx = nx; beat.dy = ny;
      return;
    }
    beat.phase = 'watch';
    e.strafeT -= dt;
    if (e.strafeT <= 0) { e.strafe *= -1; e.strafeT = .53; }
    // Broad scuttling on the sand, then close the last gap head-on.
    if (e.atkCd > 0) steer(dist < 62 ? -.24 : .3,.56*e.strafe);
    else if (dist < 78) steer(.74,.2*e.strafe);
    else steer(.63,.74*e.strafe);
  } else if (e.type === 'bellFinch') {
    if (beat.phase === 'call') {
      if (beat.left > 0) return;
      // Only nearby idle flockmates respond. No spawning, chaining, or boss aggro.
      let count = 0;
      for (const ally of g.enemies) {
        if (ally.dead || ally.stunT > 0 || ally.type !== 'chicken' || ally.state !== 'idle' ||
            Math.hypot(ally.x-e.x, ally.y-e.y) > 255 || !g.grid.los(e.x,e.y,ally.x,ally.y,F_MOVE)) continue;
        ally.state = 'hunt'; ally.huntT = 3; ally.alertT = 1;
        ally.lastX = e.lastX; ally.lastY = e.lastY;
        if (++count === 2) break;
      }
      g.sfx.play('cluck', e.x,e.y);
      g.text(e.x,e.y-27,count ? '叮！跟上' : '叮！', '#fff3a6', 15);
      beat.phase = 'watch'; e.atkCd = 6;
    }
    if (e.atkCd <= 0) {
      beat.phase = 'call'; beat.left = .7; e.alertT = .7;
      return;
    }
    steer(dist > 208 ? .76 : dist < 125 ? -.82 : 0, .36 * e.strafe);
  } else if (e.type === 'springHare') {
    if (beat.phase === 'tuck') {
      if (beat.left > 0) return;
      beat.phase = 'leap'; beat.left = .34;
    }
    if (beat.phase === 'leap') {
      dv.x = beat.dx * e.def.speed * 1.6;
      dv.y = beat.dy * e.def.speed * 1.6;
      if (touch() || beat.left <= 0) {
        beat.phase = 'recover'; beat.left = .84; dv.x = dv.y = 0;
      }
      return;
    }
    if (beat.left > 0) return;
    if (dist < 128 && e.atkCd <= 0) {
      beat.phase = 'tuck'; beat.left = .46; beat.dx = nx; beat.dy = ny; e.alertT = .46;
    } else { beat.phase = 'watch'; steer(.68); }
  } else {
    if (beat.phase === 'flee' && beat.left > 0) {
      steer(-.85, .34 * e.strafe);
      return;
    }
    if (touch()) {
      beat.phase = 'flee'; beat.left = .86; e.strafe *= -1;
      g.text(e.x,e.y-26,'溜啦！','#ffe0aa',14);
    } else {
      beat.phase = 'watch';
      steer(.81, Math.sin(g.realT * 9 + e.id) * .56);
    }
  }
}
