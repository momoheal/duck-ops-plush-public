import type { Enemy } from '../../game';
import { registerBossModel } from '../registry';
import type { BossActionState, BossModelDef, BossPartBuilder, BossRigInstance } from '../types';

const PAL = {
  feather: '#7C7C80',
  featherShade: '#64646A',
  featherLight: '#929298',
  brow: '#25252A',
  eye: '#151418',
  beak: '#F59A2A',
  beakLow: '#E08020',
  beakMouth: '#B85A36',
  iron: '#2E2B2E',
  ironMid: '#3F3B40',
  ironLight: '#555158',
  crimson: '#8E2730',
  crimsonDeep: '#6B1C24',
  gold: '#D8A24A',
  goldDark: '#A6782E',
  ruby: '#D6242E',
  rubyGlow: '#FF4B4B',
  hornBase: '#DFC7A7',
  hornTip: '#F3E7D4',
  shieldPlate: '#333740',
  shieldRim: '#8C252E',
  boot: '#2A282C',
  foot: '#DE8828',
};

const HALF_PI = Math.PI * 0.5;

/** Stamp a gold-framed faceted crimson diamond ruby. */
function stampRuby(
  b: BossPartBuilder,
  bone: 'hatSocket' | 'torso' | 'shoulderL' | 'shoulderR' | 'handL',
  lx: number,
  ly: number,
  lz: number,
  size: number,
  rot: { yaw?: number; pitch?: number; roll?: number } | undefined,
  glowAlpha: number,
): void {
  b.part(bone, 'plushPanel', lx, ly, lz, size * 0.45, size * 1.24, size * 1.02, PAL.gold, rot, { noTint: true });
  b.part(bone, 'squarePyramid', lx + size * 0.16, ly + size * 0.24, lz, size * 0.72, size * 0.64, size * 0.72, PAL.ruby, rot, { noTint: true });
  b.part(
    bone,
    'squarePyramid',
    lx + size * 0.16,
    ly - size * 0.24,
    lz,
    size * 0.72,
    size * 0.64,
    size * 0.72,
    PAL.crimsonDeep,
    { yaw: rot?.yaw ?? 0, pitch: (rot?.pitch ?? 0) + Math.PI, roll: -(rot?.roll ?? 0) },
    { noTint: true },
  );
  b.glow(bone, 'round', lx + size * 0.22, ly, lz, size * 0.42, size * 0.84, size * 0.62, PAL.rubyGlow, glowAlpha, rot);
}

/** Smooth multi-segment curved plush bone horn emerging from a gold-rimmed kabuto socket. */
function stampCurvedHorn(b: BossPartBuilder, side: -1 | 1): void {
  // Gold-rimmed dark iron horn socket on upper helmet side.
  b.part('hatSocket', 'plushHorizontalDrum', 0.04, 0.18, side * 0.54, 0.26, 0.26, 0.12, PAL.ironMid, { pitch: -side * 0.35 });
  b.part('hatSocket', 'ring', 0.04, 0.19, side * 0.59, 0.26, 0.26, 0.26, PAL.gold, { pitch: HALF_PI - side * 0.35 }, { noTint: true });

  // 4-point sweeping curved arc: outward -> up -> slightly inward & forward tip!
  const pts: readonly [number, number, number, number][] = [
    [0.04, 0.18, side * 0.56, 0.115],
    [0.08, 0.34, side * 0.78, 0.098],
    [0.14, 0.56, side * 0.88, 0.076],
    [0.18, 0.78, side * 0.80, 0.050],
    [0.20, 0.94, side * 0.66, 0.024],
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0, z0, r0] = pts[i];
    const [x1, y1, z1, r1] = pts[i + 1];
    const col = i < 2 ? PAL.hornBase : PAL.hornTip;
    b.capsule('hatSocket', x0, y0, z0, x1, y1, z1, (r0 + r1) * 0.5, col, 'plushRound');
  }
}

export const IRON_GUARD_MODEL: BossModelDef = {
  id: 'ironGuard',
  species: 'armored',
  proportions: {
    pelvisY: 0.66,
    spineLen: 0.24,
    torsoLen: 0.40,
    torsoLength: 1.72,
    torsoHeight: 1.34,
    torsoWidth: 1.72,
    neckOffset: [0.06, 0.64, 0],
    headOffset: [0.04, 0.46, 0],
    jawOffset: [0.46, -0.14, 0],
    hatOffset: [0.00, 0.36, 0],
    shoulderOffset: [0.04, 0.32, 1.06],
    upperArmLen: 0.44,
    forearmLen: 0.40,
    handLen: 0.22,
    hipOffset: [0.02, -0.06, 0.46],
    thighLen: 0.34,
    shinLen: 0.32,
    backPropOffset: [-0.90, 0.14, 0],
    weaponHand: 'right',
    hasCape: false,
    hasJaw: true,
    hasTail: false,
    hasWings: false,
  },
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.14, 0.02, 0],
    scale: 0.68,
  },

  poseHook(rig: BossRigInstance, state: BossActionState, _e: Enemy): void {
    if (state.deathProgress > 0.001) return;
    const b = rig.bones;
    const move = state.moveSpeed;
    const brace = Math.max(state.windup, state.activeHold, state.castSnap * 0.85);
    const kick = state.kick;
    const shZ = rig.clearances.shoulderClearZ;

    // Slight battle crouch & torso angle during ironBarrage so shield leads cleanly outside left flank.
    if (brace > 0.01) {
      b.torso.rotation.y += 0.14 * brace;
      b.head.rotation.y -= 0.10 * brace;
    }

    // LEFT ARM (Tower Shield): strictly OUTSIDE left flank (tz <= -0.96, shield inner edge <= -0.48),
    // NEVER crossing beak (z=0) or chest! Raises slightly & angles forward during brace/salvo.
    const strideL = Math.sin(state.walkPhase) * 0.10 * move;
    const shieldTx = 0.68 + strideL + brace * 0.20;
    const shieldTy = 1.16 + brace * 0.16;
    const shieldTz = -(shZ + 0.18 - brace * 0.14); // rest: -1.24, full brace: -1.10 -> ZERO beak clipping!
    rig.solveArmIK(
      -1,
      shieldTx,
      shieldTy,
      shieldTz,
      1.05,
      { yaw: 0.42 - brace * 0.24, pitch: 0.06, roll: 0.04 + brace * 0.08 },
    );

    // RIGHT ARM (Heavy LMG / Ironbreaker): steady low-hip heavy gunner stance with recoil kick.
    rig.solveArmIK(
      1,
      0.74 - kick * 0.20 + brace * 0.12,
      1.18 - brace * 0.06 + Math.sin(state.walkPhase) * 0.03 * move,
      shZ + 0.12,
      0.95,
      { yaw: 0.06, pitch: 0, roll: 0.08 + kick * 0.22 },
    );
  },

  build(b: BossPartBuilder, state: BossActionState, _e: Enemy): void {
    const p2 = state.phase2;
    const brace = Math.max(state.windup, state.activeHold, state.castSnap);
    const rubyGlow = 0.45 + (p2 ? 0.42 : 0) + brace * 0.25;
    const shScale = state.custom.ironShieldScale;

    // ---- 1. ARMORED LOWER BODY, TASSES & HEAVY LEGS ----
    b.part('pelvis', 'plushRound', 0, 0.06, 0, 1.54, 0.58, 1.56, PAL.iron);
    // Layered samurai waist tasset plates (front, back, sides) with crimson & gold trim.
    for (const s of [-1, 1] as const) {
      b.part('pelvis', 'plushPanel', 0.22, -0.14, s * 0.58, 0.56, 0.42, 0.16, PAL.ironMid, { yaw: -s * 0.35, pitch: -s * 0.18 });
      b.part('pelvis', 'plushPanel', 0.24, -0.32, s * 0.60, 0.58, 0.08, 0.18, PAL.crimson, { yaw: -s * 0.35, pitch: -s * 0.18 });
    }
    b.part('pelvis', 'plushPanel', 0.72, -0.14, 0, 0.16, 0.38, 0.54, PAL.ironMid, { roll: 0.12 });
    b.part('pelvis', 'plushPanel', 0.75, -0.30, 0, 0.18, 0.09, 0.56, PAL.gold, { roll: 0.12 }, { noTint: true });

    // Heavy armored greaves & sturdy feet.
    for (const s of [-1, 1] as const) {
      const thigh = s < 0 ? 'thighL' : 'thighR';
      const shin = s < 0 ? 'shinL' : 'shinR';
      const foot = s < 0 ? 'footL' : 'footR';
      b.capsule(thigh, 0, 0, 0, 0, -0.34, 0, 0.21, PAL.iron, 'plushRound');
      b.capsule(shin, 0, 0, 0, 0, -0.30, 0, 0.18, PAL.boot, 'plushRound');
      b.part(shin, 'plushPanel', 0.12, -0.14, 0, 0.14, 0.28, 0.30, PAL.ironMid);
      b.part(shin, 'plushPanel', 0.15, -0.02, 0, 0.15, 0.09, 0.32, PAL.crimson);
      b.part(foot, 'plushRound', 0.14, 0.05, 0, 0.62, 0.18, 0.40, PAL.foot);
      b.part(foot, 'plushPanel', 0.08, 0.12, 0, 0.42, 0.12, 0.34, PAL.ironMid);
    }

    // ---- 2. SPINE & HEAVY FORTRESS CUIRASS TORSO (top edge strictly <= neck.y - 0.12!) ----
    b.part('spine', 'plushRound', 0, 0.08, 0, 1.56, 0.58, 1.58, PAL.iron);
    b.part('spine', 'plushDrum', 0.02, 0.02, 0, 1.62, 0.18, 1.64, PAL.crimsonDeep);

    b.part('torso', 'plushRound', 0, 0.02, 0, 1.66, 1.24, 1.66, PAL.iron);
    // Layered armored breastplate chevrons cleanly below neck clearance (ly <= 0.48; neck is 0.64!).
    b.part('torso', 'plushPanel', 0.62, 0.20, 0, 0.44, 0.52, 1.18, PAL.ironMid);
    b.part('torso', 'plushPanel', 0.68, 0.40, 0, 0.34, 0.13, 1.02, PAL.crimson);
    b.part('torso', 'plushPanel', 0.66, -0.12, 0, 0.38, 0.16, 1.16, PAL.crimson);
    // Gold armor trim ribs & rivets.
    b.stitch('torso', 0.78, 0.32, -0.48, 0.84, 0.18, 0, 0.036, PAL.gold);
    b.stitch('torso', 0.78, 0.32, 0.48, 0.84, 0.18, 0, 0.036, PAL.gold);
    b.stitch('torso', 0.78, -0.02, -0.50, 0.84, -0.16, 0, 0.036, PAL.gold);
    b.stitch('torso', 0.78, -0.02, 0.50, 0.84, -0.16, 0, 0.036, PAL.gold);

    // Central gold-framed crimson chest ruby.
    stampRuby(b, 'torso', 0.84, 0.14, 0, 0.24, undefined, rubyGlow);

    // Rear armored power-pack / ammo-pack ridge on backProp.
    b.part('backProp', 'plushBlock', -0.04, 0.04, 0, 0.42, 0.78, 0.96, PAL.ironMid);
    b.part('backProp', 'plushPanel', -0.22, 0.04, 0, 0.12, 0.64, 0.76, PAL.crimson);
    b.part('backProp', 'plushDrum', -0.04, 0.44, -0.26, 0.20, 0.22, 0.20, PAL.ironLight);
    b.part('backProp', 'plushDrum', -0.04, 0.44, 0.26, 0.20, 0.22, 0.20, PAL.ironLight);
    if (p2) {
      b.glow('backProp', 'plushBlock', -0.26, 0.04, 0, 0.10, 0.46, 0.56, PAL.rubyGlow, 0.65);
    }

    // ---- 3. OPEN-FACE SLATE-GREY PLUSH DUCK HEAD (ZERO visor brick hiding eyes!) ----
    b.capsule('neck', 0, -0.08, 0, 0.02, 0.32, 0, 0.38, PAL.featherShade, 'plushRound');

    // Slate-grey plush head (#7C7C80) with warm fuzzy cheeks.
    b.part('head', 'heroFur', 0, 0.02, 0, 1.16, 1.10, 1.20, PAL.feather);
    b.part('head', 'cheekFur', 0.14, -0.12, -0.46, 0.46, 0.42, 0.38, PAL.featherLight);
    b.part('head', 'cheekFur', 0.14, -0.12, 0.46, 0.46, 0.42, 0.38, PAL.featherLight);

    // Clearly visible fierce eyes (blazing crimson in P2!) & thick angled charcoal brows.
    for (const s of [-1, 1] as const) {
      b.eye('head', 0.50, 0.04, s * 0.27, 0.105, PAL.eye, '#FFF6E8', p2, PAL.rubyGlow);
      b.capsule('head', 0.52, 0.22, s * 0.42, 0.57, 0.12, s * 0.09, 0.052, PAL.brow, 'plushBlock', { noTint: true });
    }

    // Fierce open shouting orange beak (upper on head, hinged lower on jaw, visible inner mouth).
    b.part('head', 'plushRound', 0.58, -0.08, 0, 0.44, 0.18, 0.44, PAL.beak);
    b.part('head', 'plushRound', 0.72, -0.09, 0, 0.22, 0.13, 0.32, PAL.beak);
    b.part('head', 'round', 0.65, -0.01, -0.08, 0.04, 0.03, 0.03, '#9C5210');
    b.part('head', 'round', 0.65, -0.01, 0.08, 0.04, 0.03, 0.03, '#9C5210');
    // Hinged lower jaw opened slightly even at rest for shouting concept-art attitude.
    b.part('jaw', 'plushRound', 0.12, -0.07, 0, 0.36, 0.12, 0.34, PAL.beakLow, { roll: -0.26 });
    b.part('jaw', 'plushRound', 0.09, -0.02, 0, 0.24, 0.08, 0.22, PAL.beakMouth, { roll: -0.20 });

    // ---- 4. HORNED DARK-IRON & CRIMSON SAMURAI KABUTO HELMET (hatSocket) ----
    // Dark hammered-iron helmet dome + raised central samurai crest ridge.
    b.part('hatSocket', 'plushRound', -0.04, 0.14, 0, 1.24, 0.78, 1.28, PAL.iron);
    b.part('hatSocket', 'plushPanel', 0.02, 0.30, 0, 1.18, 0.38, 0.26, PAL.ironMid);
    b.stitch('hatSocket', -0.48, 0.46, 0, 0.44, 0.42, 0, 0.032, PAL.gold);

    // Bold crimson V-brow plate ABOVE the eyebrows (hatSocket.ly = -0.04 => head.ly = +0.32, totally clear of eyes!).
    b.capsule('hatSocket', 0.54, -0.06, 0, 0.36, 0.06, -0.52, 0.078, PAL.crimson, 'plushBlock');
    b.capsule('hatSocket', 0.54, -0.06, 0, 0.36, 0.06, 0.52, 0.078, PAL.crimson, 'plushBlock');
    b.stitch('hatSocket', 0.58, -0.09, 0, 0.40, 0.02, -0.52, 0.028, PAL.gold);
    b.stitch('hatSocket', 0.58, -0.09, 0, 0.40, 0.02, 0.52, 0.028, PAL.gold);

    // Central gold-framed forehead crimson diamond ruby!
    stampRuby(b, 'hatSocket', 0.56, 0.15, 0, 0.22, { roll: 0.18 }, rubyGlow);

    // Layered dark-iron & crimson-trimmed shikoro cheek/neck guards framing face OUTSIDE cheeks!
    for (const s of [-1, 1] as const) {
      for (let tier = 0; tier < 3; tier++) {
        const ty = -0.08 - tier * 0.17;
        const tz = s * (0.62 + tier * 0.07);
        b.part('hatSocket', 'plushPanel', -0.08, ty, tz, 0.68 - tier * 0.04, 0.15, 0.12, PAL.iron, { pitch: -s * 0.28 });
        b.part('hatSocket', 'plushPanel', -0.06, ty - 0.06, tz + s * 0.02, 0.70 - tier * 0.04, 0.06, 0.13, PAL.crimson, { pitch: -s * 0.28 });
      }
      // Twin sweeping curved cream-bone bull horns!
      stampCurvedHorn(b, s);
    }
    // Rear shikoro neck guard flaring cleanly behind nape.
    b.part('hatSocket', 'plushPanel', -0.60, -0.22, 0, 0.16, 0.46, 0.96, PAL.iron, { roll: -0.26 });
    b.part('hatSocket', 'plushPanel', -0.64, -0.42, 0, 0.18, 0.10, 1.00, PAL.crimson, { roll: -0.26 });

    // ---- 5. MASSIVE LAYERED SAMURAI PAULDRONS & ARMORED ARMS ----
    for (const s of [-1, 1] as const) {
      const sh = s < 0 ? 'shoulderL' : 'shoulderR';
      const ua = s < 0 ? 'upperArmL' : 'upperArmR';
      const fa = s < 0 ? 'forearmL' : 'forearmR';
      const hd = s < 0 ? 'handL' : 'handR';

      // Upper pauldron dome plate with crimson border, gold rim & crimson shoulder ruby.
      b.part(sh, 'plushPanel', 0.02, 0.14, s * 0.14, 0.66, 0.22, 0.56, PAL.iron, { pitch: s * 0.24 });
      b.part(sh, 'plushPanel', 0.02, 0.10, s * 0.16, 0.72, 0.09, 0.62, PAL.crimson, { pitch: s * 0.24 });
      b.part(sh, 'plushPanel', 0.02, 0.03, s * 0.24, 0.62, 0.16, 0.50, PAL.ironMid, { pitch: s * 0.42 });
      b.part(sh, 'plushPanel', 0.02, -0.03, s * 0.27, 0.66, 0.07, 0.54, PAL.gold, { pitch: s * 0.42 }, { noTint: true });
      stampRuby(b, sh, 0.04, 0.26, s * 0.18, 0.17, { pitch: s * 0.24, roll: 0.15 }, rubyGlow * 0.9);
      if (p2) {
        b.glow(sh, 'plushPanel', 0.02, 0.08, s * 0.34, 0.46, 0.08, 0.12, PAL.rubyGlow, 0.65, { pitch: s * 0.32 });
      }

      // Armored arms & iron-cuffed gauntlets.
      b.capsule(ua, 0, 0, 0, 0, -0.42, 0, 0.19, PAL.featherShade, 'plushRound');
      b.capsule(fa, 0, 0, 0, 0, -0.38, 0, 0.18, PAL.ironMid, 'plushRound');
      b.part(fa, 'plushDrum', 0, -0.28, 0, 0.40, 0.14, 0.40, PAL.crimson);
      b.part(hd, 'plushRound', 0.06, 0, 0, 0.28, 0.24, 0.26, PAL.iron);
      b.part(hd, 'plushPanel', 0.12, 0.08, 0, 0.18, 0.09, 0.24, PAL.gold, undefined, { noTint: true });
    }

    // ---- 6. HEAVY FORTRESS TOWER SHIELD (mounted cleanly on handL OUTSIDE left flank!) ----
    // Positioned at lz = -0.18 in handL space (where handL is at tz <= -1.10 -> ZERO beak/chest clipping!).
    const sw = 0.98 * (0.72 + 0.28 * shScale);
    const shH = 1.62 * shScale;
    const sx = 0.18;
    const sy = 0.06;
    const sz = -0.18;

    // Main dark-iron fortress slab with beveled crimson frame & gold edge reinforcement.
    b.part('handL', 'plushPanel', sx, sy, sz, 0.18, shH, sw, PAL.shieldPlate);
    b.part('handL', 'plushPanel', sx - 0.03, sy, sz, 0.14, shH + 0.10, sw + 0.10, PAL.shieldRim);
    // Gold vertical reinforcement ribs & corner rivets.
    b.part('handL', 'plushBlock', sx + 0.08, sy + shH * 0.43, sz, 0.07, 0.10, sw * 0.94, PAL.gold, undefined, { noTint: true });
    b.part('handL', 'plushBlock', sx + 0.08, sy - shH * 0.43, sz, 0.07, 0.10, sw * 0.94, PAL.gold, undefined, { noTint: true });
    b.part('handL', 'plushBlock', sx + 0.07, sy, sz - sw * 0.42, 0.07, shH * 0.86, 0.09, PAL.goldDark, undefined, { noTint: true });
    b.part('handL', 'plushBlock', sx + 0.07, sy, sz + sw * 0.42, 0.07, shH * 0.86, 0.09, PAL.goldDark, undefined, { noTint: true });
    // Armored viewport slit near upper third of tower shield.
    b.part('handL', 'plushBlock', sx + 0.09, sy + shH * 0.26, sz, 0.06, 0.10, sw * 0.56, '#141318');
    // Central crimson-and-gold diamond fortress boss emblem.
    stampRuby(b, 'handL', sx + 0.10, sy - 0.02, sz, 0.26 * (0.8 + 0.2 * shScale), undefined, rubyGlow);
    // Phase-2 / low-armor glowing crimson fracture veins across the tower shield.
    if (p2 || shScale < 0.9) {
      b.glow('handL', 'plushBlock', sx + 0.11, sy + 0.08, sz - 0.14, 0.05, shH * 0.52, 0.05, PAL.rubyGlow, 0.72, { pitch: 0.34 });
      b.glow('handL', 'plushBlock', sx + 0.11, sy - 0.10, sz + 0.14, 0.05, shH * 0.44, 0.05, PAL.rubyGlow, 0.68, { pitch: -0.28 });
    }
  },
};

registerBossModel(IRON_GUARD_MODEL);
