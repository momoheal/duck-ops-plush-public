import type { BossSocketMap } from '../boss-rig/types';
import type { Enemy, Game } from '../game';
import { BossVfxPool, GlyphId, TAU, readSocket } from './pool';

const sat = (x: number) => Math.max(0, Math.min(1, x));

/**
 * Tactical / Polar / Airbase Boss 3D VFX:
 *  - frostMarshal (霜羽元帅): Glacial crystal spire walls + snowflake aura + interior blizzard cyclone
 *  - ironGuard (铁壁统领): Shield-clamp sparks + crimson rail-laser corridors + rotating hex barrier + salvo muzzle wall
 *  - flameAce (烈焰王牌): Twin jet-flame thruster streams + runway flare strips + napalm fire columns
 *  - radarWarden (冰霜雷达官): Volumetric 3D sweeping laser cone + cryo rail-laser tracers + concentric EMP sonar rings
 */
export function updateTacticalBossVfx(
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
    case 'frostMarshal':
      renderFrostMarshalVfx(pool, g, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'ironGuard':
      renderIronGuardVfx(pool, g, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'flameAce':
      renderFlameAceVfx(pool, g, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'radarWarden':
      renderRadarWardenVfx(pool, g, e, sock, progress, spin, quiet, lowSpec);
      break;
    default:
      break;
  }
}

function renderFrostMarshalVfx(
  pool: BossVfxPool,
  g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const baton = readSocket(sock, e, 'weapon', 22, 16, 44);

  // Beat 1: IceBox / IceWall Wind-up — frost baton flare + rising crystalline prism blueprints
  if (e.special === 'newWind' && progress > 0) {
    pool.socketCharge(baton.pos, 20, '#6be0ff', '#f0feff', 0.45 + 0.7 * progress, spin * 3.5);
    pool.glyphDisc(GlyphId.Snowflake, e.x, e.y, 2.3, 64 + 16 * progress, spin * 0.9, '#8ee8ff', 0.65);

    for (let i = 0; i < e.lines.length; i++) {
      const line = e.lines[i];
      const dx = line.x1 - line.x0;
      const dy = line.y1 - line.y0;
      const len = Math.hypot(dx, dy);
      if (len < 8) continue;
      const ang = Math.atan2(dy, dx);
      // Cool translucent cyan glacial trench beam (saturated cyan without white blowout)
      pool.beamBetween(line.x0, line.y0, 3.2, line.x1, line.y1, 3.2, line.w * 0.42, '#42b8e8', 0.42 + 0.22 * progress);
      // Rising faceted crystal previews along wall
      const count = Math.max(3, Math.min(lowSpec ? 5 : 8, Math.round(len / 52)));
      for (let k = 0; k < count; k++) {
        const f = (k + 0.5) / count;
        const px = line.x0 + dx * f;
        const py = line.y0 + dy * f;
        const h = (20 + (k % 3) * 12) * (0.25 + 0.85 * progress);
        pool.push(pool.solidCrystal, px, py, 1, 18, h, 18, k % 2 ? '#7ad4f5' : '#ccf4ff', ang + k * 0.7, 1, 0.14 * (k % 2 ? 1 : -1), 0);
        pool.push(pool.glowSphere, px, py, h * 0.48, 12, h * 0.45, 12, '#48c8f5', 0, 0.25 + 0.22 * progress);
      }
    }
  }

  // Active 3D Crystalline Glacial Walls (g.icewalls): faceted multi-spire prism clusters + frost mist
  for (let i = 0; i < g.icewalls.length; i++) {
    const w = g.icewalls[i];
    if (w.dead) continue;
    const hpRatio = sat(w.hp / 60);
    const h = 24 + hpRatio * 34;
    const seed = w.x * 0.17 + w.y * 0.23;
    // Main tall faceted crystal spire + angled flanking shards
    pool.push(pool.solidCrystal, w.x, w.y, 1, w.r * 1.9, h, w.r * 1.9, '#8ddcf5', seed, 1, 0.06, 0);
    if (!lowSpec) {
      pool.push(pool.solidCrystal, w.x + 6, w.y - 5, 1, w.r * 1.25, h * 0.72, w.r * 1.25, '#d6f8ff', seed + 1.2, 1, 0.28, 0.2);
      pool.push(pool.solidCrystal, w.x - 6, w.y + 4, 1, w.r * 1.15, h * 0.62, w.r * 1.15, '#b0ecff', seed - 1.1, 1, -0.24, -0.18);
    }
    pool.push(pool.glowSphere, w.x, w.y, h * 0.45, w.r * 2.1, h * 0.65, w.r * 2.1, '#6ed8ff', 0, 0.28 + 0.22 * hpRatio);
  }

  // Link: 冰室封冻 — Interior swirling blizzard cyclone & snowflake mandala
  const link = e.link;
  if (link && link.id === 'frostMarshal') {
    const t = sat(link.age / link.duration);
    for (let i = 0; i < link.circles.length; i++) {
      const m = link.circles[i];
      pool.ring3D(m.x, m.y, 2.5, m.radius, 4.6, t > 0.78 ? '#ffffff' : '#8ae4ff', 0.82, true, '#e8fcff');
      pool.glyphDisc(GlyphId.Snowflake, m.x, m.y, 2.8, m.radius * 0.94, spin * 1.3, '#a4eeff', 0.65 + 0.3 * t);
      // Rising blizzard cyclone inside the ice cage
      pool.push(
        pool.glowVortex,
        m.x,
        m.y,
        3,
        m.radius * 1.55,
        62 + 48 * t,
        m.radius * 1.55,
        '#7fe2ff',
        -spin * 3.1,
        0.34 + 0.34 * t,
      );
      if (!quiet && !lowSpec) {
        for (let k = 0; k < 6; k++) {
          const a = (k * TAU) / 6 + spin * 2.8;
          const rr = m.radius * (0.4 + 0.45 * ((k * 0.31 + t) % 1));
          pool.push(pool.solidCrystal, m.x + Math.cos(a) * rr, m.y + Math.sin(a) * rr, 14 + (k % 3) * 16, 6, 14, 6, '#e6fcff', a, 1, 0.4, spin * 3);
        }
      }
    }
  }
}

function renderIronGuardVfx(
  pool: BossVfxPool,
  _g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const gun = readSocket(sock, e, 'weapon', 28, 16, 36);
  const shield = readSocket(sock, e, 'offhand', 20, -24, 32);

  // Shield Energy Glint ONLY during active combat skill / link / Phase-2 rage (clean silhouette in idle!)
  if (e.armor > 0 && (e.special === 'newWind' || !!e.link || e.phase > 0)) {
    const ratio = sat(e.armor / Math.max(1, e.armorMax));
    const pulse = quiet ? 0.55 : 0.45 + 0.25 * Math.sin(spin * 5);
    pool.push(
      pool.glowArc,
      shield.pos.x,
      shield.pos.y,
      shield.pos.z,
      36,
      20,
      36,
      e.phase > 0 ? '#ff6452' : '#70b8d8',
      e.aim,
      0.34 * ratio * pulse,
      Math.PI * 0.5,
      0,
    );
  }

  // Beat 1: Iron Barrage Wind-up — Shield lock sparks + 3/5 crimson laser-sight rail corridors
  if (e.special === 'newWind' && progress > 0) {
    const hot = progress > 0.78;
    const col = hot ? '#fff0b8' : '#ff5247';
    pool.socketCharge(gun.pos, 22, '#ff483b', '#fff4c4', 0.5 + 0.8 * progress, spin * 5);
    // Grounded shield-clamp sparks
    pool.ring3D(shield.pos.x, shield.pos.y, 2.4, 26 + 10 * progress, 3.8, '#ff905c', 0.65 * progress, false);

    for (let i = 0; i < e.lines.length; i++) {
      const line = e.lines[i];
      const dx = line.x1 - line.x0;
      const dy = line.y1 - line.y0;
      const len = Math.hypot(dx, dy);
      if (len < 10) continue;
      // High-contrast 3D laser rail corridor + bright targeting laser wire
      pool.beamBetween(line.x0, line.y0, 4, line.x1, line.y1, 4, 5.5 + 4 * progress, col, 0.78 + 0.25 * progress, '#fff4c4');
      pool.beamBetween(line.x0, line.y0, 18, line.x1, line.y1, 18, 2.2, '#ff7866', 0.55 * progress);
      // Sliding targeting pulse bead running down each artillery rail
      const travel = quiet ? progress : (spin * 2.6 + i * 0.17) % 1;
      const px = line.x0 + dx * travel;
      const py = line.y0 + dy * travel;
      pool.push(pool.glowSphere, px, py, 12, 14, 10, 14, '#fff2bc', 0, 0.9);
      if (!lowSpec) {
        pool.ring3D(line.x1, line.y1, 2.5, 16, 3.2, col, 0.75 * progress, false);
      }
    }
  }

  // Link: 铁幕换防 — Rotating 3D hex-barrier shield plates around boss + flank counter pylons
  const link = e.link;
  if (link && link.id === 'ironGuard') {
    const t = sat(link.age / link.duration);
    // Rotating armor recharge plates orbiting Iron Guard
    const plates = lowSpec ? 3 : 5;
    for (let k = 0; k < plates; k++) {
      const a = (k * TAU) / plates + spin * 1.9;
      const rr = e.r * 1.65;
      pool.push(pool.solidBox, e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr, 26, 6, 28, 20, '#5a6875', a, 1);
      pool.push(pool.glowSphere, e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr, 26, 12, 30, 22, '#94f7c9', a, 0.45 + 0.35 * t);
    }
    for (let i = 0; i < link.buttons.length; i++) {
      const b = link.buttons[i];
      pool.ring3D(b.x, b.y, 2.8, b.radius, 4.8, '#8effc8', 0.92, true, '#ecfff6');
      pool.glyphDisc(GlyphId.RadarHex, b.x, b.y, 3.0, b.radius * 0.92, -spin * 1.4, '#8effc8', 0.68);
      pool.beamBetween(b.x, b.y, 2, b.x, b.y, 68, 10, '#8effc8', 0.42 + 0.3 * t, '#ffffff');
      pool.beamBetween(b.x, b.y, 24, e.x, e.y, 30, 4.5, '#8effc8', 0.55);
    }
  }
}

function renderFlameAceVfx(
  pool: BossVfxPool,
  g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const pack = readSocket(sock, e, 'backProp', -22, 0, 34);
  const ca = Math.cos(e.aim);
  const sa = Math.sin(e.aim);
  const nx = -sa;
  const ny = ca;

  // Twin Jetpack Thruster Flame Cones: compact downward pilot glow on move/P2, roaring only on boost/strafe (clean in idle!)
  const moving = Math.hypot(e.vx, e.vy) > 28;
  const boosting = e.special === 'newWind' || moving || e.phase > 0;
  if (boosting) {
    const boost = e.special === 'newWind' ? 1.25 + 0.55 * progress : e.phase > 0 ? 0.95 : 0.72;
    const flicker = quiet ? 1 : 0.86 + 0.2 * Math.sin(spin * 28);
    for (const side of [-1, 1]) {
      const jx = pack.pos.x + nx * side * 12;
      const jy = pack.pos.y + ny * side * 12;
      const jz = Math.max(10, pack.pos.z - 10);
      const len = 20 * boost * flicker;
      // Point cleanly downward (and slightly aft only when moving/strafing) so nozzles never sprout sideways pills
      const aft = moving || e.special === 'newWind' ? 0.28 : 0.08;
      const tx = jx - ca * len * aft;
      const ty = jy - sa * len * aft;
      const tz = Math.max(2, jz - len * 0.95);
      pool.beamBetween(jx, jy, jz, tx, ty, tz, 8.5 * boost, '#ff5c24', 0.65, '#ffcf66');
    }
  }

  // Beat 1: Strafe Wind-up — Illuminated 3D Air-Corridor Runways + Target Reticles
  if (e.special === 'newWind' && progress > 0) {
    const hot = progress > 0.78;
    const col = hot ? '#fff2b0' : '#ff6238';
    // Skyward signal flare beacon above Flame Ace
    const flareZ = 48 + progress * 140;
    pool.beamBetween(e.x, e.y, 44, e.x, e.y, flareZ, 6, '#ff6838', 0.65 * (1 - progress * 0.4), '#fff4c2');
    pool.push(pool.glowSphere, e.x, e.y, flareZ, 18, 18, 18, '#ffdc70', 0, 0.95);

    for (let i = 0; i < e.lines.length; i++) {
      const line = e.lines[i];
      const dx = line.x1 - line.x0;
      const dy = line.y1 - line.y0;
      const len = Math.hypot(dx, dy);
      if (len < 12) continue;
      const lnX = -dy / len;
      const lnY = dx / len;
      // Twin illuminated runway edge rails
      for (const side of [-1, 1]) {
        const ox = lnX * side * line.w * 0.5;
        const oy = lnY * side * line.w * 0.5;
        pool.beamBetween(line.x0 + ox, line.y0 + oy, 3, line.x1 + ox, line.y1 + oy, 3, 5, col, 0.72, '#ffe694');
      }
      // Sweeping target reticle gliding along the airstrike runway
      const sweep = quiet ? progress : (spin * 1.9 + i * 0.35) % 1;
      const rx = line.x0 + dx * sweep;
      const ry = line.y0 + dy * sweep;
      pool.ring3D(rx, ry, 3.2, line.w * 0.62, 4.4, '#ff9848', 0.92, true, '#fff5c4');
      pool.glyphDisc(GlyphId.RadarHex, rx, ry, 3.4, line.w * 0.58, spin * 2.5, '#ffbb54', 0.75);
    }
  }

  // Active Hostile Fighter Airstrike Contrails & Fiery Columns
  for (let i = 0; i < g.vehicles.length; i++) {
    const v = g.vehicles[i];
    if (!v.airstrike || v.wreck) continue;
    const c = Math.cos(v.heading);
    const s = Math.sin(v.heading);
    const wx = -s * 34;
    const wy = c * 34;
    // Wingtip contrails + glowing afterburner plume
    pool.beamBetween(v.x - c * 42, v.y - s * 42, v.altitude, v.x - c * 145, v.y - s * 145, v.altitude, 14, '#ff6428', 0.85, '#fff0a4');
    if (!lowSpec) {
      for (const side of [-1, 1]) {
        pool.beamBetween(
          v.x + wx * side - c * 18,
          v.y + wy * side - s * 18,
          v.altitude,
          v.x + wx * side - c * 130,
          v.y + wy * side - s * 130,
          v.altitude,
          4.5,
          '#ffe8c8',
          0.45,
        );
      }
    }
  }

  // Link: 双翼余焰 — Roaring Twin Flanking Fire Trenches
  const link = e.link;
  if (link && link.id === 'flameAce') {
    const t = sat(link.age / link.duration);
    for (let i = 0; i < link.seams.length; i++) {
      const s = link.seams[i];
      const dx = s.b.x - s.a.x;
      const dy = s.b.y - s.a.y;
      pool.beamBetween(s.a.x, s.a.y, 4, s.b.x, s.b.y, 4, s.width * 0.52, '#ff642c', 0.6 + 0.35 * t, '#ffe688');
      const tongues = lowSpec ? 3 : 6;
      for (let k = 0; k < tongues; k++) {
        const f = (k + 0.5) / tongues;
        const px = s.a.x + dx * f;
        const py = s.a.y + dy * f;
        const h = 22 + 26 * t + (quiet ? 0 : Math.sin(spin * 14 + k * 2 + i) * 9);
        pool.push(pool.glowVortex, px, py, 2, s.width * 0.55, h, s.width * 0.55, '#ff7a30', spin * 3 + k, 0.5 + 0.35 * t);
      }
    }
  }
}

function renderRadarWardenVfx(
  pool: BossVfxPool,
  g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const dish = readSocket(sock, e, 'backProp', -20, 0, 56);
  const gun = readSocket(sock, e, 'weapon', 22, 16, 40);

  // Beat 1: Scan Wind-up — Volumetric 3D Translucent Cyan Radar Sweep Cone + Laser Edge
  if (e.special === 'newWind' && e.castSkill === 'scan' && progress > 0) {
    const beamA = e.scanA + progress * 2.4;
    const range = e.scanR;
    pool.socketCharge(dish.pos, 22, '#3ad8ff', '#e8ffff', 0.6 + 0.6 * progress, spin * 6);
    pool.socketCharge(gun.pos, 14, '#5ae4ff', '#ffffff', progress * 0.9, -spin * 4);
    pool.glyphDisc(GlyphId.RadarHex, e.x, e.y, 2.5, 92, beamA, '#4ce2ff', 0.65);

    // Leading volumetric radar laser plane (ground + elevated plane + fan ribbons)
    const tx = e.x + Math.cos(beamA) * range;
    const ty = e.y + Math.sin(beamA) * range;
    pool.beamBetween(dish.pos.x, dish.pos.y, dish.pos.z, tx, ty, 12, 7.5, '#42e0ff', 0.92, '#ffffff');
    pool.beamBetween(e.x, e.y, 4, tx, ty, 4, 14, '#38c8ff', 0.55, '#d4ffff');

    // Trailing swept fan rays & concentric elevated radar arcs
    const rays = lowSpec ? 3 : 6;
    for (let k = 1; k <= rays; k++) {
      const a = beamA - k * 0.085;
      const fade = (1 - k / (rays + 1)) * 0.52;
      const rx = e.x + Math.cos(a) * range;
      const ry = e.y + Math.sin(a) * range;
      pool.beamBetween(e.x, e.y, 4, rx, ry, 4, 8, '#3ccfff', fade);
    }
    const arcs = lowSpec ? 2 : 4;
    for (let k = 1; k <= arcs; k++) {
      const rr = (range * k) / arcs;
      pool.push(pool.glowArc, e.x, e.y, 6 + k * 2, rr * 2, 10, rr * 2, '#5ae4ff', beamA - 0.35, 0.36);
    }
  }

  // Link: 静默回声 — Concentric 3D Pulsing EMP / Sonar Rings around player
  const link = e.link;
  if (link && link.id === 'radarWarden') {
    const t = sat(link.age / link.duration);
    const calm = sat(link.still / 0.5);
    for (let i = 0; i < link.circles.length; i++) {
      const m = link.circles[i];
      const col = calm > 0.1 ? '#82ffd8' : t > 0.78 ? '#fff4c4' : '#58e2ff';
      pool.ring3D(m.x, m.y, 2.6, m.radius, 4.8, col, 0.85, true, '#e4ffff');
      // Expanding sonar pulse wave inside EMP zone
      const wave = quiet ? 0.5 : (spin * 1.35) % 1;
      pool.ring3D(m.x, m.y, 4 + wave * 10, Math.max(12, m.radius * wave), 3.2, col, (1 - wave) * 0.72, false);
      // Standing-still progress ring directly around player
      if (!g.player.dead) {
        pool.ring3D(g.player.x, g.player.y, 4, g.player.r + 18, 4.0, calm > 0 ? '#85ffd2' : '#6be6ff', 0.5 + 0.5 * calm, false);
      }
    }
  }
}
