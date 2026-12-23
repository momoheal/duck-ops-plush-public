import { CHARACTERS, WEAPONS, type CharacterId } from './data';
import { F_BULLET, F_MOVE, F_SIGHT, getRaidMap, type RaidMapId } from './map';
import { segCircle } from './physics';
import { RESCUE_KITS } from './rescue';
import type { Game, Enemy } from './game';

export const SQUAD_LIMIT = 2;
const permanentCrew = CHARACTERS.filter(({ id }) => id !== 'duck').map(({ id }) => id);
export const SQUAD_RESCUE_TOTAL = permanentCrew.length;
export const squadRescueCount = (unlocked: readonly CharacterId[]) => permanentCrew.filter(id => unlocked.includes(id)).length;
export const squadUnlocked = (unlocked: readonly CharacterId[]) => squadRescueCount(unlocked) === SQUAD_RESCUE_TOTAL;
export function squadEligible(id: RaidMapId) {
  return id !== 'vehicleRange' && (getRaidMap(id).bosses?.length ?? 1) > 1;
}

// Neither storage nor a caller can recruit an unreleased/locked character, clone the
// leader, or bypass the two support slots. Preserve the player's assignment order.
export function squadRoster(value: unknown, leader: CharacterId | undefined, unlocked: readonly CharacterId[]) {
  const list: CharacterId[] = [];
  if (Array.isArray(value)) for (const id of value) {
    if (id !== leader && (id === 'duck' || unlocked.includes(id)) &&
        CHARACTERS.some(c => c.id === id) && !list.includes(id)) list.push(id);
    if (list.length === SQUAD_LIMIT) break;
  }
  return list;
}

// Percentages are per teammate, additive, and apply only within formation.
// Cover is an expendable pool, not free armor or a permanent operator upgrade.
export const SUPPORT = {
  duck:    { link: 7, guard: 10, hp: 32 },
  pilot:   { link: 8, guard: 8,  hp: 30 },
  tank:    { link: 4, guard: 15, hp: 46 },
  scout:   { link: 9, guard: 6,  hp: 26 },
  hamster: { link: 5, guard: 12, hp: 40 },
  rabbit:  { link: 7, guard: 9,  hp: 35 },
  gull:    { link: 10, guard: 5, hp: 24 },
  chick:   { link: 8, guard: 10, hp: 28 },
} as const;

type Point = { x: number; y: number };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const radius = 12.5;
export type SquadReceipt = { id: CharacterId; retired: boolean; covered: number; links: number };

export class Companion {
  x = 0; y = 0; vx = 0; vy = 0; walk = 0;
  angle = 0; aimAngle = 0; kick = 0; flash = 0;
  hp: number;
  readonly maxHp: number;
  ammo: number;
  reload = 0;
  cooldown = 0;
  covered = 0;
  links = 0;
  linkedUntil = 0;
  linkX = 0; linkY = 0;
  readonly weapon: string;
  readonly tint: string;
  readonly trail: Point[] = [];
  constructor(readonly id: CharacterId, readonly slot: number) {
    this.hp = this.maxHp = SUPPORT[id].hp;
    this.weapon = id === 'duck' ? 'rifle' : RESCUE_KITS[id].weapon;
    this.ammo = WEAPONS[this.weapon].mag;
    this.tint = slot ? '#a6d7ff' : '#83f1bb';
  }
}

export class FieldSquad {
  readonly members: Companion[];
  private boarded = false;
  private heading: number;
  constructor(private readonly game: Game, ids: CharacterId[]) {
    this.heading = game.player.aim;
    this.boarded = !!game.activeVehicle;
    this.members = ids.map((id, slot) => new Companion(id, slot));
    this.regroup();
  }

  private open(x: number, y: number) {
    return this.game.squadSpace(x, y, radius);
  }

  // Verify the full body, not just a sight ray. Also catches newly spawned ice
  // and parked vehicles, which are not present in the static nav field.
  private clear(a: Point, b: Point) {
    const n = Math.max(1, Math.ceil(distance(a, b) / 6));
    for (let i = 1; i <= n; i++) {
      if (!this.open(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
    }
    return true;
  }

  private wing(slot: number, rear = 42, side = 38) {
    const p = this.game.player, c = Math.cos(this.heading), s = Math.sin(this.heading);
    const offset = slot ? -side : side;
    return { x: p.x - rear * c - offset * s, y: p.y - rear * s + offset * c };
  }

  // Only deployment and stepping out of a vehicle re-seed positions. Never
  // teleport a stuck teammate through a closed door or into a boss arena.
  private regroup() {
    const p = this.game.player;
    this.heading = p.aim;
    for (const m of this.members) {
      if (m.hp <= 0) continue;
      let spot: Point = p;
      for (let i = 0; i < 14; i++) {
        const a = this.heading + Math.PI + (m.slot ? 1 : -1) * (.72 + i * .47);
        const test = { x: p.x + 51 * Math.cos(a), y: p.y + 51 * Math.sin(a) };
        if (this.clear(p, test) && (!m.slot || distance(this.members[0], test) > 30)) {
          spot = test; break;
        }
      }
      m.x = spot.x; m.y = spot.y;
      m.vx = m.vy = m.kick = m.flash = m.linkedUntil = 0;
      m.aimAngle = m.angle = this.heading;
      m.trail.length = 0;
      m.trail.push({ x: p.x, y: p.y });
    }
  }

  private destination(m: Companion) {
    const p = this.game.player, trail = m.trail;
    const last = trail[trail.length - 1];
    if (!last || distance(last, p) >= 9) {
      trail.push({ x: p.x, y: p.y });
      if (trail.length > 78) trail.shift();
    }

    // Wide V in the open, file through doorways in the leader's footsteps.
    const wing = this.wing(m.slot);
    if (distance(m, p) < 112 && this.clear(p, wing) && this.clear(m, wing)) return wing;
    const gap = 39 + 34 * m.slot;
    const d = distance(m, p);
    if (d < 145 && this.clear(m, p)) {
      if (d > gap) return { x: p.x + (m.x - p.x) * gap / d, y: p.y + (m.y - p.y) * gap / d };
      const rear = this.wing(m.slot, gap, 0);
      return this.clear(p, rear) && this.clear(m, rear) ? rear : m;
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      const point = trail[i];
      if (distance(m, point) > 144 || distance(m, point) < 2 || !this.clear(m, point)) continue;
      // Do not discard earlier waypoints until the follower actually reaches this one.
      if (distance(m, point) < 8) trail.splice(0, i);
      return point;
    }
    const dir = { x: 0, y: 0 };
    if (this.game.nav.dir(m.x, m.y, dir)) {
      const step = { x: m.x + 20 * dir.x, y: m.y + 20 * dir.y };
      if (this.clear(m, step)) return step;
    }
    return m;
  }

  tick(dt: number) {
    const g = this.game, p = g.player;
    if (p.dead || g.ended || dt <= 0) return;
    if (g.activeVehicle) { this.boarded = true; return; }
    if (this.boarded) { this.boarded = false; this.regroup(); }
    if (Math.hypot(p.vx, p.vy) > 32) {
      const turn = Math.atan2(p.vy, p.vx) - this.heading;
      this.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 8);
    }
    for (const m of this.members) {
      if (m.hp <= 0) continue;
      const goal = this.destination(m);
      const d = distance(m, goal);
      const speed = distance(m, p) > 120 ? 450 : 335;
      const step = d < 1 ? 0 : Math.min(d, dt * speed, Math.max(75, d * 15) * dt);
      const scale = step / (d || 1);
      m.vx = (goal.x - m.x) * scale / dt;
      m.vy = (goal.y - m.y) * scale / dt;
      m.x += m.vx * dt; m.y += m.vy * dt;
      m.walk += step * .083;
      m.kick = Math.max(0, m.kick - dt * 24);
      m.flash = Math.max(0, m.flash - dt * 6);
      const kit = m.id === 'duck' ? { weapon: m.weapon } : RESCUE_KITS[m.id];
      const target = distance(m, p) < 176 ? g.companionTarget(m.x, m.y, kit) : undefined;
      if (!g.updateCompanionFire(m, kit, target, dt) && g.t > m.linkedUntil) m.aimAngle = p.aim;
      m.angle = step > .25 ? Math.atan2(m.vy, m.vx) : m.aimAngle;
    }
  }

  private connected(m: Companion) {
    const g = this.game, p = g.player;
    return m.hp > 0 && !g.activeVehicle && !this.boarded && !p.dead && !g.ended && distance(m, p) <= 146 &&
      g.grid.los(m.x, m.y, p.x, p.y, F_MOVE | F_SIGHT) && this.unfrozen(m, p);
  }

  private unfrozen(a: Point, b: Point) {
    return !this.game.icewalls.some(w => !w.dead && segCircle(a.x, a.y, b.x-a.x, b.y-a.y, w.x, w.y, w.r) >= 0);
  }

  // Independent companion bullets do not trigger the linked-hit perk.
  link(e: Enemy, damage: number) {
    const g = this.game;
    if (!e.vis || e.visA < .3 || distance(g.player, e) > 440 || damage <= 0 ||
        g.segmentInSmoke(g.player.x, g.player.y, e.x, e.y) ||
        !g.grid.los(g.player.x, g.player.y, e.x, e.y, F_SIGHT | F_BULLET) || !this.unfrozen(g.player, e)) return damage;
    let bonus = 0;
    for (const m of this.members) {
      if (!this.connected(m) || !g.grid.los(m.x, m.y, e.x, e.y, F_BULLET | F_SIGHT) ||
          !this.unfrozen(m, e) || g.segmentInSmoke(m.x, m.y, e.x, e.y)) continue;
      bonus += SUPPORT[m.id].link;
      m.aimAngle = Math.atan2(e.y - m.y, e.x - m.x);
      if (g.t >= m.linkedUntil) {
        m.links++;
        m.linkX = e.x; m.linkY = e.y;
        m.linkedUntil = g.t + .24;
        m.kick = 3;
        g.lights.push({ x: m.x, y: m.y, r: 42, color: m.tint, life: .12, max: .12 });
      }
    }
    return damage * (1 + bonus / 100);
  }

  cover(damage: number) {
    let spared = 0;
    for (const m of this.members) {
      if (damage <= 0 || !this.connected(m)) continue;
      const guard = Math.min(m.hp, damage * SUPPORT[m.id].guard / 100);
      m.hp -= guard;
      m.covered += guard;
      m.flash = 1;
      spared += guard;
      if (m.hp <= 0) this.game.text(m.x, m.y - 18, 'SOS', '#ffc7a4', 14);
    }
    return damage - spared;
  }

  receipt(): SquadReceipt[] {
    return this.members.map(m => ({
      id: m.id, retired: m.hp <= 0, covered: Math.round(m.covered), links: m.links,
    }));
  }
}
