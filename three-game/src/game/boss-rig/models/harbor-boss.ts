import { registerBossModel } from '../registry';
import type { BossModelDef, BossPartBuilder, BossProportions } from '../types';

const S = 1.24;
const scaleV = (v: readonly [number, number, number]): readonly [number, number, number] => [v[0] * S, v[1] * S, v[2] * S];

const BASE_PROPS = {
  pelvisY: 0.48,
  spineLen: 0.22,
  torsoLen: 0.34,
  torsoLength: 1.08,
  torsoHeight: 1.00,
  torsoWidth: 1.18,
  neckOffset: [0.06, 0.52, 0] as const,
  headOffset: [0.04, 0.46, 0] as const,
  jawOffset: [0.42, -0.15, 0] as const,
  hatOffset: [0.02, 0.46, 0] as const,
  shoulderOffset: [0.04, 0.30, 0.68] as const,
  upperArmLen: 0.38,
  forearmLen: 0.34,
  handLen: 0.16,
  hipOffset: [0.02, -0.04, 0.35] as const,
  thighLen: 0.26,
  shinLen: 0.24,
  tailOffset: [-0.54, -0.02, 0] as const,
  tailSegLen: 0.16,
};

const PROPORTIONS: BossProportions = {
  pelvisY: BASE_PROPS.pelvisY * S,
  spineLen: BASE_PROPS.spineLen * S,
  torsoLen: BASE_PROPS.torsoLen * S,
  torsoLength: BASE_PROPS.torsoLength * S,
  torsoHeight: BASE_PROPS.torsoHeight * S,
  torsoWidth: BASE_PROPS.torsoWidth * S,
  neckOffset: scaleV(BASE_PROPS.neckOffset),
  headOffset: scaleV(BASE_PROPS.headOffset),
  jawOffset: scaleV(BASE_PROPS.jawOffset),
  hatOffset: scaleV(BASE_PROPS.hatOffset),
  shoulderOffset: scaleV(BASE_PROPS.shoulderOffset),
  upperArmLen: BASE_PROPS.upperArmLen * S,
  forearmLen: BASE_PROPS.forearmLen * S,
  handLen: BASE_PROPS.handLen * S,
  hipOffset: scaleV(BASE_PROPS.hipOffset),
  thighLen: BASE_PROPS.thighLen * S,
  shinLen: BASE_PROPS.shinLen * S,
  tailOffset: scaleV(BASE_PROPS.tailOffset),
  tailSegLen: BASE_PROPS.tailSegLen * S,
  weaponHand: 'right',
  hasJaw: true,
  hasTail: true,
  hasWings: false,
  hasCape: false,
};

function scaledBuilder(b: BossPartBuilder): BossPartBuilder {
  return {
    clearances: b.clearances,
    proportions: b.proportions,
    part: (bone, shape, lx, ly, lz, w, h, d, color, rot, opts) =>
      b.part(bone, shape, lx * S, ly * S, lz * S, w * S, h * S, d * S, color, rot, opts),
    glow: (bone, shape, lx, ly, lz, w, h, d, color, alpha, rot) =>
      b.glow(bone, shape, lx * S, ly * S, lz * S, w * S, h * S, d * S, color, alpha, rot),
    capsule: (bone, x0, y0, z0, x1, y1, z1, radius, color, shape, opts) =>
      b.capsule(bone, x0 * S, y0 * S, z0 * S, x1 * S, y1 * S, z1 * S, radius * S, color, shape, opts),
    stitch: (bone, x0, y0, z0, x1, y1, z1, thickness, color) =>
      b.stitch(bone, x0 * S, y0 * S, z0 * S, x1 * S, y1 * S, z1 * S, thickness * S, color),
    featherFan: (bone, origin, count, length, width, thickness, spreadYaw, spreadRoll, c1, c2, baseRot) =>
      b.featherFan(bone, [origin[0] * S, origin[1] * S, origin[2] * S], count, length * S, width * S, thickness * S, spreadYaw, spreadRoll, c1, c2, baseRot),
    eye: (bone, lx, ly, lz, radius, pupil, glint, rage, rageColor) =>
      b.eye(bone, lx * S, ly * S, lz * S, radius * S, pupil, glint, rage, rageColor),
    weapon: b.weapon,
  };
}

// Concept-art palette from plush-avatar-harborBoss.webp (WARM WHITE DUCK — NOT icy blue!)
const PLUSH_WHITE = '#F4EFE8';
const PLUSH_SHADE = '#E1D9CE';
const CHEEK_BLUSH = '#F2DCD4';
const BEAK_ORANGE = '#F59B2A';
const BEAK_LOW = '#DE7C1E';
const BEAK_TONGUE = '#E59B72';
const BROW_DARK = '#3E2E26';
const EYE_INK = '#1B1512';

const NAVY_COAT = '#1D3454';
const NAVY_DEEP = '#14253D';
const CAP_NAVY = '#1F3556';
const VISOR_DARK = '#1F2834';
const VISOR_GLINT = '#3F4E62';

const GOLD_TRIM = '#EAB844';
const GOLD_DEEP = '#C6922B';
const GOLD_BRIGHT = '#F7CD62';

const HOOK_STEEL = '#A4B0BC';
const HOOK_GLEAM = '#D6E0E8';
const HOOK_SHADOW = '#66717D';
const BOOT_DARK = '#252126';

function buildNavalAnchor(b: BossPartBuilder, bone: 'hatSocket' | 'torso', x: number, y: number, z: number, s: number): void {
  // Clean sculpted naval anchor (ring + vertical shank + crossbar + curved lower fluke)
  b.part(bone, 'ring', x, y + 0.14 * s, z, 0.08 * s, 0.03 * s, 0.08 * s, GOLD_BRIGHT, { roll: Math.PI * 0.5 });
  b.capsule(bone, x, y + 0.12 * s, z, x, y - 0.14 * s, z, 0.024 * s, GOLD_TRIM);
  b.capsule(bone, x, y + 0.06 * s, z - 0.09 * s, x, y + 0.06 * s, z + 0.09 * s, 0.020 * s, GOLD_TRIM);
  // Curved anchor flukes on both sides
  for (const side of [-1, 1] as const) {
    b.capsule(bone, x, y - 0.14 * s, z, x, y - 0.10 * s, z + side * 0.11 * s, 0.024 * s, GOLD_TRIM);
    b.capsule(bone, x, y - 0.10 * s, z + side * 0.11 * s, x, y - 0.02 * s, z + side * 0.14 * s, 0.020 * s, GOLD_BRIGHT);
  }
}

function buildCaptainCap(b: BossPartBuilder, p2: boolean): void {
  // Dark rigid peaked cap band snug on head
  b.part('hatSocket', 'plushDrum', -0.02, 0.06, 0, 1.04, 0.22, 1.08, NAVY_DEEP);
  // Glossy dark curved forward visor brim
  b.part('hatSocket', 'plushPanel', 0.48, -0.02, 0, 0.54, 0.09, 0.86, VISOR_DARK, { roll: -0.24 });
  b.part('hatSocket', 'plushPanel', 0.50, 0.02, -0.10, 0.30, 0.03, 0.44, VISOR_GLINT, { roll: -0.24 });
  // Tall puffed navy admiral crown (wider at top-front like a real naval peak cap)
  b.part('hatSocket', 'plushRound', -0.04, 0.30, 0, 1.18, 0.44, 1.28, CAP_NAVY, { roll: 0.12 });
  b.part('hatSocket', 'plushRound', 0.14, 0.38, 0, 0.78, 0.34, 0.96, CAP_NAVY, { roll: 0.18 });
  // Braided golden chin-rope cord across front band + brass side buttons
  for (let i = -3; i <= 3; i++) {
    const a = (i / 3) * 1.15;
    const bx = Math.cos(a) * 0.54;
    const bz = Math.sin(a) * 0.56;
    b.part('hatSocket', 'round', bx, 0.08, bz, 0.10, 0.09, 0.11, i % 2 === 0 ? GOLD_BRIGHT : GOLD_TRIM);
  }
  for (const s of [-1, 1] as const) {
    b.part('hatSocket', 'round', 0.24, 0.06, s * 0.56, 0.12, 0.12, 0.08, GOLD_BRIGHT);
  }
  // Ornate golden anchor + twin swept wings on the high front crown!
  buildNavalAnchor(b, 'hatSocket', 0.55, 0.35, 0, 0.95);
  for (const s of [-1, 1] as const) {
    b.capsule('hatSocket', 0.53, 0.27, s * 0.12, 0.44, 0.34, s * 0.36, 0.032, GOLD_BRIGHT);
    b.capsule('hatSocket', 0.52, 0.23, s * 0.12, 0.45, 0.27, s * 0.31, 0.026, GOLD_TRIM);
  }
  if (p2) {
    b.glow('hatSocket', 'round', 0.56, 0.36, 0, 0.26, 0.26, 0.36, '#ffd258', 0.45);
  }
}

function buildGoldFringedEpaulet(b: BossPartBuilder, bone: 'shoulderL' | 'shoulderR', side: -1 | 1): void {
  // Large grand naval shoulder board + 6 dangling gold bullion tassels
  b.part(bone, 'plushPanel', 0, 0.17, side * 0.03, 0.42, 0.10, 0.36, GOLD_TRIM, { pitch: side * 0.22 });
  b.part(bone, 'plushPanel', 0, 0.20, side * 0.02, 0.32, 0.07, 0.24, GOLD_DEEP, { pitch: side * 0.22 });
  b.part(bone, 'round', 0, 0.23, -side * 0.07, 0.08, 0.06, 0.08, GOLD_BRIGHT);
  for (let i = -2; i <= 2; i++) {
    const fx = i * 0.085;
    b.capsule(bone, fx, 0.14, side * 0.18, fx, -0.05, side * 0.23, 0.028, i % 2 === 0 ? GOLD_BRIGHT : GOLD_TRIM);
  }
}

function buildLeftCaptainHook(b: BossPartBuilder, gleam: boolean): void {
  // SINGLE sculpted curved forged-steel pirate hook mounted strictly on handL ONLY!
  // Polished brass prosthetic wrist bell cuff
  b.part('handL', 'plushHorizontalDrum', 0.04, -0.02, 0, 0.26, 0.26, 0.24, GOLD_DEEP, { yaw: Math.PI * 0.5 });
  b.part('handL', 'plushHorizontalDrum', 0.15, -0.02, 0, 0.22, 0.22, 0.08, GOLD_BRIGHT, { yaw: Math.PI * 0.5 });

  // Graceful 5-segment curved steel hook sweeping forward -> arching out -> curling sharply back to a gleaming point
  const pts: readonly [number, number, number, number][] = [
    [0.18, -0.02, 0.00, 0.050],
    [0.42, -0.01, -0.02, 0.048],
    [0.62, 0.08, -0.10, 0.044],
    [0.64, 0.24, -0.14, 0.036],
    [0.48, 0.34, -0.10, 0.026],
    [0.32, 0.28, -0.05, 0.014],
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const c = pts[i + 1];
    b.capsule('handL', a[0], a[1], a[2], c[0], c[1], c[2], (a[3] + c[3]) * 0.5, HOOK_STEEL);
    // Bright outer steel bevel highlight
    b.capsule('handL', a[0] + 0.015, a[1] + 0.015, a[2] - 0.015, c[0] + 0.015, c[1] + 0.015, c[2] - 0.015, a[3] * 0.42, HOOK_GLEAM);
  }
  b.part('handL', 'round', 0.32, 0.28, -0.05, 0.05, 0.05, 0.05, HOOK_SHADOW);
  if (gleam) {
    b.glow('handL', 'smooth', 0.58, 0.16, -0.11, 0.28, 0.28, 0.18, '#d9f2ff', 0.72);
  }
}

export const HARBOR_BOSS_MODEL: BossModelDef = {
  id: 'harborBoss',
  species: 'maritime',
  proportions: PROPORTIONS,
  // Captain's shotgun/blunderbuss held strictly in right hand (handL owns the single steel hook!)
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.08, 0.02, 0],
    scale: 0.58,
    hideDuringSkills: ['charge'],
  },
  poseHook(rig, state) {
    if (state.deathProgress > 0.01) return;
    const b = rig.bones;
    const charging = /charge/i.test(state.skill);
    const w = state.windup;
    const snap = state.castSnap;
    const hold = state.activeHold;

    if (charging && (w > 0 || snap > 0 || hold > 0)) {
      // Windup: coil low, cock left iron hook back & roar! Active charge: lunge forward thrusting left hook ahead!
      const lunge = Math.max(snap, hold);
      b.torso.rotation.y += -0.38 * w + 0.52 * lunge;
      b.torso.rotation.z += -0.18 * w - 0.32 * lunge;
      b.head.rotation.z += 0.24 * w + 0.18 * lunge;
      b.jaw.rotation.z = -Math.min(0.72, 0.58 * Math.max(w, lunge));
      // Left hook arm: pulls back wide during windup, thrusts straight forward like a ram during charge!
      b.shoulderL.rotation.set(-0.48 * w - 0.12 * lunge, 0.42 * w - 0.32 * lunge, -0.35 * w + 0.85 * lunge);
      b.upperArmL.rotation.set(-0.22 * w, 0, -0.42 * w + 1.15 * lunge);
      b.forearmL.rotation.set(0, 0, 0.65 * w + 0.15 * lunge);
      b.handL.rotation.set(0, 0, 0.25 * lunge);
      // Right arm sweeps back for counterbalance during charge
      b.upperArmR.rotation.z -= 0.65 * lunge;
    } else {
      // Proud admiral stance: left hook held slightly forward-outward, right hand ready with shotgun
      b.shoulderL.rotation.x -= 0.18;
      b.upperArmL.rotation.z += 0.34;
      b.forearmL.rotation.z += 0.58;
      b.upperArmR.rotation.z += 0.42 + state.kick * 0.35;
      b.forearmR.rotation.z += 0.46;
    }
  },
  build(raw, state) {
    const b = scaledBuilder(raw);
    const p2 = state.phase2;
    const hookGleam = (/charge/i.test(state.skill) && (state.windup > 0.25 || state.activeHold > 0.1)) || p2;

    // === PELVIS & NAVY COAT SKIRT ===
    b.part('pelvis', 'plushRound', 0, 0.04, 0, 1.00, 0.56, 1.08, NAVY_DEEP);
    // Gold belt sash + brass naval belt buckle
    b.part('pelvis', 'plushDrum', 0, 0.18, 0, 1.04, 0.12, 1.12, GOLD_DEEP);
    b.part('pelvis', 'plushPanel', 0.52, 0.18, 0, 0.08, 0.16, 0.22, GOLD_BRIGHT);

    // === SPINE & TORSO (Double-Breasted Deep Navy Admiral Coat with Gold Piping) ===
    b.part('spine', 'plushRound', 0, 0.04, 0, 1.00, 0.48, 1.10, NAVY_COAT);
    b.part('torso', 'plushCanopy', 0, 0.04, 0, 1.06, 0.98, 1.16, NAVY_COAT);

    // Gold-piped raised standing naval collar (top strictly <= neck.y - 0.08 = 0.44 — ZERO beak clipping!)
    b.part('torso', 'plushDrum', 0.04, 0.38, 0, 0.78, 0.14, 0.84, NAVY_DEEP);
    b.capsule('torso', 0.38, 0.43, -0.24, 0.04, 0.43, -0.42, 0.032, GOLD_TRIM);
    b.capsule('torso', 0.38, 0.43, 0.24, 0.04, 0.43, 0.42, 0.032, GOLD_TRIM);
    b.capsule('torso', 0.04, 0.43, -0.42, -0.36, 0.42, 0, 0.030, GOLD_TRIM);
    b.capsule('torso', 0.04, 0.43, 0.42, -0.36, 0.42, 0, 0.030, GOLD_TRIM);

    // Diagonal double-breasted lapel with bold golden piping trim
    b.part('torso', 'plushPanel', 0.46, 0.04, 0.06, 0.20, 0.64, 0.68, NAVY_DEEP);
    b.capsule('torso', 0.54, 0.36, -0.26, 0.54, 0.16, 0.24, 0.030, GOLD_TRIM);
    b.capsule('torso', 0.54, 0.16, 0.24, 0.52, -0.32, 0.22, 0.030, GOLD_TRIM);
    // Brass double-breasted coat buttons + horizontal gold frog bars
    for (const by of [0.06, -0.14]) {
      b.part('torso', 'round', 0.56, by, 0.14, 0.09, 0.10, 0.10, GOLD_BRIGHT);
      b.capsule('torso', 0.56, by, 0.14, 0.55, by, 0.04, 0.018, GOLD_TRIM);
    }
    // Embroidered golden anchor emblem on left chest (-Z)
    buildNavalAnchor(b, 'torso', 0.56, 0.02, -0.18, 0.88);

    // === NECK & FLUFFY WARM WHITE PLUSH DUCK HEAD (#F4EFE8!) ===
    b.part('neck', 'plushRound', 0, 0.14, 0, 0.64, 0.42, 0.70, PLUSH_WHITE);
    b.part('head', 'heroFur', 0, 0.02, 0, 1.04, 0.94, 1.12, PLUSH_WHITE);
    for (const s of [-1, 1] as const) {
      // Fluffy warm white cheek feathers + subtle blush
      b.part('head', 'cheekFur', 0.06, -0.14, s * 0.48, 0.46, 0.38, 0.36, PLUSH_WHITE);
      b.part('head', 'plushRound', 0.34, -0.14, s * 0.34, 0.18, 0.14, 0.18, CHEEK_BLUSH);
      // Glossy dark button eyes + fierce angry dark-brown eyebrows
      b.eye('head', 0.46, 0.08, s * 0.24, 0.105, EYE_INK, '#fff9ee', p2, '#ff3e30');
      b.part(
        'head',
        'plushPanel',
        0.48,
        0.22,
        s * 0.24,
        0.10,
        0.085,
        0.30,
        BROW_DARK,
        { yaw: -s * 0.24, pitch: -s * 0.32 },
      );
    }

    // Wide shouting orange duck beak (upper on head, lower on articulated jaw)
    b.part('head', 'plushRound', 0.56, -0.06, 0, 0.48, 0.18, 0.48, BEAK_ORANGE);
    b.part('head', 'round', 0.64, -0.01, -0.08, 0.035, 0.03, 0.03, BROW_DARK);
    b.part('head', 'round', 0.64, -0.01, 0.08, 0.035, 0.03, 0.03, BROW_DARK);
    b.part('jaw', 'plushRound', 0.14, -0.03, 0, 0.40, 0.14, 0.40, BEAK_LOW);
    b.part('jaw', 'plushRound', 0.12, 0.03, 0, 0.26, 0.07, 0.24, BEAK_TONGUE);

    // Tall navy captain peak cap on hatSocket
    buildCaptainCap(b, p2);

    // === ARMS: LEFT = SINGLE CURVED STEEL HOOK, RIGHT = WHITE PLUSH HAND HOLDING SHOTGUN ===
    for (const s of [-1, 1] as const) {
      const sh = s < 0 ? 'shoulderL' : 'shoulderR';
      const ua = s < 0 ? 'upperArmL' : 'upperArmR';
      const fa = s < 0 ? 'forearmL' : 'forearmR';

      b.part(sh, 'plushRound', 0, 0, 0, 0.38, 0.38, 0.38, NAVY_COAT);
      buildGoldFringedEpaulet(b, sh, s);
      b.capsule(ua, 0, -0.02, 0, 0, -BASE_PROPS.upperArmLen, 0, 0.165, NAVY_COAT, 'plushRound');
      b.capsule(fa, 0, 0, 0, 0, -BASE_PROPS.forearmLen, 0, 0.15, NAVY_DEEP, 'plushRound');
      // Twin golden naval admiral sleeve rank rings
      b.part(fa, 'plushDrum', 0, -BASE_PROPS.forearmLen + 0.12, 0, 0.32, 0.045, 0.32, GOLD_TRIM);
      b.part(fa, 'plushDrum', 0, -BASE_PROPS.forearmLen + 0.05, 0, 0.32, 0.045, 0.32, GOLD_BRIGHT);
    }

    // LEFT HAND ONLY: Single sculpted curved steel hook!
    buildLeftCaptainHook(b, hookGleam);
    // RIGHT HAND ONLY: Fluffy warm white plush hand gripping captain's shotgun (ZERO duplicate hook!)
    b.part('handR', 'plushRound', 0.08, -0.02, 0, 0.28, 0.22, 0.24, PLUSH_WHITE);

    // === LEGS & SEA BOOTS ===
    for (const s of [-1, 1] as const) {
      const th = s < 0 ? 'thighL' : 'thighR';
      const sh = s < 0 ? 'shinL' : 'shinR';
      const ft = s < 0 ? 'footL' : 'footR';
      b.capsule(th, 0, 0, 0, 0, -BASE_PROPS.thighLen, 0, 0.15, NAVY_DEEP, 'plushRound');
      b.capsule(sh, 0, 0, 0, 0, -BASE_PROPS.shinLen, 0, 0.12, BOOT_DARK, 'plushRound');
      b.part(ft, 'plushRound', 0.12, 0.05, 0, 0.46, 0.16, 0.32, BOOT_DARK);
      b.part(ft, 'plushPanel', 0.22, 0.11, 0, 0.10, 0.08, 0.16, GOLD_TRIM);
    }

    // === WHITE TAIL FEATHERS ===
    b.featherFan('tail0', [0, 0, 0], 3, 0.32, 0.14, 0.08, 0.32, 0.10, PLUSH_WHITE, PLUSH_SHADE, { yaw: Math.PI, roll: 0.22 });
  },
};

registerBossModel(HARBOR_BOSS_MODEL);
