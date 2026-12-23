import type { Game } from './game';
import { F_MOVE, F_SIGHT, type RaidMapId } from './map';

interface TrailFork { x: number; y: number; dx: number; dy: number }
const EAST = (x:number,y:number):TrailFork => ({x,y,dx:64,dy:0});
// Landmarks and loot intentionally are not part of this table. Each anchor
// points along the entrance lane, on the old-zone side of the decision.
const FORKS: Partial<Record<RaidMapId, TrailFork>> = {
  island:EAST(3172,1968), spool:EAST(2372,1104), harbor:EAST(2892,1104),
  foundry:EAST(3052,1232), playland:EAST(3572,1104), hatchery:EAST(2972,1152),
  desert:EAST(2872,1024), outpost:EAST(3172,1104), airbase:EAST(2672,752),
  mausoleum:EAST(3372,1968),
  bedroom:EAST(1652,496),
  skerries:EAST(3185,1100),
};

export const trailFork = (id: RaidMapId) => FORKS[id];
export const SIDE_TRAIL_RANGE = 148;

export function visibleTrailFork(g:Game): TrailFork | undefined {
  if (g.mode !== 'raid' || g.training || g.ended || g.player.dead || g.bagOpen ||
      g.search || g.activeVehicle || g.exZone || g.nearRescue || g.rescuing || g.nearC || g.nearVehicle ||
      g.input.interactVisible || !g.dialogue.canChat || g.worldInteractions?.hint ||
      g.roseGarden?.hint || g.bedroom?.hint || g.raidStarter && g.raidStarter.phase !== 'done') return;
  const fork = trailFork(g.mapId);
  if (!fork) return;
  const p = g.player, dx = fork.x - p.x, dy = fork.y - p.y;
  if (dx*dx + dy*dy > SIDE_TRAIL_RANGE*SIDE_TRAIL_RANGE || !g.grid.los(p.x,p.y,fork.x,fork.y,F_MOVE)) return;
  if (g.recentRaidCombat || g.enemies.some(e => {
    if (e.dead) return false;
    const x = e.x-p.x, y = e.y-p.y, d2 = x*x + y*y;
    return d2 < 950**2 && (e.state === 'react' || e.state === 'engage') && (e.canSee || !!e.special) ||
           d2 < 148**2 && g.grid.los(p.x,p.y,e.x,e.y,F_SIGHT);
  })) return;
  return fork;
}
