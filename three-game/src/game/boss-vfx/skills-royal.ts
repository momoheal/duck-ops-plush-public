import type { BossSocketMap } from '../boss-rig/types';
import type { Enemy, Game } from '../game';
import { pharaohEclipseAt } from '../pharaoh-eclipse-face';
import { BossVfxPool, GlyphId, TAU, readSocket } from './pool';

const sat = (x: number) => Math.max(0, Math.min(1, x));

/**
 * Royal & Mythic Boss 3D VFX:
 *  - pharaohFalcon (法老金雕): Solar pillar + swirling sandstorm vortex + Ankh hieroglyph disc + Eclipse corona
 *  - duckKing (鸭王): Royal scepter nova + gilded spectral chains + floating crown seal + coin shower
 *  - teddyBear (毛绒熊王): Torn-fabric cotton-stuffing rifts + giant descending plush paw stamps + button counters
 *  - broodQueen (孵巢鸭后): Woven honeycomb egg pods + hatch burst + 3D glowing braided mint-yarn tethers
 */
export function updateRoyalBossVfx(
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
    case 'pharaohFalcon':
      renderPharaohFalconVfx(pool, g, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'duckKing':
      renderDuckKingVfx(pool, g, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'teddyBear':
      renderTeddyBearVfx(pool, g, e, sock, progress, spin, quiet, lowSpec);
      break;
    case 'broodQueen':
      renderBroodQueenVfx(pool, g, e, sock, progress, spin, quiet, lowSpec);
      break;
    default:
      break;
  }
}

function renderPharaohFalconVfx(
  pool: BossVfxPool,
  g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const staff = readSocket(sock, e, 'weapon', 22, 16, 46);
  const crown = readSocket(sock, e, 'crown', 4, 0, 74);
  const wingL = readSocket(sock, e, 'wingTipL', -8, -42, 48);
  const wingR = readSocket(sock, e, 'wingTipR', -8, 42, 48);

  // Beat 1: Wind-up — golden sun-disc charge on staff + wingtips + sky-converging Ankh mandalas
  if (e.special === 'newWind' && progress > 0) {
    const hot = progress > 0.78;
    const col = hot ? '#fff4b8' : '#ffb838';
    pool.socketCharge(staff.pos, 24, '#ff9f1a', '#fff8d4', 0.45 + 0.75 * progress, spin * 3.5);
    pool.socketCharge(crown.pos, 16, '#ffd866', '#ffffff', 0.35 + 0.55 * progress, -spin * 2.4);
    if (!lowSpec) {
      pool.socketCharge(wingL.pos, 12, '#ffaa28', '#fff0b0', progress * 0.65, spin * 2.5);
      pool.socketCharge(wingR.pos, 12, '#ffaa28', '#fff0b0', progress * 0.65, -spin * 2.5);
    }

    for (let i = 0; i < e.marks.length; i++) {
      const m = e.marks[i];
      const r = m.radius ?? 76;
      // High-contrast 3-layer ground sun-disc mandala
      pool.ring3D(m.x, m.y, 2.2, r, 4.2, col, 0.72 + 0.35 * progress, true, '#fff5cc');
      pool.glyphDisc(GlyphId.SunAnkh, m.x, m.y, 2.5, r * 0.96, spin * 0.8 + i * 1.1, col, 0.55 + 0.45 * progress);
      // Converging inner focus ring
      const focusR = Math.max(8, r * (1 - progress * 0.78));
      pool.ring3D(m.x, m.y, 3.4, focusR, 3.0, '#fff4bf', 0.5 + 0.5 * progress, false);
      // Sky-to-target rich golden solar alignment beam tightening as release approaches
      const beamW = Math.max(5, 18 * (1 - progress * 0.58));
      pool.beamBetween(m.x, m.y, 2, m.x, m.y, 200, beamW, '#f59c1a', 0.32 + 0.38 * progress, '#ffdc75');
      // Subtle golden sand-mote helix rising around target
      const motes = lowSpec ? 3 : 6;
      for (let k = 0; k < motes; k++) {
        const a = (k * TAU) / motes + spin * 2.4 + i;
        const rise = quiet ? 0.5 : (spin * 1.3 + k / motes) % 1;
        const mr = r * (0.9 - rise * 0.35);
        pool.push(
          pool.glowSphere,
          m.x + Math.cos(a) * mr,
          m.y + Math.sin(a) * mr,
          6 + rise * 68,
          6,
          6,
          6,
          k % 2 ? '#ffe68a' : '#ffaa2e',
          a,
          (1 - rise) * (0.45 + 0.45 * progress),
        );
      }
    }
  }

  // Beat 3: Active 3D Solar Pillar + Swirling Sandstorm Vortex on every live sunlight FireZone
  for (let i = 0; i < g.fires.length; i++) {
    const f = g.fires[i];
    if (!f.sunlight) continue;
    const fade = sat(Math.min((f.t + 0.08) / 0.18, (f.dur - f.t) / 0.45));
    if (fade <= 0.02) continue;
    const pulse = quiet ? 0.5 : 0.5 + 0.5 * Math.sin(spin * 10 + i * 1.7);
    // Ground blazing hieroglyph disc & thick glowing border
    pool.ring3D(f.x, f.y, 2.5, f.r, 5.2, '#ffae2b', 0.9 * fade, true, '#fff5c8');
    pool.glyphDisc(GlyphId.SunAnkh, f.x, f.y, 2.8, f.r * 0.94, -spin * 1.2 + i, '#ffc84d', 0.72 * fade);
    // Sky-to-ground blazing solar beam pillar
    const beamD = f.r * (0.46 + 0.08 * pulse);
    pool.beamBetween(f.x, f.y, 2, f.x, f.y, 240, beamD, '#ff9d22', 0.52 * fade, '#fff9d6');
    // Swirling 3D sandstorm vortex funnel around solar beam
    pool.push(
      pool.glowVortex,
      f.x,
      f.y,
      3,
      f.r * 1.65,
      95 + 16 * pulse,
      f.r * 1.65,
      '#e8a84a',
      spin * 2.8 + i,
      0.42 * fade,
    );
    // Orbiting golden hieroglyph obelisk shards
    const shards = lowSpec ? 3 : 6;
    for (let k = 0; k < shards; k++) {
      const a = (k * TAU) / shards + spin * 2.1 + i;
      const dist = f.r * (0.68 + 0.12 * Math.sin(spin * 3 + k));
      const z = 14 + ((k * 17 + spin * 42) % 64);
      pool.push(
        pool.solidCrystal,
        f.x + Math.cos(a) * dist,
        f.y + Math.sin(a) * dist,
        z,
        8,
        18,
        8,
        k % 2 ? '#e5b85c' : '#43a098',
        a,
        1,
        0.25,
        spin * 2,
      );
    }
  }

  // Beat 4 / Link: 日蚀反转 — Obsidian-gold outer eclipse corona + cool turquoise safe eyelet
  const link = e.link;
  if (link && link.id === 'pharaohFalcon') {
    const t = sat(link.age / link.duration);
    const cooled = link.age >= pharaohEclipseAt(e.skillPhase);
    for (let i = 0; i < link.circles.length; i++) {
      const m = link.circles[i];
      // Outer eclipse rim in warm gold-amber + dark backing
      pool.ring3D(m.x, m.y, 2.6, m.radius, 5.0, t > 0.78 ? '#fff4be' : '#ffd566', 0.78, true, '#ff9c3b');
      // Orbiting crescent corona flames along outer hazard donut
      const count = lowSpec ? 5 : 10;
      for (let k = 0; k < count; k++) {
        const a = (k * TAU) / count + spin * 1.4;
        const rr = m.hole + (m.radius - m.hole) * 0.55;
        pool.push(
          pool.glowSphere,
          m.x + Math.cos(a) * rr,
          m.y + Math.sin(a) * rr,
          8 + 10 * t,
          14,
          20 * (0.6 + 0.6 * t),
          14,
          k % 2 ? '#ffae38' : '#7c3f8a',
          a,
          0.52 + 0.35 * t,
        );
      }
      // Inner safe eyelet turns bright mint-turquoise once original sunspot cools
      if (m.hole > 0) {
        pool.ring3D(
          m.x,
          m.y,
          3.4,
          m.hole,
          4.2,
          cooled ? '#72ffd8' : '#ff8c44',
          cooled ? 0.92 : 0.65,
          true,
          cooled ? '#dcfff5' : undefined,
        );
      }
    }
  }
}

function renderDuckKingVfx(
  pool: BossVfxPool,
  g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const scepter = readSocket(sock, e, 'weapon', 24, 18, 48);
  const crown = readSocket(sock, e, 'crown', 2, 0, 82);

  // Wind-up: Royal Bind violet-gold scepter charge + rotating crown mandala + rising chain posts
  if (e.special === 'newWind' && progress > 0) {
    const hot = progress > 0.78;
    const col = hot ? '#fff0c4' : '#d68fff';
    pool.socketCharge(scepter.pos, 22, '#b85eff', '#ffe88a', 0.5 + 0.7 * progress, spin * 4);
    pool.socketCharge(crown.pos, 15, '#ffd452', '#fff9d6', 0.3 + 0.6 * progress, -spin * 2);

    for (let i = 0; i < e.marks.length; i++) {
      const m = e.marks[i];
      const r = m.radius ?? 78;
      pool.ring3D(m.x, m.y, 2.4, r, 4.8, col, 0.8 + 0.3 * progress, true, '#ffe394');
      pool.glyphDisc(GlyphId.RoyalCrown, m.x, m.y, 2.7, r * 0.95, spin * 0.9, col, 0.6 + 0.4 * progress);
      // 4 rising royal chain pylons converging inward (saturated violet-gold)
      const posts = lowSpec ? 3 : 4;
      for (let k = 0; k < posts; k++) {
        const a = (k * TAU) / posts + spin * 1.2;
        const px = m.x + Math.cos(a) * r * (1.02 - 0.14 * progress);
        const py = m.y + Math.sin(a) * r * (1.02 - 0.14 * progress);
        const h = 14 + 30 * progress;
        pool.beamBetween(px, py, 2, px, py, h, 5.5, '#a84ef0', 0.65, '#f0c450');
        pool.push(pool.solidDisc, px, py, h + 3, 12, 4, 12, '#e8b642', a, 1);
      }
      // Tether arc from scepter to seal center as cast completes
      if (progress > 0.45) {
        pool.beamBetween(
          scepter.pos.x,
          scepter.pos.y,
          scepter.pos.z,
          m.x,
          m.y,
          6,
          6 * progress,
          '#c97aff',
          (progress - 0.45) * 1.4,
          '#fff3c0',
        );
      }
    }
  }

  // Active Root Effect on player: orbiting 3D violet-gold spectral chains!
  if (g.player.rootT > 0 && !g.player.dead) {
    const p = g.player;
    pool.ring3D(p.x, p.y, 3, p.r + 16, 4.4, '#d991ff', 0.95, true, '#ffe794');
    const links = lowSpec ? 4 : 6;
    for (let k = 0; k < links; k++) {
      const a = (k * TAU) / links + spin * 3.4;
      const rr = p.r + 14;
      pool.push(
        pool.glowRing,
        p.x + Math.cos(a) * rr,
        p.y + Math.sin(a) * rr,
        14 + Math.sin(a * 2 + spin * 5) * 6,
        16,
        3.5,
        16,
        k % 2 ? '#e4a6ff' : '#ffd86b',
        a,
        0.92,
        Math.PI * 0.42,
        a,
      );
    }
  }

  // Link: 金印征召 — Floating 3D golden rotating crown seal + golden pillar over contest button
  const link = e.link;
  if (link && link.id === 'duckKing') {
    const t = sat(link.age / link.duration);
    for (let i = 0; i < link.buttons.length; i++) {
      const b = link.buttons[i];
      const ink = link.locked ? '#d98fff' : '#85ffca';
      const bob = quiet ? 0 : Math.sin(spin * 5) * 6;
      pool.ring3D(b.x, b.y, 2.8, b.radius, 5.2, ink, 0.9, true, '#fff5cc');
      pool.glyphDisc(GlyphId.RoyalCrown, b.x, b.y, 3.0, b.radius * 0.92, -spin * 1.1, '#ffe085', 0.72);
      pool.beamBetween(b.x, b.y, 2, b.x, b.y, 92 + 45 * t, 14, ink, 0.36 + 0.3 * t, '#fff6cc');
      // Hovering 3D crown seal disc
      pool.push(pool.solidDisc, b.x, b.y, 44 + bob, 34, 6, 34, '#e6b244', spin * 2.1, 1, 0.25, 0);
      pool.push(pool.glowRing, b.x, b.y, 44 + bob, 44, 3.5, 44, ink, spin * 2.1, 0.92);
    }
  }
}

function renderTeddyBearVfx(
  pool: BossVfxPool,
  g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const handL = readSocket(sock, e, 'handL', 18, -24, 34);
  const handR = readSocket(sock, e, 'handR', 18, 24, 34);
  const head = readSocket(sock, e, 'head', 14, 0, 56);

  // Phase 2 Red-Eye Rage Glow & Eye Trails
  if (e.phase > 0) {
    const pulse = quiet ? 0.8 : 0.7 + 0.3 * Math.sin(spin * 12);
    const ca = Math.cos(e.aim);
    const sa = Math.sin(e.aim);
    for (const side of [-1, 1]) {
      const ex = head.pos.x + ca * 14 - sa * side * 9;
      const ey = head.pos.y + sa * 14 + ca * side * 9;
      pool.push(pool.glowSphere, ex, ey, head.pos.z + 4, 11, 10, 11, '#ff3048', 0, 0.95 * pulse);
    }
  }

  // Beat 1: Fissure Wind-up — raised giant paws charge magenta + 3D torn-seam rift corridors
  if (e.special === 'newWind' && e.castSkill === 'fissure' && progress > 0) {
    const col = progress > 0.78 ? '#ffe8b8' : '#f24b78';
    pool.socketCharge(handL.pos, 18, '#ef4770', '#ffe3b8', 0.4 + 0.7 * progress, spin * 3);
    pool.socketCharge(handR.pos, 18, '#ef4770', '#ffe3b8', 0.4 + 0.7 * progress, -spin * 3);

    for (let i = 0; i < e.lines.length; i++) {
      const line = e.lines[i];
      const dx = line.x1 - line.x0;
      const dy = line.y1 - line.y0;
      const len = Math.hypot(dx, dy);
      if (len < 6) continue;
      const ang = Math.atan2(dy, dx);
      const nx = -dy / len;
      const ny = dx / len;
      // Glowing seam rails on left and right of rift
      for (const side of [-1, 1]) {
        const ox = nx * side * line.w * 0.48;
        const oy = ny * side * line.w * 0.48;
        pool.beamBetween(line.x0 + ox, line.y0 + oy, 3, line.x1 + ox, line.y1 + oy, 3, 4.5, col, 0.75);
      }
      // Snapping white stitch zig-zags rising out of the ground along progress
      const steps = lowSpec ? 5 : 9;
      for (let k = 0; k < steps; k++) {
        const f = ((k + 0.5) / steps) * Math.max(0.2, progress);
        const zig = (k % 2 ? 1 : -1) * line.w * 0.22;
        const px = line.x0 + dx * f + nx * zig;
        const py = line.y0 + dy * f + ny * zig;
        pool.push(pool.solidSphere, px, py, 5 + 6 * progress, 9, 7, 9, '#fff0f4', ang, 1);
        pool.push(pool.glowSphere, px, py, 6, 13, 8, 13, col, ang, 0.65);
      }
    }
  }

  // Active Fissure Ground Rifts (g.bossFissures): 3D bursting cotton stuffing & torn dark fabric seam
  for (let i = 0; i < g.bossFissures.length; i++) {
    const fis = g.bossFissures[i];
    const fade = sat(fis.life / 0.55);
    const { x0, y0, x1, y1, w } = fis.line;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 4) continue;
    const ang = Math.atan2(dy, dx);
    const nx = -dy / len;
    const ny = dx / len;
    pool.beamBetween(x0, y0, 3.2, x1, y1, 3.2, w * 0.34, '#ef4770', 0.75 * fade, '#ffe9f0');
    const puffs = lowSpec ? 4 : 8;
    for (let k = 0; k < puffs; k++) {
      const f = (k + 0.5) / puffs;
      const zig = (k % 2 ? 1 : -1) * w * 0.24;
      const px = x0 + dx * f + nx * zig;
      const py = y0 + dy * f + ny * zig;
      const lift = (1 - fade) * 18 + 8;
      const sz = (14 + (k % 3) * 5) * (0.65 + 0.35 * fade);
      pool.push(pool.solidSphere, px, py, lift, sz, sz * 0.85, sz, k % 2 ? '#fff4f7' : '#f7c5d5', ang + k, 1);
    }
  }

  // Active Teddy Pounce: target landing shock-ring + airborne stuffing speed trail
  if (e.teddyPounce && !g.ended) {
    const tp = e.teddyPounce;
    const u = sat(tp.t / Math.max(0.01, tp.duration));
    if (tp.stage === 'wind' || tp.stage === 'air') {
      const hot = tp.stage === 'air' || u > 0.7;
      pool.ring3D(tp.x, tp.y, 2.6, tp.r, 5.0, hot ? '#ff6f94' : '#eb587c', 0.88, true, '#fff2d2');
      pool.glyphDisc(GlyphId.RoyalCrown, tp.x, tp.y, 2.8, tp.r * 0.88, spin * 1.4, '#ff85a6', 0.62);
      if (tp.stage === 'air') {
        // Arcing cotton-stuffing trail behind airborne bear
        for (let k = 0; k < 4; k++) {
          const back = Math.max(0, u - k * 0.08);
          const bx = tp.sx + (tp.x - tp.sx) * back;
          const by = tp.sy + (tp.y - tp.sy) * back;
          const bz = 14 + Math.sin(back * Math.PI) * 86;
          const s = (18 - k * 3) * (1 - k * 0.15);
          pool.push(pool.solidSphere, bx, by, bz, s, s, s, k % 2 ? '#fff0f3' : '#f4b5c8', spin + k, 1);
          pool.push(pool.glowSphere, bx, by, bz, s * 1.3, s * 1.3, s * 1.3, '#ff7a9c', 0, 0.45);
        }
      }
    }
  }

  // Active Teddy Parade: 3D giant descending plush bear-paw stamps over each pad!
  if (e.teddyParade && !g.ended) {
    const { pads, t, next } = e.teddyParade;
    for (let i = next; i < pads.length; i++) {
      const pad = pads[i];
      const fireAt = 1.32 + i * 0.69;
      const rem = fireAt - t;
      const prog = sat(1 - rem / 0.69);
      const urgent = i === next && rem < 0.42;
      const col = urgent ? '#ff7a64' : '#ffdb8a';
      pool.ring3D(pad.x, pad.y, 2.4, 64, 4.4, col, urgent ? 0.95 : 0.65, true, urgent ? '#fff7d6' : undefined);
      // Giant translucent 3D bear-paw looming from overhead right before slam!
      if (i === next && rem > 0 && rem < 0.68) {
        const dropZ = 18 + Math.pow(1 - prog, 2) * 105;
        const pawScale = 0.78 + 0.34 * prog;
        pool.push(pool.solidSphere, pad.x, pad.y + 6, dropZ, 44 * pawScale, 14, 34 * pawScale, '#8d485b', 0, 1);
        pool.push(pool.solidSphere, pad.x, pad.y + 8, dropZ - 4, 30 * pawScale, 10, 22 * pawScale, '#f5b0c2', 0, 1);
        for (let toe = -1; toe <= 1; toe++) {
          pool.push(
            pool.solidSphere,
            pad.x + toe * 17 * pawScale,
            pad.y - 16 * pawScale + Math.abs(toe) * 5,
            dropZ - 1,
            15 * pawScale,
            11,
            16 * pawScale,
            '#f5b0c2',
            0,
            1,
          );
        }
        pool.beamBetween(pad.x, pad.y, 3, pad.x, pad.y, dropZ, 18 * prog, '#ff7092', 0.35 * prog);
      }
    }
  }

  // Link: 脱线玩偶 — Glowing 3D stitch-button counter tokens + yarn threads back to bear
  const link = e.link;
  if (link && link.id === 'teddyBear') {
    const bob = quiet ? 0 : Math.sin(spin * 6) * 5;
    for (let i = 0; i < link.buttons.length; i++) {
      const b = link.buttons[i];
      pool.ring3D(b.x, b.y, 2.6, b.radius, 4.5, '#96ffce', 0.92, true, '#eafff5');
      pool.beamBetween(e.x, e.y, 26, b.x, b.y, 20 + bob, 4.5, '#ffe8b8', 0.6);
      // Giant hovering 3D plush button token
      pool.push(pool.solidDisc, b.x, b.y, 22 + bob, 26, 6, 26, '#e8789e', spin * 2 + i, 1, 0.3, 0);
      pool.push(pool.glowRing, b.x, b.y, 22 + bob, 34, 3, 34, '#96ffce', -spin * 1.5, 0.85);
    }
  }
}

function renderBroodQueenVfx(
  pool: BossVfxPool,
  _g: Game,
  e: Enemy,
  sock: BossSocketMap | undefined,
  progress: number,
  spin: number,
  quiet: boolean,
  lowSpec: boolean,
): void {
  const chest = readSocket(sock, e, 'chest', 10, 0, 36);
  const back = readSocket(sock, e, 'backProp', -20, 0, 46);

  // Beat 1: Summon Wind-up — Honeycomb aura + wobbling 3D woven egg pods around queen
  if (e.special === 'summonWind' && progress > 0) {
    const count = e.def.encounter?.summon?.counts[e.skillPhase] ?? 4;
    pool.socketCharge(back.pos, 22, '#9ee65c', '#fff6b8', 0.5 + 0.65 * progress, spin * 3);
    pool.glyphDisc(GlyphId.Honeycomb, e.x, e.y, 2.4, 138, spin * 0.55, '#b6f072', 0.45 + 0.45 * progress);
    pool.ring3D(e.x, e.y, 2.2, 136, 4.4, '#a7e862', 0.72 + 0.25 * progress, true, '#f6ffbe');
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count + progress * 0.28;
      const ex = e.x + Math.cos(a) * 119;
      const ey = e.y + Math.sin(a) * 119;
      const wobble = quiet ? 0 : Math.sin(spin * 18 + i * 2) * (0.12 + 0.22 * progress);
      const scale = 0.72 + 0.38 * progress;
      // 3D speckled plush egg pod with glowing honey-green crack aura
      pool.push(pool.solidSphere, ex, ey, 14 * scale, 22 * scale, 30 * scale, 22 * scale, '#f5ecc8', a, 1, wobble, 0);
      pool.push(pool.glowSphere, ex, ey, 14 * scale, 28 * scale, 34 * scale, 28 * scale, '#b5f56e', a, 0.35 + 0.45 * progress);
      pool.ring3D(ex, ey, 2.3, 24 * scale, 3.0, '#c8ff82', 0.65 + 0.3 * progress, false);
      if (!lowSpec) {
        pool.beamBetween(back.pos.x, back.pos.y, back.pos.z, ex, ey, 18 * scale, 4, '#b8f576', 0.45 * progress);
      }
    }
  }

  // Link: 绒线哺育 — 3D Glowing Braided Mint-Yarn Tethers physically linking Queen to each minion!
  const link = e.link;
  if (link && link.id === 'broodQueen' && link.units) {
    const t = sat(link.age / link.duration);
    for (let i = 0; i < link.units.length; i++) {
      const u = link.units[i];
      if (u.dead || !u.vis || !e.vis) continue;
      const dx = u.x - chest.pos.x;
      const dy = u.y - chest.pos.y;
      const len = Math.hypot(dx, dy);
      if (len < 10) continue;
      // Arching braided 3D yarn cord (3 segments with slight gentle sway)
      const midX = (chest.pos.x + u.x) * 0.5;
      const midY = (chest.pos.y + u.y) * 0.5;
      const sway = quiet ? 0 : Math.sin(spin * 6 + u.id) * 7;
      const nx = -dy / len;
      const ny = dx / len;
      const mx = midX + nx * sway;
      const my = midY + ny * sway;
      const mz = 28 + 10 * Math.sin(t * Math.PI);
      const col = t > 0.78 ? '#ffe88c' : '#6af5b8';
      pool.beamBetween(chest.pos.x, chest.pos.y, chest.pos.z, mx, my, mz, 7.5, col, 0.88, '#e8fff4');
      pool.beamBetween(mx, my, mz, u.x, u.y, 18, 7.5, col, 0.88, '#e8fff4');
      // Golden yarn-clasp bead pulsing along the center of the tether (cuttable target cue)
      pool.push(pool.solidSphere, mx, my, mz, 11, 11, 11, '#f4bc52', spin * 2, 1);
      pool.push(pool.glowSphere, mx, my, mz, 18, 18, 18, '#8effc8', 0, 0.72);
      // Protective hatchling aura ring around linked minion
      pool.ring3D(u.x, u.y, 2.6, u.r + 10, 3.8, col, 0.82, true, '#ecfff6');
    }
  }
}
