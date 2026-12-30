import { registerBossModel } from '../registry';
import type { BossModelDef, BossPartBuilder, BossProportions } from '../types';

const S = 1.24;
const scaleV = (v: readonly [number, number, number]): readonly [number, number, number] => [v[0] * S, v[1] * S, v[2] * S];

const BASE_PROPS = {
  pelvisY: 0.48,
  spineLen: 0.20,
  torsoLen: 0.34,
  torsoLength: 1.06,
  torsoHeight: 0.98,
  torsoWidth: 1.16,
  neckOffset: [0.06, 0.52, 0] as const,
  headOffset: [0.04, 0.46, 0] as const,
  jawOffset: [0.40, -0.15, 0] as const,
  hatOffset: [-0.02, 0.44, 0] as const,
  shoulderOffset: [0.04, 0.30, 0.66] as const,
  upperArmLen: 0.38,
  forearmLen: 0.34,
  handLen: 0.16,
  hipOffset: [0.02, -0.04, 0.34] as const,
  thighLen: 0.26,
  shinLen: 0.24,
  tailOffset: [-0.52, -0.02, 0] as const,
  tailSegLen: 0.16,
  backPropOffset: [-0.60, 0.08, 0] as const,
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
  backPropOffset: scaleV(BASE_PROPS.backPropOffset),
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

// Concept-art palette from plush-avatar-harvest-wool.webp
const FEATHER = '#D99534';
const FEATHER_LIGHT = '#E8AB48';
const FEATHER_DEEP = '#B57422';
const CHEEK_PUFF = '#CFA072';
const BEAK_TOP = '#F38E29';
const BEAK_LOW = '#DE6D20';
const BEAK_TONGUE = '#E08A68';
const BROW_DARK = '#4A2B16';
const EYE_INK = '#1E1410';

const HAT_STRAW = '#E8A83A';
const HAT_SHADOW = '#C98728';
const HAT_STITCH = '#F6DDA2';
const HAT_BAND = '#AE3524';
const PATCH_RUST = '#B63E26';
const SUNFLOWER_PETAL = '#F6BF2C';
const SUNFLOWER_CORE = '#6B3B1E';
const LEAF_GREEN = '#6C8B3C';
const BERRY_RED = '#C43428';
const WHEAT_GOLD = '#F4C64C';
const WHEAT_TIP = '#FFE182';

const SHIRT_TEAL = '#2C6B68';
const SHIRT_DEEP = '#215350';
const SHIRT_STITCH = '#E8B84A';
const BURLAP = '#D6A662';
const BURLAP_LIGHT = '#E5BC7E';
const BURLAP_DEEP = '#B68746';
const WOOD_BTN = '#D9A458';
const WOOD_THREAD = '#7A4620';

const SCYTHE_WOOD = '#7C4E2B';
const SCYTHE_WRAP = '#D4A45C';
const SCYTHE_BRASS = '#DFA840';
const SCYTHE_STEEL = '#BDC8D0';
const SCYTHE_SPINE = '#76828C';

function buildScarecrowHat(b: BossPartBuilder, p2: boolean): void {
  // Organic wavy floppy brim built from 8 sculpted overlapping plush brim lobes (NO rigid UFO cylinder!)
  const brimCount = 8;
  for (let i = 0; i < brimCount; i++) {
    const a = (i / brimCount) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const waveY = Math.sin(a * 2 + 0.6) * 0.085 - 0.04;
    const droop = -0.26 + Math.cos(a * 2 - 0.4) * 0.14;
    const r = 0.64 + 0.06 * Math.cos(a * 2);
    const lx = ca * r;
    const lz = sa * r;
    b.part(
      'hatSocket',
      'plushRound',
      lx,
      waveY,
      lz,
      0.56,
      0.16,
      0.62,
      i % 2 === 0 ? HAT_STRAW : HAT_SHADOW,
      { yaw: -a, roll: ca * droop, pitch: sa * droop },
    );
    // Cream whip-stitch dashes around the outer brim lip
    const nextA = ((i + 0.5) / brimCount) * Math.PI * 2;
    const rx0 = Math.cos(a) * (r + 0.22);
    const rz0 = Math.sin(a) * (r + 0.22);
    const rx1 = Math.cos(nextA) * (r + 0.22);
    const rz1 = Math.sin(nextA) * (r + 0.22);
    b.stitch(
      'hatSocket',
      rx0,
      waveY + 0.05,
      rz0,
      rx1,
      Math.sin(nextA * 2 + 0.6) * 0.085 + 0.01,
      rz1,
      0.032,
      HAT_STITCH,
    );
  }
  // Inner brim collar bridging crown to wavy outer brim cleanly
  b.part('hatSocket', 'plushRound', 0, 0.03, 0, 1.12, 0.18, 1.18, HAT_STRAW);

  // Slouching quilted scarecrow crown (angled softly back-left)
  b.part('hatSocket', 'plushCanopy', -0.02, 0.34, 0, 0.96, 0.64, 1.02, HAT_STRAW, { roll: -0.14, pitch: 0.08 });
  // Floppy folded crown peak drooping gently to the side
  b.part('hatSocket', 'plushRound', -0.14, 0.64, -0.10, 0.56, 0.34, 0.62, HAT_SHADOW, { roll: -0.36, pitch: -0.22 });
  // Crown crease quilt stitches
  b.stitch('hatSocket', 0.36, 0.32, -0.18, 0.12, 0.54, 0.18, 0.03, HAT_STITCH);
  b.stitch('hatSocket', -0.05, 0.58, 0.24, -0.26, 0.50, -0.12, 0.03, HAT_STITCH);

  // Terracotta-red fabric hatband snug around crown base
  b.part('hatSocket', 'plushDrum', 0.01, 0.17, 0, 0.98, 0.16, 1.04, HAT_BAND, { roll: -0.06 });

  // Stitched rust-red square patch on left-front crown (-Z)
  b.part('hatSocket', 'plushPanel', 0.26, 0.44, -0.28, 0.10, 0.24, 0.26, PATCH_RUST, { yaw: 0.68, roll: 0.32, pitch: -0.18 });
  b.stitch('hatSocket', 0.32, 0.54, -0.20, 0.22, 0.54, -0.38, 0.024, HAT_STITCH);
  b.stitch('hatSocket', 0.32, 0.34, -0.20, 0.22, 0.34, -0.38, 0.024, HAT_STITCH);
  b.stitch('hatSocket', 0.33, 0.52, -0.20, 0.31, 0.35, -0.20, 0.024, HAT_STITCH);

  // Bright golden sunflower + green felt leaves + berries + golden wheat sprig on right hatband (+Z)
  const fx = 0.28;
  const fy = 0.23;
  const fz = 0.44;
  // Two green felt leaves behind sunflower
  b.part('hatSocket', 'plushRound', fx - 0.10, fy + 0.10, fz + 0.12, 0.10, 0.16, 0.30, LEAF_GREEN, { yaw: -0.5, pitch: -0.45 });
  b.part('hatSocket', 'plushRound', fx - 0.06, fy + 0.18, fz - 0.02, 0.10, 0.24, 0.16, LEAF_GREEN, { yaw: -0.6, roll: 0.25 });
  // 8 bright golden sunflower petals
  for (let i = 0; i < 8; i++) {
    const pa = (i / 8) * Math.PI * 2;
    const py = fy + Math.sin(pa) * 0.13;
    const pz = fz + Math.cos(pa) * 0.11;
    const px = fx + 0.04 - Math.cos(pa) * 0.05;
    b.part('hatSocket', 'plushRound', px, py, pz, 0.08, 0.11, 0.12, SUNFLOWER_PETAL, { yaw: -0.55 });
  }
  // Brown X-stitched button center
  b.part('hatSocket', 'round', fx + 0.07, fy, fz, 0.09, 0.15, 0.15, SUNFLOWER_CORE, { yaw: -0.55 });
  b.stitch('hatSocket', fx + 0.11, fy + 0.04, fz - 0.03, fx + 0.11, fy - 0.04, fz + 0.03, 0.02, HAT_STITCH);
  b.stitch('hatSocket', fx + 0.11, fy + 0.04, fz + 0.03, fx + 0.11, fy - 0.04, fz - 0.03, 0.02, HAT_STITCH);
  // Two red berries tucked beside sunflower
  b.part('hatSocket', 'round', fx + 0.02, fy - 0.08, fz + 0.15, 0.09, 0.09, 0.09, BERRY_RED);
  b.part('hatSocket', 'round', fx - 0.03, fy - 0.14, fz + 0.17, 0.08, 0.08, 0.08, BERRY_RED);
  // 3 golden wheat stalks fanning gracefully up-right from the hatband
  for (let k = 0; k < 3; k++) {
    const spread = (k - 1) * 0.12;
    const tipX = fx - 0.18 + k * 0.06;
    const tipY = fy + 0.42 + (k === 1 ? 0.08 : 0);
    const tipZ = fz + 0.24 + spread;
    b.capsule('hatSocket', fx - 0.02, fy + 0.04, fz + 0.04, tipX, tipY, tipZ, 0.026, WHEAT_GOLD);
    b.part('hatSocket', 'plushRound', tipX, tipY, tipZ, 0.09, 0.16, 0.09, p2 ? WHEAT_TIP : WHEAT_GOLD, { pitch: -0.35, roll: -0.25 });
  }
}

function buildHarvestScythe(b: BossPartBuilder, glowing: boolean, p2: boolean): void {
  // Mounted cleanly to weaponSocketR: long wooden handle running up-forward, curved steel harvest blade sweeping cleanly!
  // Handle shaft (from bottom butt behind wrist up to blade ferrule)
  b.capsule('weaponSocketR', -0.26, -0.38, 0.02, 0.42, 0.78, 0.04, 0.042, SCYTHE_WOOD);
  // Twine grip wrap near hand
  b.capsule('weaponSocketR', -0.06, -0.05, 0.02, 0.10, 0.22, 0.03, 0.054, SCYTHE_WRAP);
  // Brass collar ferrule at blade mount
  b.part('weaponSocketR', 'plushDrum', 0.42, 0.78, 0.04, 0.13, 0.14, 0.13, SCYTHE_BRASS, { roll: -0.52 });

  // Curved steel crescent scythe blade sweeping gracefully forward and down (4 smooth segments)
  const pts: readonly [number, number, number, number][] = [
    [0.42, 0.78, 0.04, 0.052],
    [0.72, 0.86, -0.04, 0.056],
    [1.04, 0.76, -0.14, 0.046],
    [1.26, 0.52, -0.24, 0.032],
    [1.36, 0.26, -0.30, 0.016],
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const c = pts[i + 1];
    b.capsule('weaponSocketR', a[0], a[1], a[2], c[0], c[1], c[2], (a[3] + c[3]) * 0.5, SCYTHE_STEEL);
    // Darker forged spine along outer curve
    b.capsule('weaponSocketR', a[0] - 0.02, a[1] + 0.04, a[2] + 0.02, c[0] - 0.02, c[1] + 0.04, c[2] + 0.02, a[3] * 0.45, SCYTHE_SPINE);
  }
  // Golden harvest edge shimmer during reap windup/cast or phase 2
  if (glowing || p2) {
    b.glow('weaponSocketR', 'smooth', 0.96, 0.72, -0.12, 0.62, 0.14, 0.14, '#ffd95e', glowing ? 0.85 : 0.42, { roll: -0.45, yaw: 0.28 });
  }
}

export const HARVEST_MODEL: BossModelDef = {
  id: 'harvest',
  species: 'scarecrow',
  proportions: PROPORTIONS,
  // Pistol sits neatly on off-hand (hidden during reap) so curved scythe owns weaponSocketR with zero overlap!
  weaponMount: {
    bone: 'weaponSocketL',
    offset: [0.08, 0.02, 0],
    scale: 0.54,
    hideDuringSkills: ['reap'],
  },
  poseHook(rig, state) {
    if (state.deathProgress > 0.01) return;
    const b = rig.bones;
    const t = state.time;
    const reap = /reap/i.test(state.skill);
    const w = state.windup;
    const snap = state.castSnap;
    const rec = state.recover;

    // Gentle scarecrow hat bob
    b.hatSocket.rotation.x = Math.sin(t * 2.4) * 0.04 * (state.quiet ? 0.35 : 1);
    b.hatSocket.rotation.z = -0.05 + state.moveSpeed * 0.06;

    if (reap && (w > 0 || snap > 0 || rec > 0)) {
      // Dramatic sweeping scythe harvest: coil far right & raise high -> explosive horizontal cleave across front!
      const sweepBack = w * 1.15;
      const cleave = snap * 1.65 + rec * 0.45;
      b.spine.rotation.y += -0.35 * sweepBack + 0.48 * cleave;
      b.torso.rotation.y += -0.45 * sweepBack + 0.72 * cleave;
      b.torso.rotation.z += 0.18 * w - 0.34 * snap;
      b.head.rotation.y += 0.32 * sweepBack - 0.30 * cleave;
      // Right scythe arm sweeps wide out-right on windup, then slashes across front-left on castSnap
      b.shoulderR.rotation.set(0.45 * w + 0.22 * snap, -0.55 * w + 0.75 * cleave, 0.65 * w - 0.45 * snap);
      b.upperArmR.rotation.set(0.35 * w - 0.25 * snap, -0.45 * w + 0.65 * cleave, 0.75 * w + 0.55 * snap);
      b.forearmR.rotation.set(0, 0.25 * cleave, 0.22 + 0.35 * (1 - snap));
      b.handR.rotation.set(-0.35 * w + 0.55 * cleave, 0.25 * cleave, -0.45 * snap);
      // Left arm counterbalances
      b.shoulderL.rotation.set(-0.42 * w - 0.28 * snap, 0.35 * w - 0.45 * snap, 0.25 * w);
      b.jaw.rotation.z = -Math.min(0.65, 0.42 * w + 0.62 * snap);
    } else {
      // Ready stance: hold scythe upright-angled clearly outside right flank
      b.shoulderR.rotation.x += 0.24;
      b.upperArmR.rotation.z += 0.36;
      b.forearmR.rotation.z += 0.52;
      b.handR.rotation.z -= 0.28;
    }
  },
  build(raw, state) {
    const b = scaledBuilder(raw);
    const p2 = state.phase2;
    const reapGlow = /reap/i.test(state.skill) && (state.windup > 0.2 || state.castSnap > 0.1);

    // === PELVIS & LOWER OVERALLS ===
    b.part('pelvis', 'plushRound', 0, 0.04, 0, 0.96, 0.56, 1.06, BURLAP_DEEP);
    // Neat golden straw tufts peeking cleanly from lower trouser hem (NEVER jammed into shoulders!)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const sx = Math.cos(a) * 0.44;
      const sz = Math.sin(a) * 0.48;
      b.capsule('pelvis', sx, -0.06, sz, sx * 1.18, -0.24, sz * 1.18, 0.032, i % 2 === 0 ? WHEAT_GOLD : HAT_STRAW);
    }

    // === SPINE & TORSO (Forest-Teal Knit Shirt + Burlap-Ochre Overalls) ===
    b.part('spine', 'plushRound', 0, 0.04, 0, 0.98, 0.46, 1.08, BURLAP);
    // Upper torso base: forest-teal knit shirt cleanly visible under straps and collar
    b.part('torso', 'plushCanopy', 0, 0.04, 0, 1.04, 0.96, 1.14, SHIRT_TEAL);
    // Burlap overalls lower body & front bib — top edge strictly at ly = 0.32 (well below neck.y = 0.52!)
    b.part('torso', 'plushRound', 0.02, -0.10, 0, 1.06, 0.72, 1.16, BURLAP);
    b.part('torso', 'plushPanel', 0.44, 0.04, 0, 0.24, 0.54, 0.72, BURLAP_LIGHT);
    // Horizontal cream hem stitch along bib top (ly = 0.30, massive clearance below beak!)
    b.stitch('torso', 0.54, 0.30, -0.34, 0.54, 0.30, 0.34, 0.026, HAT_STITCH);
    b.stitch('torso', 0.54, -0.20, -0.36, 0.54, -0.20, 0.36, 0.024, HAT_STITCH);

    // Rust-red overalls shoulder straps + oversized wooden X-buttons
    for (const s of [-1, 1] as const) {
      b.capsule('torso', 0.42, 0.24, s * 0.28, 0.12, 0.42, s * 0.38, 0.068, PATCH_RUST);
      b.capsule('torso', 0.12, 0.42, s * 0.38, -0.34, 0.24, s * 0.34, 0.064, PATCH_RUST);
      // Oversized wooden button
      b.part('torso', 'plushHorizontalDrum', 0.55, 0.24, s * 0.27, 0.16, 0.16, 0.07, WOOD_BTN, { yaw: Math.PI * 0.5 });
      b.stitch('torso', 0.59, 0.28, s * 0.27 - 0.03, 0.59, 0.20, s * 0.27 + 0.03, 0.022, WOOD_THREAD);
      b.stitch('torso', 0.59, 0.28, s * 0.27 + 0.03, 0.59, 0.20, s * 0.27 - 0.03, 0.022, WOOD_THREAD);
    }

    // Embroidered tied bundle of 3 golden wheat stalks + red bow on overalls bib center
    for (const s of [-1, 0, 1] as const) {
      b.capsule('torso', 0.56, -0.08, s * 0.02, 0.56, 0.14, s * 0.11, 0.022, WHEAT_GOLD);
      b.part('torso', 'plushRound', 0.57, 0.15, s * 0.12, 0.05, 0.10, 0.06, WHEAT_TIP, { pitch: -s * 0.32 });
    }
    b.part('torso', 'round', 0.58, -0.05, 0, 0.06, 0.07, 0.14, HAT_BAND);
    // Stitched rust-red square patch on lower-left bib (-Z)
    b.part('torso', 'plushPanel', 0.54, -0.08, -0.24, 0.06, 0.20, 0.20, PATCH_RUST, { yaw: 0.24, pitch: 0.12 });
    b.stitch('torso', 0.57, 0.01, -0.15, 0.55, 0.01, -0.33, 0.02, HAT_STITCH);
    b.stitch('torso', 0.57, -0.17, -0.15, 0.55, -0.17, -0.33, 0.02, HAT_STITCH);

    // === NECK & FLUFFY HONEY-OCHRE DUCK HEAD ===
    b.part('neck', 'plushRound', 0, 0.14, 0, 0.62, 0.42, 0.68, FEATHER_LIGHT);
    // Warm honey-ochre plush head + fluffy cheek tufts
    b.part('head', 'heroFur', 0, 0.02, 0, 1.02, 0.94, 1.12, FEATHER);
    for (const s of [-1, 1] as const) {
      // Fluffy feathered jowls
      b.part('head', 'cheekFur', 0.08, -0.14, s * 0.46, 0.46, 0.40, 0.36, FEATHER_LIGHT);
      // Iconic round rosy-tan felt cheek puffs beside the beak
      b.part('head', 'plushRound', 0.38, -0.14, s * 0.30, 0.26, 0.24, 0.26, CHEEK_PUFF);
      // Glossy button eyes + fierce furrowed dark-brown eyebrows
      b.eye('head', 0.46, 0.07, s * 0.24, 0.105, EYE_INK, '#fff6df', p2, '#ff6a2b');
      b.part(
        'head',
        'plushPanel',
        0.48,
        0.21,
        s * 0.24,
        0.10,
        0.08,
        0.28,
        BROW_DARK,
        { yaw: -s * 0.24, pitch: -s * 0.32 },
      );
    }

    // Thick stitched two-tone orange duck beak (upper on head, lower on jaw)
    b.part('head', 'plushRound', 0.56, -0.08, 0, 0.46, 0.18, 0.46, BEAK_TOP);
    b.stitch('head', 0.74, -0.11, -0.16, 0.74, -0.11, 0.16, 0.022, HAT_STITCH);
    b.part('jaw', 'plushRound', 0.14, -0.02, 0, 0.38, 0.13, 0.38, BEAK_LOW);
    b.part('jaw', 'round', 0.12, 0.03, 0, 0.22, 0.06, 0.20, BEAK_TONGUE);

    // Floppy stitched patchwork scarecrow hat on hatSocket
    buildScarecrowHat(b, p2);

    // === ARMS (Forest-Teal Sleeves + Yellow Blanket-Stitches + Neat Straw Wrist Tufts) ===
    for (const s of [-1, 1] as const) {
      const sh = s < 0 ? 'shoulderL' : 'shoulderR';
      const ua = s < 0 ? 'upperArmL' : 'upperArmR';
      const fa = s < 0 ? 'forearmL' : 'forearmR';
      const hd = s < 0 ? 'handL' : 'handR';

      b.part(sh, 'plushRound', 0, 0, 0, 0.36, 0.36, 0.36, SHIRT_TEAL);
      b.capsule(ua, 0, -0.02, 0, 0, -BASE_PROPS.upperArmLen, 0, 0.16, SHIRT_TEAL, 'plushRound');
      // Yellow blanket-stitch accent down outer sleeve
      b.stitch(ua, 0.04, -0.06, s * 0.15, 0.04, -BASE_PROPS.upperArmLen + 0.04, s * 0.15, 0.024, SHIRT_STITCH);

      b.capsule(fa, 0, 0, 0, 0, -BASE_PROPS.forearmLen, 0, 0.14, SHIRT_DEEP, 'plushRound');
      // Neat golden straw tufts peeking cleanly from wrist cuff
      for (let k = -1; k <= 1; k++) {
        b.capsule(
          fa,
          k * 0.06,
          -BASE_PROPS.forearmLen + 0.04,
          s * 0.06,
          k * 0.11,
          -BASE_PROPS.forearmLen - 0.10,
          s * 0.13,
          0.022,
          WHEAT_GOLD,
        );
      }
      // Honey-ochre plush wing-hand
      b.part(hd, 'plushRound', 0.08, -0.02, 0, 0.26, 0.20, 0.22, FEATHER);
    }

    // Curved Harvest Scythe cleanly mounted to weaponSocketR
    buildHarvestScythe(b, reapGlow, p2);

    // === BACK WHEAT SHEAF (Mounted squarely on backProp, zero shoulder clipping!) ===
    for (let i = -2; i <= 2; i++) {
      const zOff = i * 0.085;
      const tilt = i * 0.07;
      b.capsule('backProp', -0.08, -0.34, zOff * 0.65, -0.14, 0.38, zOff + tilt, 0.042, i % 2 === 0 ? WHEAT_GOLD : HAT_STRAW);
      b.part('backProp', 'plushRound', -0.15, 0.42, zOff + tilt, 0.11, 0.18, 0.10, WHEAT_TIP);
    }
    // Terracotta binding tie cinching the wheat sheaf cleanly at center
    b.part('backProp', 'plushDrum', -0.10, 0.0, 0, 0.18, 0.12, 0.44, HAT_BAND, { pitch: Math.PI * 0.5 });

    // === LEGS & WEBBED FEET ===
    for (const s of [-1, 1] as const) {
      const th = s < 0 ? 'thighL' : 'thighR';
      const sh = s < 0 ? 'shinL' : 'shinR';
      const ft = s < 0 ? 'footL' : 'footR';
      b.capsule(th, 0, 0, 0, 0, -BASE_PROPS.thighLen, 0, 0.145, BURLAP_DEEP, 'plushRound');
      b.capsule(sh, 0, 0, 0, 0, -BASE_PROPS.shinLen, 0, 0.095, FEATHER_DEEP, 'plushRound');
      b.part(ft, 'plushRound', 0.12, 0.04, 0, 0.44, 0.14, 0.30, BEAK_TOP);
    }

    // === TAIL FEATHERS ===
    b.featherFan('tail0', [0, 0, 0], 3, 0.34, 0.14, 0.08, 0.35, 0.12, FEATHER, FEATHER_LIGHT, { yaw: Math.PI, roll: 0.25 });
  },
};

registerBossModel(HARVEST_MODEL);
