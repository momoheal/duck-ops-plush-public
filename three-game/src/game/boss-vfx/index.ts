import * as THREE from 'three';
import { QUAKE_STEPS, type EnemyType } from '../data';
import type { BossSocketMap } from '../boss-rig/types';
import type { BossLine, BossMark, Enemy, Game } from '../game';
import { BossVfxPool, GlyphId, TAU, readSocket, type TransientFx } from './pool';
import { updateRoyalBossVfx } from './skills-royal';
import { updateTacticalBossVfx } from './skills-tactical';
import { stampIronAnchor3D, updateMaritimeBossVfx } from './skills-maritime';

const sat = (x: number) => Math.max(0, Math.min(1, x));

const BOSS_PALETTE: Partial<Record<EnemyType, readonly [main: string, accent: string]>> = {
  harvest: ['#d6ed57', '#fff4a8'],
  goose: ['#ff9c48', '#ffe394'],
  blackSail: ['#4adcf5', '#ffd87a'],
  harborBoss: ['#48b8f0', '#ffe088'],
  foundryBoss: ['#ff7426', '#ffe078'],
  broodQueen: ['#9ee85c', '#f5ffbd'],
  frostMarshal: ['#74e0ff', '#ebffff'],
  ironGuard: ['#ff5448', '#ffd894'],
  flameAce: ['#ff6234', '#ffdf78'],
  radarWarden: ['#46e2ff', '#ebffff'],
  pharaohFalcon: ['#ffae24', '#fff6bc'],
  teddyBear: ['#ef4770', '#ffe4be'],
  duckKing: ['#d488ff', '#ffe27a'],
  cookieCat: ['#ffb462', '#fff4c4'],
};

interface CastTracker {
  special: string | null;
  skill: string | null;
  echo: number;
  phase: 0 | 1;
  castCount: number;
  kick: number;
  paradeNext: number;
  lines: BossLine[];
  lineCount: number;
  marks: BossMark[];
  markCount: number;
  tideX: number;
  tideY: number;
  hasTide: boolean;
  scanR: number;
  cdx: number;
  cdy: number;
}

function makeTracker(e: Enemy): CastTracker {
  return {
    special: e.special,
    skill: e.castSkill,
    echo: e.echo ?? 0,
    phase: e.phase,
    castCount: e.castCount,
    kick: e.kick,
    paradeNext: e.teddyParade?.next ?? 0,
    lines: Array.from({ length: 6 }, () => ({ x0: 0, y0: 0, x1: 0, y1: 0, w: 0 })),
    lineCount: 0,
    marks: Array.from({ length: 12 }, () => ({ x: 0, y: 0, radius: 70 })),
    markCount: 0,
    tideX: e.x,
    tideY: e.y,
    hasTide: false,
    scanR: e.scanR || 900,
    cdx: e.cdx || 1,
    cdy: e.cdy || 0,
  };
}

/**
 * Pooled, zero-allocation 3D Boss Skill VFX System for all 14 articulated bosses.
 * Syncs telegraphs, cast flares, active 3D beams/arcs/vortices/crystals, and BossLink
 * tethers directly to live `BossSocketMap` bone transforms without touching combat logic.
 */
export class BossVfxSystem {
  private readonly pool: BossVfxPool;
  private trackers = new WeakMap<Enemy, CastTracker>();

  constructor(scene: THREE.Scene) {
    this.pool = new BossVfxPool(scene);
  }

  /** A new raid may reuse this renderer; drop only stale visual state. */
  reset(): void {
    this.trackers = new WeakMap<Enemy, CastTracker>();
    for (const fx of this.pool.transients) fx.active = false;
    this.pool.beginFrame();
    this.pool.commitFrame();
  }

  update(
    g: Game,
    sockets: ReadonlyMap<Enemy, BossSocketMap>,
    animT: number,
    dt: number,
    visible: (x: number, y: number, margin?: number) => boolean,
    quiet: boolean,
    lowSpec: boolean,
  ): void {
    const pool = this.pool;
    pool.beginFrame();
    const stepDt = Math.max(0, Math.min(0.08, dt));

    // 1. Per-boss 4-beat skill VFX, release detection, Phase-2 aura & stun feedback
    for (let i = 0; i < g.enemies.length; i++) {
      const e = g.enemies[i];
      if (!e.def.boss || e.dead) continue;
      if (g.mode !== 'demo' && e.visA < 0.03) continue;
      const sock = sockets.get(e);

      // Always track cast state transitions even near frame edge so bursts fire reliably
      this.trackTransitions(g, e, sock);

      if (!visible(e.x, e.y, 680)) continue;

      // Dispatch species-specific 3D skill & link VFX
      if (e.type === 'pharaohFalcon' || e.type === 'duckKing' || e.type === 'teddyBear' || e.type === 'broodQueen') {
        updateRoyalBossVfx(pool, g, e, sock, animT, quiet, lowSpec);
      } else if (e.type === 'frostMarshal' || e.type === 'ironGuard' || e.type === 'flameAce' || e.type === 'radarWarden') {
        updateTacticalBossVfx(pool, g, e, sock, animT, quiet, lowSpec);
      } else {
        updateMaritimeBossVfx(pool, g, e, sock, animT, quiet, lowSpec);
      }

      // Shared Phase-2 Enrage 3D Aura (thick pulsing ring + rising themed energy motes)
      if (e.phase > 0 && !g.ended) {
        this.renderPhase2Aura(e, sock, animT, quiet, lowSpec);
      }

      // Shared Stun Feedback: orbiting 3D plush golden stars above head/crown socket
      if ((e.special === 'stun' || e.stunT > 0) && !g.ended) {
        this.renderStunHalo(e, sock, animT, quiet);
      }
    }

    // 2. Signature Boss Volley Projectile 3D Energy Trails (scarabs, frost lances, royal stars)
    this.renderBossProjectileAuras(g, animT, visible, lowSpec);

    // 3. Step and render pooled transient release/impact/aftermath 3D bursts
    this.stepTransients(stepDt, visible, quiet, lowSpec);

    pool.commitFrame();
  }

  private trackTransitions(g: Game, e: Enemy, sock: BossSocketMap | undefined): void {
    let tr = this.trackers.get(e);
    if (!tr) {
      tr = makeTracker(e);
      this.trackers.set(e, tr);
    }

    const pal = BOSS_PALETTE[e.type] ?? ['#ff9c48', '#ffe694'];
    const pool = this.pool;

    // Phase-2 enrage transformation burst
    if (e.phase > tr.phase) {
      const crown = readSocket(sock, e, 'chest', 0, 0, 32);
      pool.spawnTransient('phase2Nova', 0.85, crown.pos.x, crown.pos.y, crown.pos.z, e.r * 5.2, e.aim, pal[0], pal[1]);
    }

    // Snapshot telegraph geometry while windup is still active (before bossNew clears arrays)
    if (e.special === 'newWind' || e.special === 'honkWind' || e.special === 'chargeWind' || e.special === 'summonWind') {
      tr.lineCount = Math.min(tr.lines.length, e.lines.length);
      for (let i = 0; i < tr.lineCount; i++) {
        const src = e.lines[i];
        const dst = tr.lines[i];
        dst.x0 = src.x0;
        dst.y0 = src.y0;
        dst.x1 = src.x1;
        dst.y1 = src.y1;
        dst.w = src.w;
      }
      tr.markCount = Math.min(tr.marks.length, e.marks.length);
      for (let i = 0; i < tr.markCount; i++) {
        const src = e.marks[i];
        const dst = tr.marks[i];
        dst.x = src.x;
        dst.y = src.y;
        dst.radius = src.radius ?? 74;
        dst.mine = src.mine;
      }
      if (e.tideTarget) {
        tr.tideX = e.tideTarget.x;
        tr.tideY = e.tideTarget.y;
        tr.hasTide = true;
      }
      tr.scanR = e.scanR || 900;
      tr.cdx = e.cdx;
      tr.cdy = e.cdy;
    }

    // Detect windup -> cast/active release (ignoring interrupted stuns)
    const wasWind = !!tr.special?.endsWith('Wind');
    const interrupted = e.stunT > 0 || e.special === 'stun';
    const released = wasWind && !interrupted && (e.special !== tr.special || e.castCount > tr.castCount);
    const echoFired = tr.special === 'honkWind' && e.special === 'honkWind' && (e.echo ?? 0) > tr.echo;

    if (released || echoFired) {
      const skill = tr.skill ?? e.castSkill ?? '';
      const phase = e.def.encounter?.phases[e.skillPhase];
      const range = phase?.range ?? 300;
      const weap = readSocket(sock, e, 'weapon', 24, 14, 38);

      if (skill === 'reap') {
        for (let i = 0; i < tr.lineCount; i++) {
          const l = tr.lines[i];
          pool.spawnTransient('reapSlash', 0.68, l.x0, l.y0, 12, l.w, Math.atan2(l.y1 - l.y0, l.x1 - l.x0), pal[0], pal[1], l.x1, l.y1, 12, i);
        }
      } else if (skill === 'sunScorch') {
        for (let i = 0; i < tr.markCount; i++) {
          const m = tr.marks[i];
          pool.spawnTransient('sunStrike', 0.8, m.x, m.y, 4, m.radius ?? 76, e.aim, pal[0], pal[1]);
        }
      } else if (skill === 'dropAnchor' && tr.hasTide) {
        pool.spawnTransient('anchorDrop', 0.95, tr.tideX, tr.tideY, 4, 89, e.aim, '#48dcff', '#ffd87a');
      } else if (skill === 'surf') {
        pool.spawnTransient('surfWave', 0.58, e.x, e.y, 12, range, Math.atan2(tr.cdy, tr.cdx), '#48dcff', '#ebffff');
      } else if (skill === 'highTide') {
        const beat = echoFired ? tr.echo : (e.echo ?? 0);
        pool.spawnTransient('highTideRing', 0.52, e.x, e.y, 10, 130 * (beat + 1), 0, '#4adcf5', '#e8ffff', e.x, e.y, 10, beat);
      } else if (skill === 'quake') {
        const beat = echoFired ? tr.echo : (e.echo ?? 0);
        const r = range * (QUAKE_STEPS[beat] ?? 1);
        pool.spawnTransient('gooseStomp', 0.64, e.x, e.y, 4, r, e.aim, pal[0], pal[1], e.x, e.y, 4, beat);
      } else if (skill === 'ironBarrage') {
        for (let i = 0; i < tr.lineCount; i++) {
          const l = tr.lines[i];
          pool.spawnTransient('ironSalvo', 0.42, l.x0, l.y0, 22, l.w, Math.atan2(l.y1 - l.y0, l.x1 - l.x0), '#ff5448', '#fff0b2', l.x1, l.y1, 22, i);
        }
      } else if (skill === 'scan' && !g.player.dead) {
        const a = Math.atan2(g.player.y - weap.pos.y, g.player.x - weap.pos.x);
        const d = Math.min(tr.scanR, Math.hypot(g.player.x - weap.pos.x, g.player.y - weap.pos.y) + 60);
        pool.spawnTransient(
          'radarBeam',
          0.48,
          weap.pos.x,
          weap.pos.y,
          weap.pos.z,
          18,
          a,
          '#44e2ff',
          '#ffffff',
          weap.pos.x + Math.cos(a) * d,
          weap.pos.y + Math.sin(a) * d,
          20,
        );
      } else if (skill === 'royalBind') {
        for (let i = 0; i < tr.markCount; i++) {
          const m = tr.marks[i];
          pool.spawnTransient('royalNova', 0.78, m.x, m.y, 6, m.radius ?? 78, e.aim, '#d488ff', '#ffe27a');
        }
      } else if (skill === 'fissure') {
        for (let i = 0; i < tr.lineCount; i++) {
          const l = tr.lines[i];
          pool.spawnTransient('fissureBurst', 0.65, l.x0, l.y0, 8, l.w, Math.atan2(l.y1 - l.y0, l.x1 - l.x0), '#ef4770', '#fff0f4', l.x1, l.y1, 8, i);
        }
      } else if (skill === 'summon' && e.type === 'broodQueen') {
        pool.spawnTransient('broodHatch', 0.72, e.x, e.y, 12, 128, e.aim, '#a4ec60', '#fff6be');
      } else if (skill === 'strafe') {
        pool.spawnTransient('flameFlare', 0.62, weap.pos.x, weap.pos.y, weap.pos.z, 90, e.aim, '#ff6234', '#ffdf78');
      } else if (skill === 'iceBox') {
        pool.spawnTransient('frostShatter', 0.56, e.x, e.y, 20, range * 0.5, e.aim, '#7ee2ff', '#ffffff');
      }
    }

    // Harbor Boss wall-stun crash spark fountain
    if (tr.special === 'charge' && e.special === 'stun') {
      pool.spawnTransient('harborCrash', 0.72, e.x, e.y, 18, e.r * 3.2, e.aim, '#48c4ff', '#ffe488');
    }

    // Teddy Bear sequential paw-pad slam burst
    const curParadeNext = e.teddyParade?.next ?? 0;
    if (e.teddyParade && curParadeNext > tr.paradeNext) {
      const idx = curParadeNext - 1;
      const pad = e.teddyParade.pads[idx];
      if (pad) {
        pool.spawnTransient('teddySlam', 0.62, pad.x, pad.y, 6, 68, e.aim, '#ff688c', '#fff2d2', pad.x, pad.y, 6, idx);
      }
    }

    // Bone-socket muzzle / volley cast flash on weapon fire kick
    if (e.kick > 0.65 && tr.kick <= 0.35 && e.type !== 'cookieCat') {
      const weap = readSocket(sock, e, 'weapon', 24, 14, 34);
      pool.spawnTransient('volleyFlash', 0.22, weap.pos.x, weap.pos.y, weap.pos.z, 22, e.aim, pal[0], pal[1]);
    }

    tr.special = e.special;
    tr.skill = e.castSkill;
    tr.echo = e.echo ?? 0;
    tr.phase = e.phase;
    tr.castCount = e.castCount;
    tr.kick = e.kick;
    tr.paradeNext = curParadeNext;
  }

  private renderPhase2Aura(
    e: Enemy,
    sock: BossSocketMap | undefined,
    animT: number,
    quiet: boolean,
    lowSpec: boolean,
  ): void {
    const pool = this.pool;
    const pal = BOSS_PALETTE[e.type] ?? ['#ff7a48', '#ffe494'];
    const scale = sock?.scale ?? e.r * 1.2;
    const pulse = quiet ? 0.5 : 0.5 + 0.5 * Math.sin(animT * 5.2 + e.id);
    const r = scale * (1.82 + 0.1 * pulse);
    pool.ring3D(e.x, e.y, 2.3, r, 4.0, pal[0], (0.55 + 0.3 * pulse) * e.visA, false, pal[1]);
    const motes = lowSpec ? 3 : 6;
    for (let k = 0; k < motes; k++) {
      const t = quiet ? (k + 0.5) / motes : (animT * 0.85 + k / motes) % 1;
      const a = (k * TAU) / motes + (quiet ? 0 : animT * 1.3);
      const mr = scale * (1.28 - t * 0.35);
      const px = e.x + Math.cos(a) * mr;
      const py = e.y + Math.sin(a) * mr;
      const pz = 8 + t * scale * 2.4;
      const sz = (7 + (k % 2) * 3) * (1 - t * 0.5);
      pool.push(pool.glowSphere, px, py, pz, sz, sz * 1.3, sz, k % 2 ? pal[1] : pal[0], a, (1 - t) * 0.88 * e.visA);
    }
  }

  private renderStunHalo(e: Enemy, sock: BossSocketMap | undefined, animT: number, quiet: boolean): void {
    const pool = this.pool;
    const top = readSocket(sock, e, 'crown', 0, 0, e.r * 2.4);
    const z = top.pos.z + 14;
    for (let k = 0; k < 4; k++) {
      const a = (k * TAU) / 4 + (quiet ? 0 : animT * 4.8);
      const sx = top.pos.x + Math.cos(a) * 20;
      const sy = top.pos.y + Math.sin(a) * 20;
      pool.push(pool.solidCrystal, sx, sy, z, 7, 10, 7, '#ffe066', a, 1, Math.PI * 0.5, a);
      pool.push(pool.glowSphere, sx, sy, z, 11, 11, 11, '#fff5b8', 0, 0.85);
    }
  }

  private renderBossProjectileAuras(
    g: Game,
    animT: number,
    visible: (x: number, y: number, margin?: number) => boolean,
    lowSpec: boolean,
  ): void {
    const pool = this.pool;
    for (let i = 0; i < g.bullets.length; i++) {
      const b = g.bullets[i];
      if (b.from !== 1 || (!b.bossVolley && !b.scarab && !b.chill)) continue;
      if (!visible(b.x, b.y, 80)) continue;
      const z = b.z ?? 16;
      const col = b.color ?? (b.scarab ? '#ffbe44' : b.chill ? '#6ee4ff' : '#ff7a4a');
      const spd = Math.hypot(b.vx, b.vy) || 1;
      const dx = b.vx / spd;
      const dy = b.vy / spd;
      // Glowing energy core + tapered contrail behind boss signature projectiles
      pool.push(pool.glowSphere, b.x, b.y, z, b.scarab ? 18 : 13, b.scarab ? 14 : 11, b.scarab ? 18 : 13, col, animT * 8, 0.72);
      if (!lowSpec) {
        const tailLen = b.scarab ? 32 : 26;
        pool.beamBetween(b.x, b.y, z, b.x - dx * tailLen, b.y - dy * tailLen, z, b.scarab ? 7 : 5, col, 0.58, '#fff6d0');
      }
    }
  }

  private stepTransients(
    dt: number,
    visible: (x: number, y: number, margin?: number) => boolean,
    quiet: boolean,
    lowSpec: boolean,
  ): void {
    const list = this.pool.transients;
    for (let i = 0; i < list.length; i++) {
      const fx = list[i];
      if (!fx.active) continue;
      fx.age += dt;
      if (fx.age >= fx.duration) {
        fx.active = false;
        continue;
      }
      if (!visible(fx.x, fx.y, fx.radius + 260) && !visible(fx.tx, fx.ty, fx.radius + 260)) continue;
      this.renderTransient(fx, quiet, lowSpec);
    }
  }

  private renderTransient(fx: TransientFx, quiet: boolean, lowSpec: boolean): void {
    const pool = this.pool;
    const u = sat(fx.age / fx.duration);
    const inv = 1 - u;
    const ease = 1 - inv * inv * inv;

    switch (fx.kind) {
      case 'reapSlash': {
        // Giant curved golden scythe-wind crescent + spinning hay-bale tornado sweeping down the cut furrow!
        const cx = fx.x + (fx.tx - fx.x) * ease;
        const cy = fx.y + (fx.ty - fx.y) * ease;
        const w = Math.max(54, fx.radius * 1.45);
        pool.push(pool.glowArc, cx, cy, 18, w * 1.65, 22, w * 1.65, fx.color, fx.angle, inv * 1.15);
        pool.push(pool.glowArc, cx, cy, 22, w * 1.35, 14, w * 1.35, '#ffffff', fx.angle, inv * 1.0);
        pool.push(pool.glowVortex, cx, cy, 3, w * 0.9, 64 * (0.5 + 0.5 * inv), w * 0.9, '#ffe278', u * 12 + fx.extra, inv * 0.65);
        // Tumbling straw sheaves & hay bursts kicked up along the furrow
        const bits = lowSpec ? 4 : 8;
        for (let k = 0; k < bits; k++) {
          const a = fx.angle + (k - bits * 0.5) * 0.45 + u * 5;
          const d = 16 + u * 56;
          const z = 8 + Math.sin(u * Math.PI) * (34 + (k % 3) * 14);
          pool.push(pool.solidBox, cx + Math.cos(a) * d, cy + Math.sin(a) * d, z, 12, 4, 4, k % 2 ? '#f0c450' : '#c99038', a + u * 8, 1, u * 6, k);
        }
        break;
      }
      case 'sunStrike': {
        // Blazing sky-to-ground golden solar detonation + expanding hieroglyph shockwave!
        const r = fx.radius * (0.4 + 0.95 * ease);
        pool.ring3D(fx.x, fx.y, 4, r, 8.5, fx.color, inv * 1.15, true, '#ffffff');
        pool.glyphDisc(GlyphId.SunAnkh, fx.x, fx.y, 3.2, fx.radius * 1.1, u * 2.2, '#ffe07a', inv * 0.95);
        pool.beamBetween(fx.x, fx.y, 2, fx.x, fx.y, 280, fx.radius * (0.85 * inv + 0.18), '#ffaa22', inv * 1.1, '#ffffff');
        pool.push(pool.glowVortex, fx.x, fx.y, 3, fx.radius * 1.9, 130 * inv + 30, fx.radius * 1.9, '#ffc854', u * 10, inv * 0.72);
        break;
      }
      case 'anchorDrop': {
        // Slammed 3D giant iron anchor + vertical water geyser + brass shockwave!
        const slamT = sat(u / 0.16);
        const dropZ = 4 + (1 - slamT) * 65;
        stampIronAnchor3D(pool, fx.x, fx.y, dropZ, 1.15 * (0.7 + 0.3 * inv), 0.35);
        pool.ring3D(fx.x, fx.y, 4, fx.radius * (0.25 + 0.95 * ease), 9.0, '#58e4ff', inv * 1.1, true, '#ffffff');
        pool.beamBetween(fx.x, fx.y, 2, fx.x, fx.y, 125 * Math.sin(u * Math.PI) + 16, 44 * inv + 14, '#5ce4ff', inv * 0.8, '#ebffff');
        const drops = lowSpec ? 6 : 12;
        for (let k = 0; k < drops; k++) {
          const a = (k * TAU) / drops + 0.2;
          const d = 18 + ease * fx.radius * 1.05;
          const z = 8 + Math.sin(u * Math.PI) * (54 + (k % 3) * 18);
          pool.push(pool.solidSphere, fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d, z, 14 * inv + 4, 14 * inv + 4, 14 * inv + 4, k % 2 ? '#e6ffff' : '#4ad6f0', a, 1);
        }
        break;
      }
      case 'surfWave': {
        // Curling plush tidal wave sweeping out along the surf cone!
        const dist = fx.radius * (0.2 + 0.85 * ease);
        pool.push(pool.glowArc, fx.x, fx.y, 16, dist * 2, 26, dist * 2, '#48dcff', fx.angle, inv * 1.05);
        pool.push(pool.glowArc, fx.x, fx.y, 24, dist * 1.9, 14, dist * 1.9, '#ffffff', fx.angle, inv * 0.95);
        break;
      }
      case 'highTideRing': {
        pool.ring3D(fx.x, fx.y, 10, fx.radius * (0.85 + 0.25 * ease), 12.0, '#54e4ff', inv * 1.1, true, '#ffffff');
        break;
      }
      case 'gooseStomp': {
        // Heavy shockwave torus + radial cream feather gale + dirt clods!
        const r = fx.radius * (0.22 + 0.88 * ease);
        pool.ring3D(fx.x, fx.y, 4, r, 7.5 + fx.extra * 2.5, fx.color, inv * 1.15, true, '#fff8d4');
        const feathers = lowSpec ? 8 : 16;
        for (let k = 0; k < feathers; k++) {
          const a = (k * TAU) / feathers + fx.extra * 0.4;
          const d = 16 + ease * fx.radius * (0.65 + (k % 3) * 0.14);
          const z = 10 + Math.sin(u * Math.PI) * (42 + (k % 4) * 14);
          pool.push(
            pool.solidSphere,
            fx.x + Math.cos(a) * d,
            fx.y + Math.sin(a) * d,
            z,
            13,
            4,
            6,
            k % 3 === 0 ? '#ffd880' : '#fff8e8',
            a + u * 6,
            1,
            u * 5,
            k,
          );
        }
        break;
      }
      case 'harborCrash': {
        // Metallic spark fountain + crashing shock ring on wall stun!
        pool.ring3D(fx.x, fx.y, 4, fx.radius * (0.3 + 0.8 * ease), 7.0, fx.color, inv * 1.0, true, '#ffe894');
        const sparks = lowSpec ? 6 : 12;
        for (let k = 0; k < sparks; k++) {
          const a = (k * TAU) / sparks + 0.3;
          const d = 10 + ease * 78;
          const z = 14 + Math.sin(u * Math.PI) * (58 + (k % 3) * 18);
          pool.push(pool.glowSphere, fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d, z, 11 * inv + 3, 11 * inv + 3, 11 * inv + 3, k % 2 ? '#ffe478' : '#7ae8ff', a, inv * 1.1);
        }
        break;
      }
      case 'ironSalvo': {
        // Synchronized artillery muzzle blast wall + blazing tracer bolt!
        pool.beamBetween(fx.x, fx.y, 22, fx.tx, fx.ty, 22, 11 * inv + 3, fx.color, inv * 1.05, '#fff6c8');
        if (u < 0.45) {
          pool.push(pool.glowSphere, fx.x, fx.y, 22, 34 * (1 - u / 0.45), 34 * (1 - u / 0.45), 34 * (1 - u / 0.45), '#ffda78', 0, 1.1);
        }
        break;
      }
      case 'radarBeam': {
        // Persistent high-velocity cryo rail-laser beam + concentric sonic rings!
        pool.beamBetween(fx.x, fx.y, fx.z, fx.tx, fx.ty, fx.tz, 14 * inv + 3, '#3ee2ff', inv * 1.25, '#ffffff');
        const rings = lowSpec ? 3 : 6;
        for (let k = 1; k <= rings; k++) {
          const f = k / (rings + 1);
          const rx = fx.x + (fx.tx - fx.x) * f;
          const ry = fx.y + (fx.ty - fx.y) * f;
          const rz = fx.z + (fx.tz - fx.z) * f;
          pool.push(pool.glowRing, rx, ry, rz, 20 + ease * 34, 3.5, 20 + ease * 34, '#92f2ff', fx.angle, inv * 0.95, Math.PI * 0.5, 0);
        }
        break;
      }
      case 'royalNova': {
        // Gilded royal scepter nova + spectral chain rings + popping gold coins!
        pool.ring3D(fx.x, fx.y, 4, fx.radius * (0.35 + 0.9 * ease), 8.5, '#d488ff', inv * 1.15, true, '#ffe27a');
        pool.glyphDisc(GlyphId.RoyalCrown, fx.x, fx.y, 3.2, fx.radius * 1.05, -u * 2.5, '#ffe27a', inv * 0.9);
        const coins = lowSpec ? 6 : 12;
        for (let k = 0; k < coins; k++) {
          const a = (k * TAU) / coins + u * 2;
          const d = 14 + ease * fx.radius * 0.95;
          const z = 10 + Math.sin(u * Math.PI) * (54 + (k % 3) * 16);
          pool.push(pool.solidDisc, fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d, z, 11, 3.5, 11, '#f4c450', a, 1, u * 7, k);
        }
        break;
      }
      case 'fissureBurst': {
        // Bursting fluffy cotton-stuffing plumes & flying pastel buttons along torn rift!
        const steps = lowSpec ? 4 : 8;
        for (let k = 0; k < steps; k++) {
          const f = (k + 0.5) / steps;
          const px = fx.x + (fx.tx - fx.x) * f;
          const py = fx.y + (fx.ty - fx.y) * f;
          const z = 8 + Math.sin(u * Math.PI) * (36 + (k % 3) * 14);
          const sz = (18 + (k % 2) * 6) * (0.4 + 0.7 * inv);
          pool.push(pool.solidSphere, px, py, z, sz, sz * 0.9, sz, k % 2 ? '#fff4f7' : '#f7b2c8', k + u * 3, 1);
          if (k % 2 === 0) {
            pool.push(pool.solidDisc, px + Math.cos(k * 2) * u * 32, py + Math.sin(k * 2) * u * 32, z + 8, 10, 3.5, 10, '#ef4770', u * 6, 1, u * 4, k);
          }
        }
        break;
      }
      case 'teddySlam': {
        // Giant plush bear-paw ground impact shockwave + flying stuffing clouds!
        pool.ring3D(fx.x, fx.y, 4, fx.radius * (0.28 + 0.92 * ease), 8.5, fx.color, inv * 1.15, true, '#fff4d4');
        const puffs = lowSpec ? 6 : 10;
        for (let k = 0; k < puffs; k++) {
          const a = (k * TAU) / puffs;
          const d = 16 + ease * fx.radius * 0.95;
          const z = 8 + Math.sin(u * Math.PI) * 32;
          pool.push(pool.solidSphere, fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d, z, 15 * inv + 4, 13 * inv + 4, 15 * inv + 4, k % 2 ? '#fff2f5' : '#f4b8c8', a, 1);
        }
        break;
      }
      case 'broodHatch': {
        // Eggshell bursts + honey-pollen glow aura!
        pool.ring3D(fx.x, fx.y, 4, fx.radius * (0.5 + 0.65 * ease), 6.5, fx.color, inv * 1.0, true, '#f8ffbe');
        const shells = lowSpec ? 6 : 12;
        for (let k = 0; k < shells; k++) {
          const a = (k * TAU) / shells + 0.3;
          const d = 80 + ease * 68;
          const z = 12 + Math.sin(u * Math.PI) * 44;
          pool.push(pool.solidSphere, fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d, z, 11, 9, 11, k % 2 ? '#f5ecc8' : '#b2f068', a, 1);
        }
        break;
      }
      case 'flameFlare': {
        pool.ring3D(fx.x, fx.y, 4, fx.radius * (0.3 + 0.9 * ease), 7.0, fx.color, inv * 1.05, true, '#fff2b0');
        pool.beamBetween(fx.x, fx.y, fx.z, fx.x, fx.y, fx.z + 180 * ease + 20, 14 * inv + 4, fx.color, inv * 0.9, '#ffffff');
        break;
      }
      case 'frostShatter': {
        pool.ring3D(fx.x, fx.y, 4, fx.radius * (0.35 + 0.85 * ease), 7.5, '#7ee2ff', inv * 1.05, true, '#ffffff');
        const shards = lowSpec ? 6 : 10;
        for (let k = 0; k < shards; k++) {
          const a = (k * TAU) / shards;
          const d = 24 + ease * fx.radius * 0.85;
          pool.push(pool.solidCrystal, fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d, 10 + Math.sin(u * Math.PI) * 38, 10 * inv + 3, 20 * inv + 6, 10 * inv + 3, '#d6f8ff', a, 1, u * 4, k);
        }
        break;
      }
      case 'phase2Nova': {
        // Dramatic Phase-2 Enrage Burst!
        const r = fx.radius * (0.25 + 0.95 * ease);
        pool.ring3D(fx.x, fx.y, 5, r, 10.5, fx.color, inv * 1.25, true, '#ffffff');
        pool.beamBetween(fx.x, fx.y, 2, fx.x, fx.y, 175 * (0.4 + 0.6 * ease), 36 * inv + 10, fx.color, inv * 0.9, fx.accent);
        if (!quiet) {
          pool.push(pool.glowVortex, fx.x, fx.y, 2, r * 1.2, 110 * inv + 24, r * 1.2, fx.accent, u * 9, inv * 0.65);
        }
        break;
      }
      case 'volleyFlash': {
        // Crisp socket muzzle flare
        const s = fx.radius * (0.65 + 0.95 * inv);
        pool.push(pool.glowSphere, fx.x, fx.y, fx.z, s, s, s, fx.color, fx.angle, inv * 1.1);
        pool.push(pool.glowSphere, fx.x, fx.y, fx.z, s * 0.52, s * 0.52, s * 0.52, '#ffffff', 0, inv * 1.2);
        pool.push(pool.glowArc, fx.x, fx.y, fx.z, s * 2.2, 10, s * 2.2, fx.accent, fx.angle, inv * 0.9);
        break;
      }
      case 'cookiePop': {
        pool.ring3D(fx.x, fx.y, 4, fx.radius * (0.3 + 0.8 * ease), 6.0, fx.color, inv * 0.95, false, '#fff6cc');
        break;
      }
    }
  }

  dispose(): void {
    this.pool.dispose();
  }
}
