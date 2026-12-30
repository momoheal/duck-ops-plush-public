import type { BossSocketMap } from '../boss-rig/types';
import type { Enemy, Game } from '../game';
import { QUAKE_STEPS } from '../data';
import { CAT_BAIT_R, CAT_GIFT_R, CAT_LEAP_R, COOKIE_R, catStep } from '../cookie-cat-fight';
import { BOSS_COUNTERS } from '../boss-links';
import { BossVfxPool, GlyphId, TAU, readSocket } from './pool';

const sat = (x: number) => Math.max(0, Math.min(1, x));

/**
 * Maritime, Industrial, Meadow & Bedroom Boss 3D VFX:
 *  - harvest (麦穗稻草鸭): Glinting scythe charge + 3D golden wheat furrows + sweeping wind-tornado gaps
 *  - goose (鹅老大): Brass-horn beak sonic cone + 3-beat escalating step rings + glowing webbed footprint echoes
 *  - blackSail (黑帆船长): Curling 3D surf wave + falling 3D giant iron anchor + 3D cyan roll-cuttable towlines
 *  - harborBoss (铁钩船长): Sparking steel hook charge + sea-spray dash wake + snapping drag-chain link
 *  - foundryBoss (炉心监工): Twin chimney flame jets + billowing 3D molten-slag heatWave wall + mint-steam hold-vent valve
 *  - cookieCat (饼干大王·胖团): 3-stripe claw slash ribbons + golden crumb arcs + gift-box confetti + biscuit aroma rings
 */
export function updateMaritimeBossVfx(
  pool: BossVfxPool,
  g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  animT: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const phase = e.def.encounter?.phases[e.skillPhase];
  const windup = Math.max(0.01, phase?.windup ?? 1);
  const progress = e.special?.endsWith('Wind') && e.specialT > 0 ? sat(1 - e.specialT / windup) : 0;
  const spin = quiet ? 0 : animT;

  switch (e.type) {
    case 'harvest':
      renderHarvestVfx(pool, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'goose':
      renderGooseVfx(pool, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'blackSail':
      renderBlackSailVfx(pool, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'harborBoss':
      renderHarborBossVfx(pool, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'foundryBoss':
      renderFoundryBossVfx(pool, g, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'cookieCat':
      renderCookieCatVfx(pool, g, e, sock, animT, spin, quiet, lowSpec);
      break;
    default:
      break;
  }
}

function renderHarvestVfx(
  pool: BossVfxPool,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const scythe = readSocket(sock, e, 'weapon', 24, 18, 38);

  // Beat 1: Reap Wind-up — glinting scythe blade flare + sweeping golden scythe arcs & swirling chaff (no stark white rails)
  if (e.special === 'newWind' && progress > 0) {
    const hot = progress > 0.78;
    const col = hot ? '#ffe570' : '#d6b63c';
    pool.socketCharge(scythe.pos, 18, '#d8b038', '#ffe88a', 0.45 + 0.6 * progress, spin * 4);
    pool.push(pool.glowArc, scythe.pos.x, scythe.pos.y, scythe.pos.z, 46, 12, 46, '#f2c84b', e.aim - 0.6 + progress * 0.5, 0.68 * progress);

    for (let i = 0; i < e.lines.length; i++) {
      const line = e.lines[i];
      const mx = (line.x0 + line.x1) * 0.5;
      const my = (line.y0 + line.y1) * 0.5;
      const sweepY = line.y0 + (line.y1 - line.y0) * progress;
      // Layered low sweeping curved golden scythe arcs gliding down the furrow
      pool.push(pool.glowArc, line.x0, sweepY, 8, line.w * 1.35, 14, line.w * 1.35, col, Math.PI * 0.5, 0.85);
      pool.push(pool.glowArc, line.x0, sweepY - 16, 12, line.w * 1.05, 10, line.w * 1.05, '#ffbe3d', Math.PI * 0.5, 0.65);
      pool.glyphDisc(GlyphId.WheatScythe, mx, my, 2.4, line.w * 0.62, spin * 0.8 + i, '#e8be42', 0.52 + 0.35 * progress);
      // Swirling golden wheat chaff tufts & vibrating stalks along the furrow
      const tufts = lowSpec ? 3 : 6;
      for (let k = 0; k < tufts; k++) {
        const f = (k + 0.5) / tufts;
        const sy = line.y0 + (line.y1 - line.y0) * f;
        const sway = quiet ? 0 : Math.sin(spin * 14 + k + i) * 0.32;
        const sideX = (k % 2 ? 1 : -1) * (line.w * 0.32);
        pool.push(pool.solidCrystal, line.x0 + sideX, sy, 1, 6, 14 + 10 * progress, 6, k % 2 ? '#e5aa3b' : '#c98232', k, 1, sway, 0);
        if (!lowSpec) {
          const lift = 6 + ((spin * 36 + k * 11) % 24);
          pool.push(pool.solidBox, line.x0 + sideX * 0.65 + Math.cos(spin * 6 + k) * 9, sy, lift, 8, 3, 3, '#f2c95a', spin * 5 + k, 1, 0.4, k);
        }
      }
    }
  }

  // Link: 回垄风 — Swirling golden hay-wind vortex funnels rushing down the gaps between lanes!
  const link = e.link;
  if (link && link.id === 'harvest') {
    const t = sat(link.age / link.duration);
    for (let i = 0; i < link.seams.length; i++) {
      const s = link.seams[i];
      const dx = s.b.x - s.a.x;
      const dy = s.b.y - s.a.y;
      pool.beamBetween(s.a.x, s.a.y, 4, s.b.x, s.b.y, 4, s.width * 0.45, '#ffd45c', 0.52 + 0.35 * t, '#fff6c4');
      const funnels = lowSpec ? 2 : 4;
      for (let k = 0; k < funnels; k++) {
        const f = quiet ? (k + 0.5) / funnels : ((t * 1.3 + k / funnels) % 1);
        const px = s.a.x + dx * f;
        const py = s.a.y + dy * f;
        pool.push(pool.glowVortex, px, py, 2, s.width * 0.72, 48 + 26 * t, s.width * 0.72, '#ffe078', spin * 4.5 + k, 0.55);
        pool.push(pool.solidBox, px + Math.cos(spin * 5 + k) * 16, py + Math.sin(spin * 5 + k) * 16, 22 + k * 6, 10, 4, 4, '#e5b244', spin * 6 + k, 1);
      }
    }
  }
}

function renderGooseVfx(
  pool: BossVfxPool,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const beak = readSocket(sock, e, 'beak', 22, 0, 56);
  const footL = readSocket(sock, e, 'footL', 4, -12, 4);
  const footR = readSocket(sock, e, 'footR', 4, 12, 4);
  const phase = e.def.encounter?.phases[e.skillPhase];
  const range = phase?.range ?? 300;

  // Beat 1: 3-Beat Quake Wind-up — Beak brass-horn sonic rings + 3 concentric high-contrast step rings
  if (e.special === 'honkWind' && e.castSkill === 'quake') {
    const step = e.echo ?? 0;
    const stepProg = step > 0 ? sat(1 - e.specialT / 0.45) : progress;
    const curR = range * (QUAKE_STEPS[step] ?? 1);
    const hot = stepProg > 0.75;

    // Brass-horn acoustic rings pulsing from open goose beak!
    pool.socketCharge(beak.pos, 18, '#ff9c44', '#fff2b0', 0.5 + 0.7 * stepProg, spin * 5);
    const sonic = quiet ? 0.5 : (spin * 3.5) % 1;
    const bx = beak.pos.x + beak.dir.x * (12 + sonic * 36);
    const by = beak.pos.y + beak.dir.y * (12 + sonic * 36);
    pool.push(
      pool.glowRing,
      bx,
      by,
      beak.pos.z,
      20 + sonic * 48,
      3.5,
      20 + sonic * 48,
      '#ffd97a',
      e.aim,
      (1 - sonic) * 0.9,
      Math.PI * 0.5,
      0,
    );

    // Charged stomping foot glow
    const stompFoot = step % 2 === 0 ? footL.pos : footR.pos;
    pool.socketCharge(stompFoot, 16, '#ff8e3c', '#fff4c4', 0.4 + 0.7 * stepProg, -spin * 4);

    // 3 concentric step rings with crisp current-beat highlight
    for (let k = 0; k < QUAKE_STEPS.length; k++) {
      const rr = range * QUAKE_STEPS[k];
      const activeBeat = k === step;
      pool.ring3D(
        e.x,
        e.y,
        2.2 + k * 0.3,
        rr,
        activeBeat ? 5.2 : 2.8,
        activeBeat ? (hot ? '#fff3bd' : '#ffaa4a') : '#966134',
        activeBeat ? 0.92 : k < step ? 0.22 : 0.42,
        activeBeat,
        activeBeat ? '#fff6cc' : undefined,
      );
    }
    // Shrinking telegraph timing ring matching curR
    pool.ring3D(e.x, e.y, 3.4, curR * (1.18 - 0.18 * stepProg), 3.4, '#ffe58f', 0.55 + 0.45 * stepProg, false);
  }

  // Link: 脚印回响 — Oversized 3D glowing webbed goose-foot stamps pulsing before pop
  const link = e.link;
  if (link && link.id === 'goose') {
    const t = sat(link.age / link.duration);
    for (let i = 0; i < link.circles.length; i++) {
      const m = link.circles[i];
      const col = t > 0.78 ? '#fff4c0' : '#ffb45c';
      pool.ring3D(m.x, m.y, 2.5, m.radius, 4.8, col, 0.88, true, '#fff2c2');
      // 3D sculpted webbed footprint emblem rising in center
      const lift = 4 + 12 * Math.pow(t, 2);
      pool.push(pool.solidSphere, m.x, m.y, lift, 22, 6, 18, '#ff9c38', i * 0.7, 1);
      for (const toe of [-1, 0, 1]) {
        const ta = i * 0.7 + toe * 0.42;
        pool.push(pool.solidSphere, m.x + Math.cos(ta) * 16, m.y + Math.sin(ta) * 16, lift, 10, 5, 10, '#ffd478', ta, 1);
      }
      if (!lowSpec && t > 0.5) {
        pool.push(pool.glowSphere, m.x, m.y, lift + 6, m.radius * t, 14, m.radius * t, '#ffb868', 0, (t - 0.5) * 0.9);
      }
    }
  }
}

function renderBlackSailVfx(
  pool: BossVfxPool,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const hand = readSocket(sock, e, 'weapon', 22, 16, 40);
  const phase = e.def.encounter?.phases[e.skillPhase];

  // Beat 1: Surf / DropAnchor / HighTide Wind-up
  if (e.special === 'honkWind' && e.tideTarget) {
    if (e.castSkill === 'dropAnchor') {
      const { x, y } = e.tideTarget;
      const hot = progress > 0.78;
      pool.socketCharge(hand.pos, 20, '#ffc754', '#fff8d4', 0.45 + 0.7 * progress, spin * 4);
      pool.ring3D(x, y, 2.5, 89, 5.2, hot ? '#fff2bc' : '#ff8c44', 0.92, true, '#ffe394');
      pool.glyphDisc(GlyphId.CompassAnchor, x, y, 2.8, 86, spin * 1.1, '#ffd06b', 0.75);
      // Giant 3D Iron Anchor visibly descending from the sky toward impact!
      const dropZ = 18 + Math.pow(1 - progress, 2.2) * 175;
      stampIronAnchor3D(pool, x, y, dropZ, 1.0 + 0.25 * progress, spin * 1.8 * (1 - progress));
      pool.beamBetween(x, y, 3, x, y, dropZ, 16 * progress, '#6be6ff', 0.4 * progress);
    } else if (e.castSkill === 'highTide') {
      const step = e.echo ?? 0;
      const stepProg = step > 0 ? sat(1 - e.specialT / 0.58) : progress;
      const rad = 130 * (step + 1);
      // Thick foaming turquoise tidal wave walls expanding outward
      pool.ring3D(e.x, e.y, 3.0, Math.max(20, rad - 51), 5.0, '#45d6f5', 0.78, true);
      pool.ring3D(e.x, e.y, 3.0, rad + 51, 5.0, '#45d6f5', 0.88, true, '#d8ffff');
      const frontR = Math.max(20, rad - 51 + 102 * stepProg);
      pool.ring3D(e.x, e.y, 8 + 8 * stepProg, frontR, 9.0, '#a8f8ff', 0.96, false);
      // Foaming water crest beads riding the front wave
      const crests = lowSpec ? 8 : 16;
      for (let k = 0; k < crests; k++) {
        const a = (k * TAU) / crests + spin * 1.6;
        pool.push(pool.solidSphere, e.x + Math.cos(a) * frontR, e.y + Math.sin(a) * frontR, 12 + (k % 2) * 5, 16, 14, 16, k % 2 ? '#e6ffff' : '#58d4ed', a, 1);
      }
    } else if (e.castSkill === 'surf') {
      const range = phase?.range ?? 350;
      const dir = Math.atan2(e.cdy, e.cdx);
      const front = range * (0.18 + 0.82 * progress);
      pool.socketCharge(hand.pos, 18, '#58e4ff', '#ffffff', 0.5 + 0.6 * progress, spin * 3);
      // 3D curling tidal wave arc sweeping through the cone!
      pool.push(pool.glowArc, e.x, e.y, 12 + 10 * progress, front * 2, 22, front * 2, '#5ce6ff', dir, 0.85);
      pool.push(pool.glowArc, e.x, e.y, 18 + 10 * progress, front * 1.92, 14, front * 1.92, '#ebffff', dir, 0.92);
      const spray = lowSpec ? 5 : 9;
      for (let k = 0; k < spray; k++) {
        const a = dir - 0.76 + (k / (spray - 1)) * 1.52;
        const sx = e.x + Math.cos(a) * front;
        const sy = e.y + Math.sin(a) * front;
        pool.push(pool.solidSphere, sx, sy, 14 + (k % 2) * 6, 18, 16, 18, k % 2 ? '#e8ffff' : '#4ecce6', a, 1);
      }
    }
  }

  // Link: 退潮漩涡 — Taut 3D Glowing Cyan Roll-Cuttable Tow-Cables + Whirlpool Vortex!
  const link = e.link;
  if (link && link.id === 'blackSail') {
    const t = sat(link.age / link.duration);
    for (let i = 0; i < link.seams.length; i++) {
      const s = link.seams[i];
      // Elevated 3D luminous anchor-tow cable (roll across to snap!)
      pool.beamBetween(s.a.x, s.a.y, 18, s.b.x, s.b.y, 12, 8.5, '#54e2ff', 0.92, '#e8ffff');
      // Animated inward water-pull chevron sparks along cable
      const ticks = lowSpec ? 3 : 5;
      for (let k = 0; k < ticks; k++) {
        const f = quiet ? (k + 0.5) / ticks : ((1 - (spin * 1.6 + k / ticks)) % 1 + 1) % 1;
        const px = s.a.x + (s.b.x - s.a.x) * f;
        const py = s.a.y + (s.b.y - s.a.y) * f;
        pool.push(pool.glowSphere, px, py, 16, 13, 13, 13, '#d4ffff', 0, 0.85);
      }
    }
    for (let i = 0; i < link.circles.length; i++) {
      const c = link.circles[i];
      pool.ring3D(c.x, c.y, 2.8, c.radius, 5.0, '#62e8ff', 0.9, true, '#e8ffff');
      pool.push(pool.glowVortex, c.x, c.y, 2, c.radius * 1.8, 46 + 24 * t, c.radius * 1.8, '#4ad6f5', -spin * 3.8, 0.52);
      stampIronAnchor3D(pool, c.x, c.y, 14, 0.92, 0.4);
    }
  }
}

/** Stamp a recognizable 3D plush-metal iron anchor centered at (x, y, z). */
export function stampIronAnchor3D(
  pool: BossVfxPool,
  x: number,
  y: number,
  z: number,
  scale: number,
  yaw: number,
): void {
  const s = scale;
  const c = Math.cos(yaw);
  const sn = Math.sin(yaw);
  // Central vertical shank + brass top ring + crossbar stock
  pool.push(pool.solidBox, x, y, z + 20 * s, 9 * s, 46 * s, 9 * s, '#2e3f52', yaw, 1);
  pool.push(pool.solidBox, x, y, z + 34 * s, 9 * s, 8 * s, 38 * s, '#d8a84e', yaw, 1);
  pool.push(pool.glowRing, x, y, z + 46 * s, 18 * s, 3.2, 18 * s, '#ffe28c', yaw, 0.9, Math.PI * 0.5, 0);
  // Curved left & right iron flukes
  for (const side of [-1, 1]) {
    const fx = x - sn * side * 18 * s;
    const fy = y + c * side * 18 * s;
    pool.push(pool.solidBox, fx, fy, z + 6 * s, 9 * s, 10 * s, 28 * s, '#415870', yaw, 1, side * 0.55, 0);
    pool.push(pool.solidCrystal, fx - sn * side * 10 * s, fy + c * side * 10 * s, z + 11 * s, 12 * s, 16 * s, 12 * s, '#b8ccd8', yaw, 1, side * 0.4, 0);
  }
}

function renderHarborBossVfx(
  pool: BossVfxPool,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const hook = readSocket(sock, e, 'offhand', 20, -22, 32);
  const phase = e.def.encounter?.phases[e.skillPhase];

  // Beat 1: Charge Wind-up — Sparking steel hook + braided rope dash rails
  if (e.special === 'chargeWind' && progress > 0) {
    const len = phase?.range ?? 360;
    const ang = Math.atan2(e.cdy, e.cdx);
    const nx = -e.cdy;
    const ny = e.cdx;
    const col = progress > 0.78 ? '#fff0ba' : '#58ccff';
    pool.socketCharge(hook.pos, 22, '#4ab8f0', '#ffe694', 0.55 + 0.75 * progress, spin * 5);
    // Braided dash lane rails
    for (const side of [-1, 1]) {
      const ox = nx * side * (e.r + 8);
      const oy = ny * side * (e.r + 8);
      pool.beamBetween(e.x + ox, e.y + oy, 3.5, e.x + e.cdx * len + ox, e.y + e.cdy * len + oy, 3.5, 5.5, col, 0.78, '#ffe694');
    }
    // Sliding brass-blue chevron darts
    const darts = lowSpec ? 3 : 5;
    for (let k = 0; k < darts; k++) {
      const f = quiet ? (k + 0.5) / darts : (spin * 2.1 + k / darts) % 1;
      const dx = e.x + e.cdx * (36 + f * (len - 50));
      const dy = e.y + e.cdy * (36 + f * (len - 50));
      pool.push(pool.glowArc, dx, dy, 8, 44, 10, 44, '#8eeaff', ang, (1 - f * 0.5) * 0.85);
    }
  }

  // Beat 3: Active High-Speed Hook Charge — Sea-spray wake & glowing nose hook-slash cone!
  if (e.special === 'charge') {
    const ang = Math.atan2(e.cdy, e.cdx);
    const nx = -e.cdy;
    const ny = e.cdx;
    pool.push(pool.glowArc, e.x + e.cdx * 26, e.y + e.cdy * 26, 26, 78, 22, 78, '#7ce8ff', ang, 0.95);
    pool.push(pool.glowArc, e.x + e.cdx * 32, e.y + e.cdy * 32, 26, 56, 14, 56, '#fff3c4', ang, 0.92);
    // Twin foaming sea-spray wakes trailing behind boots
    const wake = lowSpec ? 3 : 6;
    for (let k = 0; k < wake; k++) {
      const back = 18 + k * 20;
      const side = k % 2 ? 1 : -1;
      const sx = e.x - e.cdx * back + nx * side * (16 + k * 4);
      const sy = e.y - e.cdy * back + ny * side * (16 + k * 4);
      const sz = 18 - k * 2;
      pool.push(pool.solidSphere, sx, sy, 8 + k * 2, sz, sz * 0.8, sz, k % 2 ? '#e6ffff' : '#58c8e8', ang, 1);
    }
  }

  // Link: 铁钩收缆 — Glowing taut iron chain-and-hook pulling back along dash path
  const link = e.link;
  if (link && link.id === 'harborBoss') {
    const t = sat(link.age / link.duration);
    for (let i = 0; i < link.seams.length; i++) {
      const s = link.seams[i];
      pool.beamBetween(s.a.x, s.a.y, 14, s.b.x, s.b.y, 18, 9, '#6ed4ff', 0.88, '#ffe694');
      const links = lowSpec ? 5 : 9;
      for (let k = 0; k < links; k++) {
        const f = (k + 0.5) / links;
        const px = s.a.x + (s.b.x - s.a.x) * f;
        const py = s.a.y + (s.b.y - s.a.y) * f;
        pool.push(pool.solidDisc, px, py, 15, 11, 5, 11, k % 2 ? '#d8a64c' : '#6f8796', spin * 3 + k, 1, Math.PI * 0.4, 0);
      }
      pool.ring3D(s.a.x, s.a.y, 2.5, 36 * (1 - 0.3 * t), 4.0, '#88e4ff', 0.8, false);
    }
  }
}

function renderFoundryBossVfx(
  pool: BossVfxPool,
  g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const pack = readSocket(sock, e, 'backProp', -22, 0, 52);
  const ca = Math.cos(e.aim);
  const sa = Math.sin(e.aim);
  const nx = -sa;
  const ny = ca;

  // Twin Furnace Chimney Vent Flames (fires only during pulse windup / heatWave / Phase 2 so idle stays clean!)
  if (e.special === 'honkWind' || e.heatWave || e.phase > 0) {
    const heat = e.special === 'honkWind' ? 0.9 + progress * 1.1 : e.heatWave ? 1.75 : 0.75;
    const flick = quiet ? 1 : 0.85 + 0.22 * Math.sin(spin * 22);
    for (const side of [-1, 1]) {
      const cx = pack.pos.x + nx * side * 15;
      const cy = pack.pos.y + ny * side * 15;
      const cz = pack.pos.z + 10;
      const h = 18 * heat * flick;
      pool.beamBetween(cx, cy, cz, cx, cy, cz + h, 8.5 * Math.min(1.4, heat), '#ff6822', 0.65, '#ffcf66');
    }
  }

  // Beat 1: Pulse Wind-up — Rotating molten gear sigil + rising furnace core embers
  if (e.special === 'honkWind' && progress > 0) {
    const range = e.def.encounter?.phases[e.skillPhase]?.range ?? 250;
    pool.ring3D(e.x, e.y, 2.4, range, 5.2, progress > 0.78 ? '#fff0b2' : '#ff7a2a', 0.9, true, '#ffdc78');
    pool.glyphDisc(GlyphId.FurnaceGear, e.x, e.y, 2.7, range * 0.85, spin * 0.9, '#ff8e38', 0.5 + 0.45 * progress);
    pool.ring3D(e.x, e.y, 3.6, Math.max(18, range * progress), 4.0, '#ffd468', 0.82, false);
  }

  // Beat 3: Active Expanding Molten-Slag HeatWave Wall tracking exact e.heatWave.r!
  if (e.heatWave && !g.ended && e.heatWave.r > 2) {
    const { x, y, r, hit } = e.heatWave;
    const alpha = hit ? 0.52 : 0.98;
    // Tall 3D glowing molten wave torus + bright inner plasma core
    pool.ring3D(x, y, 10, r, 14.0, '#ff6820', alpha, true, '#ffe680');
    pool.ring3D(x, y, 22, r * 0.99, 8.0, '#ffae3c', alpha * 0.78, false);
    // Erupting molten slag globules & embers riding the wavefront
    const count = lowSpec ? 10 : Math.min(24, Math.max(10, Math.ceil(r / 13)));
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count + r * 0.01;
      const bounce = quiet ? 10 : 8 + Math.abs(Math.sin(i * 2.1 + spin * 12)) * 22;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      pool.push(pool.solidSphere, px, py, bounce, 11, 14, 11, i % 2 ? '#ff6420' : '#ffbf48', a, 1);
      pool.push(pool.glowSphere, px, py, bounce + 5, 16, 20, 16, '#ffd26a', a, 0.72 * alpha);
    }
  }

  // Link: 炉心回压 — Boiling molten outer pressure donut + cool mint-steam hold-vent valve!
  const link = e.link;
  if (link && link.id === 'foundryBoss') {
    const t = sat(link.age / link.duration);
    for (let i = 0; i < link.circles.length; i++) {
      const m = link.circles[i];
      pool.ring3D(m.x, m.y, 2.6, m.radius, 5.2, t > 0.78 ? '#fff2ba' : '#ff8c42', 0.88, true, '#ffdb78');
      if (m.hole > 0) {
        pool.ring3D(m.x, m.y, 3.2, m.hole, 4.4, '#8affd0', 0.9, true, '#ecfff7');
      }
    }
    // Optional Hold-Vent Valve Counter: steaming mint pressure wheel + progress column!
    for (let i = 0; i < link.buttons.length; i++) {
      const b = link.buttons[i];
      const holdTarget = link.counterHold ?? BOSS_COUNTERS.foundryBoss.hold[0];
      const holdP = sat(link.still / Math.max(0.1, holdTarget));
      pool.ring3D(b.x, b.y, 3.0, b.radius, 5.0, '#85ffd0', 0.95, true, '#ffffff');
      pool.beamBetween(b.x, b.y, 2, b.x, b.y, 44 + 62 * holdP, 12 + 8 * holdP, '#7effcb', 0.45 + 0.45 * holdP, '#ffffff');
      // Rotating brass-mint pressure wheel floating over vent
      pool.push(pool.solidDisc, b.x, b.y, 18, 24, 5, 24, '#56c9a8', spin * (2 + holdP * 8), 1);
      pool.push(pool.glowRing, b.x, b.y, 18, 32 * (1 + 0.2 * holdP), 3.4, 32 * (1 + 0.2 * holdP), '#d4fff0', 0, 0.9);
    }
  }
}

function renderCookieCatVfx(
  pool: BossVfxPool,
  g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  animT: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const cf = e.catFight;
  if (!cf || g.ended) return;
  const f = catStep(cf);
  const pawR = readSocket(sock, e, 'handR', 20, 14, 18);
  const bell = readSocket(sock, e, 'chest', 14, 0, 26);

  if (cf.move === 'swipe' || cf.move === 'box') {
    if (cf.step === 'wind') {
      pool.socketCharge(pawR.pos, 18, '#ff9868', '#fff4c8', 0.4 + 0.7 * f, spin * 5);
      pool.push(pool.glowArc, cf.x, cf.y, 4, cf.range * 2, 8, cf.range * 2, f > 0.68 ? '#fff0b8' : '#ffad6a', cf.angle, 0.42 + 0.35 * f);
    } else if (cf.step === 'act') {
      // Iconic 3-stripe golden-pink glowing claw slash ribbons!
      const sweepA = cf.angle + cf.wide * (0.72 - f * 1.55);
      for (let s = -1; s <= 1; s++) {
        const rr = cf.range * (0.9 + s * 0.11);
        const z = 20 + s * 7;
        pool.push(pool.glowArc, cf.x, cf.y, z, rr * 2, 16, rr * 2, s === 0 ? '#fff6c8' : '#ff8c9e', sweepA, (1 - f * 0.65) * 0.95);
      }
      // Confetti & ribbon pop burst when bursting out of Christmas gift box!
      if (cf.move === 'box' && f < 0.75) {
        const bits = lowSpec ? 6 : 12;
        for (let k = 0; k < bits; k++) {
          const a = (k * TAU) / bits + f * 2.2;
          const d = 18 + f * 78;
          const z = 14 + Math.sin(f * Math.PI) * (36 + (k % 3) * 14);
          pool.push(pool.solidBox, cf.x + Math.cos(a) * d, cf.y + Math.sin(a) * d, z, 8, 8, 3, k % 3 === 0 ? '#ff627d' : k % 3 === 1 ? '#ffd866' : '#7ef2c2', a + spin * 4, 1, spin * 5, k);
        }
      }
    }
  } else if (cf.move === 'pounce') {
    const c = Math.cos(cf.angle);
    const sn = Math.sin(cf.angle);
    if (cf.step === 'wind') {
      const tx = cf.x + c * cf.range;
      const ty = cf.y + sn * cf.range;
      pool.ring3D(tx, ty, 2.8, CAT_LEAP_R, 4.6, f > 0.7 ? '#fff0b0' : '#ffad64', 0.85, true, '#fff8d4');
      pool.beamBetween(cf.x, cf.y, 6, tx, ty, 6, 8, '#ffbe6e', 0.45 + 0.35 * f);
    } else if (cf.step === 'act') {
      // Caramel speed ribbons trailing airborne Chonk
      const px = cf.x + c * cf.slide;
      const py = cf.y + sn * cf.slide;
      pool.push(pool.glowArc, px, py, 24, 72, 18, 72, '#ffd485', cf.angle, 0.9);
      pool.beamBetween(cf.x, cf.y, 18, px, py, 22, 12, '#ffb662', 0.55, '#fff5cc');
    }
  } else if (cf.move === 'volley' && cf.cookies) {
    // Golden crumb trails behind every spinning chocolate-chip cookie disc!
    for (let i = 0; i < cf.cookies.length; i++) {
      const b = cf.cookies[i];
      const ang = Math.atan2(b.dy, b.dx);
      pool.push(pool.glowRing, b.x, b.y, 20, COOKIE_R * 2.5, 4, COOKIE_R * 2.5, '#ffd478', spin * 5 + i, 0.65);
      if (!lowSpec) {
        pool.beamBetween(b.x, b.y, 20, b.x - b.dx * 34, b.y - b.dy * 34, 18, 8, '#ffaa4c', 0.55, '#fff3c4');
        pool.push(pool.solidSphere, b.x - b.dx * 22, b.y - b.dy * 22, 18, 6, 5, 6, '#e29e52', ang, 1);
      }
    }
  } else if (cf.move === 'toy') {
    const bx = cf.x + Math.cos(cf.angle) * cf.slide;
    const by = cf.y + Math.sin(cf.angle) * cf.slide;
    if (cf.step === 'act') {
      // Glossy festive ribbon skid-trail behind sliding gift box
      pool.beamBetween(cf.x, cf.y, 6, bx, by, 6, CAT_GIFT_R * 0.7, '#ff7d6b', 0.5, '#ffe894');
      pool.ring3D(bx, by, 4, CAT_GIFT_R * 1.15, 3.8, '#ffd478', 0.8, false);
    }
  } else if (cf.move === 'treat') {
    if (cf.step === 'lure' || cf.step === 'approach') {
      // Warm golden biscuit aroma steam rings & bell shimmer
      pool.socketCharge(bell.pos, 14, '#ffe078', '#ffffff', 0.65, spin * 4);
      pool.ring3D(cf.x, cf.y, 2.8, CAT_BAIT_R, 4.4, '#ffe88a', 0.88, true, '#ffffff');
      const steam = lowSpec ? 2 : 3;
      for (let k = 0; k < steam; k++) {
        const rise = quiet ? 0.4 + k * 0.2 : (animT * 0.75 + k / steam) % 1;
        pool.push(pool.glowRing, cf.x, cf.y, 14 + rise * 48, 24 + rise * 28, 3, 24 + rise * 28, '#ffe69e', spin + k, (1 - rise) * 0.78);
      }
    } else if (cf.step === 'counter') {
      // Happy munching counter-window golden halo + flying crumbs!
      pool.ring3D(e.x, e.y, 2.8, e.r * 1.6, 5.0, '#96ffce', 0.92, true, '#ffffff');
    }
  }
}
