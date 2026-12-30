import { registerBossModel } from '../registry';
import type { BossModelDef, BossPartBuilder, BossProportions } from '../types';

const S = 1.24;
const scaleV = (v: readonly [number, number, number]): readonly [number, number, number] => [v[0] * S, v[1] * S, v[2] * S];

const BASE_PROPS = {
  pelvisY: 0.48,
  spineLen: 0.22,
  torsoLen: 0.34,
  torsoLength: 1.04,
  torsoHeight: 0.98,
  torsoWidth: 1.16,
  neckOffset: [0.06, 0.52, 0] as const,
  headOffset: [0.04, 0.46, 0] as const,
  jawOffset: [0.40, -0.15, 0] as const,
  hatOffset: [0.00, 0.46, 0] as const,
  shoulderOffset: [0.04, 0.30, 0.66] as const,
  upperArmLen: 0.38,
  forearmLen: 0.34,
  handLen: 0.16,
  hipOffset: [0.02, -0.04, 0.34] as const,
  thighLen: 0.26,
  shinLen: 0.24,
  tailOffset: [-0.52, -0.02, 0] as const,
  tailSegLen: 0.16,
  capeOffset: [-0.46, 0.34, 0] as const,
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
  capeOffset: scaleV(BASE_PROPS.capeOffset),
  weaponHand: 'right',
  hasJaw: true,
  hasTail: true,
  hasWings: false,
  hasCape: true,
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

// Concept-art palette from plush-avatar-blackSail.webp
const NAVY_PLUSH = '#1A2438';
const NAVY_COAT = '#182238';
const NAVY_DEEP = '#111829';
const FACE_CREAM = '#F5EEDB';
const FACE_SHADE = '#E5DAC2';
const BEAK_ORANGE = '#F28D28';
const BEAK_LOW = '#DC741C';
const BEAK_STITCH = '#F8CB7A';
const BROW_BROWN = '#4E3422';
const EYE_INK = '#161110';
const PATCH_BLACK = '#14161D';
const PATCH_STRAP = '#2E231D';

const GOLD_PIPE = '#F2B438';
const GOLD_BRIGHT = '#FFD15A';
const GOLD_DEEP = '#C99026';
const HAT_STITCH = '#3A4663';

// Colorful plush shoulder parrot palette
const PARROT_RED = '#E83E36';
const PARROT_TEAL = '#25A38C';
const PARROT_WING = '#1C8572';
const PARROT_BEAK = '#F6B934';
const BOOT_DARK = '#241D20';

function buildTricorneHat(b: BossPartBuilder, p2: boolean): void {
  // Sized cleanly (max lateral span <= 1.44, seated high on head) so it NEVER clips the parrot on shoulderL!
  // Broad upturned midnight-navy brim base
  b.part('hatSocket', 'plushRound', 0.02, 0.04, 0, 1.18, 0.22, 1.38, NAVY_PLUSH);
  // Thick golden-yellow rolled brim piping around front & sides
  for (let i = -3; i <= 3; i++) {
    const a = (i / 3) * 1.25;
    const bx = Math.cos(a) * 0.58;
    const bz = Math.sin(a) * 0.68;
    b.part('hatSocket', 'round', bx, 0.01, bz, 0.14, 0.09, 0.16, GOLD_PIPE);
  }
  // Upturned tricorne crown + twin folded side-lobes with gold piping trim
  b.part('hatSocket', 'plushCanopy', -0.02, 0.26, 0, 0.94, 0.52, 1.06, NAVY_PLUSH);
  for (const s of [-1, 1] as const) {
    b.part('hatSocket', 'plushRound', 0.02, 0.20, s * 0.46, 0.72, 0.34, 0.30, NAVY_DEEP, { pitch: -s * 0.26 });
    b.capsule('hatSocket', 0.36, 0.10, s * 0.44, 0.02, 0.14, s * 0.66, 0.042, GOLD_PIPE);
    b.capsule('hatSocket', 0.02, 0.14, s * 0.66, -0.34, 0.18, s * 0.46, 0.038, GOLD_PIPE);
  }
  // Crown seam stitch bumps along top ridge
  for (let k = -2; k <= 2; k++) {
    b.part('hatSocket', 'round', -0.02, 0.51, k * 0.16, 0.06, 0.05, 0.07, HAT_STITCH);
  }

  // Iconic central golden plush pirate medallion (yellow disc with twin dark oval holes + tiny crossed bones accent!)
  b.part('hatSocket', 'plushHorizontalDrum', 0.48, 0.27, 0, 0.30, 0.30, 0.10, GOLD_BRIGHT, { yaw: Math.PI * 0.5 });
  for (const s of [-1, 1] as const) {
    b.part('hatSocket', 'round', 0.54, 0.28, s * 0.055, 0.04, 0.09, 0.045, NAVY_DEEP, undefined, { noTint: true });
    // Subtle crossed golden bone bars behind medallion
    b.capsule('hatSocket', 0.44, 0.16, -s * 0.18, 0.44, 0.38, s * 0.18, 0.020, GOLD_DEEP);
  }
  if (p2) {
    b.glow('hatSocket', 'round', 0.52, 0.27, 0, 0.32, 0.32, 0.14, '#ffd45a', 0.55);
  }
}

function buildPinnedGoldKey(b: BossPartBuilder): void {
  // Gold key pinned CLEANLY and FLUSH to the right coat lapel (torso, +Z) — NEVER floating detached!
  const kx = 0.51;
  const ky = 0.15;
  const kz = 0.32;
  // Circular golden key bow (pinned snugly with a brass tack)
  b.part('torso', 'plushHorizontalDrum', kx, ky + 0.08, kz, 0.16, 0.16, 0.06, GOLD_BRIGHT, { yaw: Math.PI * 0.5 - 0.32 });
  b.part('torso', 'round', kx + 0.03, ky + 0.08, kz + 0.01, 0.06, 0.06, 0.04, GOLD_DEEP);
  // Key shaft running flush down the lapel
  b.capsule('torso', kx, ky + 0.01, kz, kx - 0.01, ky - 0.16, kz + 0.01, 0.022, GOLD_PIPE);
  // Two crisp key teeth jutting cleanly along the lapel surface
  b.capsule('torso', kx - 0.01, ky - 0.14, kz + 0.01, kx + 0.01, ky - 0.14, kz - 0.08, 0.020, GOLD_BRIGHT);
  b.capsule('torso', kx - 0.01, ky - 0.08, kz + 0.01, kx + 0.01, ky - 0.08, kz - 0.06, 0.018, GOLD_BRIGHT);
}

function buildShoulderParrot(b: BossPartBuilder, time: number, startle: number, quiet: boolean): void {
  // Mounted DIRECTLY to shoulderL on top of the left gold epaulet (lz = -0.16 -> total Z = -0.82,
  // completely outside hat brim edge 0.70 so ZERO hat-brim clipping even when head turns!).
  const excited = Math.max(0, Math.min(1, startle));
  const hop = quiet ? excited * 0.04 : Math.abs(Math.sin(time * (excited > 0.05 ? 18 : 3.2))) * (0.02 + 0.12 * excited);
  const flap = quiet ? excited * 0.25 : Math.sin(time * (excited > 0.05 ? 24 : 4.2)) * (0.08 + 0.65 * excited);
  const px = 0.04;
  const py = 0.26 + hop;
  const pz = -0.16;

  // Little golden claws gripping the epaulet firmly when resting
  for (const s of [-1, 1] as const) {
    b.capsule('shoulderL', px + 0.04, 0.19, pz + s * 0.05, px + 0.08, 0.17, pz + s * 0.06, 0.018, PARROT_BEAK);
  }
  // Teal plush parrot torso
  b.part('shoulderL', 'plushCanopy', px, py + 0.04, pz, 0.24, 0.28, 0.22, PARROT_TEAL, { roll: -0.12 + excited * 0.16 });
  // Scarlet-red plush parrot head + tiny crest tuft
  b.part('shoulderL', 'plushRound', px + 0.03, py + 0.22, pz, 0.23, 0.22, 0.22, PARROT_RED);
  b.part('shoulderL', 'plushRound', px - 0.04, py + 0.34, pz, 0.08, 0.10, 0.06, PARROT_RED, { roll: -0.45 });
  // Cute yellow hooked mini-beak facing forward-slightly-outward
  b.part('shoulderL', 'plushRound', px + 0.15, py + 0.20, pz - 0.02, 0.12, 0.09, 0.09, PARROT_BEAK, { roll: -0.22 });
  // Tiny bright black button eyes on both sides of parrot head
  for (const s of [-1, 1] as const) {
    b.part('shoulderL', 'round', px + 0.09, py + 0.24, pz + s * 0.10, 0.05, 0.05, 0.05, EYE_INK, undefined, { noTint: true });
  }
  // Flapping teal mini-wings reacting live to custom.parrotStartle!
  for (const s of [-1, 1] as const) {
    b.part(
      'shoulderL',
      'plushRound',
      px - 0.02,
      py + 0.06 + Math.max(0, flap) * 0.08,
      pz + s * (0.12 + Math.abs(flap) * 0.05),
      0.16,
      0.20,
      0.08,
      PARROT_WING,
      { pitch: s * (0.22 + flap) },
    );
  }
  // Short teal+gold parrot tail dipping cleanly behind the epaulet
  b.capsule('shoulderL', px - 0.08, py - 0.02, pz, px - 0.20, py - 0.14, pz, 0.038, PARROT_TEAL);
}

export const BLACK_SAIL_MODEL: BossModelDef = {
  id: 'blackSail',
  species: 'maritime',
  proportions: PROPORTIONS,
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.08, 0.02, 0],
    scale: 0.58,
  },
  poseHook(rig, state) {
    if (state.deathProgress > 0.01) return;
    const b = rig.bones;
    const skill = state.skill;
    const w = state.windup;
    const snap = state.castSnap;
    const hold = state.activeHold;
    const startle = state.custom.parrotStartle;

    // Subtle shoulder reaction when parrot is startled!
    if (startle > 0.05) {
      b.shoulderL.rotation.z += 0.10 * startle;
      b.head.rotation.y += 0.16 * startle;
    }

    if (/surf|highTide/i.test(skill) && (w > 0 || snap > 0 || hold > 0)) {
      // Sweeping captain's wave-command flourish
      const wave = Math.max(snap, hold);
      b.torso.rotation.y += -0.28 * w + 0.42 * wave;
      b.shoulderL.rotation.set(-0.55 * w - 0.25 * wave, 0.25 * w, 0.72 * w + 0.45 * wave);
      b.upperArmL.rotation.z += 0.85 * w + 0.55 * wave;
      b.jaw.rotation.z = -Math.min(0.62, 0.48 * Math.max(w, wave));
      b.cape.rotation.z += 0.35 * wave;
    } else if (/dropAnchor/i.test(skill) && (w > 0 || snap > 0)) {
      // Heavy overhead heave & slam
      b.torso.rotation.z += 0.28 * w - 0.42 * snap;
      b.upperArmL.rotation.z += 1.15 * w - 0.65 * snap;
      b.upperArmR.rotation.z += 0.95 * w - 0.55 * snap;
      b.jaw.rotation.z = -Math.min(0.66, 0.55 * Math.max(w, snap));
    } else if (/summon/i.test(skill) && (w > 0 || snap > 0)) {
      // Captain's rally cry ("船长号令"): proud chest, shouting beak, raising blunderbuss!
      b.torso.rotation.z += 0.22 * w;
      b.head.rotation.z += 0.24 * w;
      b.jaw.rotation.z = -Math.min(0.70, 0.66 * Math.max(w, snap));
      b.upperArmR.rotation.z += 0.95 * w + 0.35 * snap;
    } else {
      // Ready pirate captain stance
      b.upperArmR.rotation.z += 0.42 + state.kick * 0.32;
      b.forearmR.rotation.z += 0.46;
      b.upperArmL.rotation.z += 0.16;
      b.forearmL.rotation.z += 0.38;
    }
  },
  build(raw, state) {
    const b = scaledBuilder(raw);
    const p2 = state.phase2;
    const parrotExcited = Math.max(
      state.custom.parrotStartle,
      /summon|surf|highTide/i.test(state.skill) ? Math.max(state.windup, state.castSnap) * 0.85 : 0,
    );

    // === PELVIS & PIRATE COAT SKIRT ===
    b.part('pelvis', 'plushRound', 0, 0.04, 0, 0.98, 0.56, 1.06, NAVY_DEEP);
    b.part('pelvis', 'plushDrum', 0, 0.18, 0, 1.02, 0.11, 1.10, GOLD_DEEP);
    b.part('pelvis', 'plushPanel', 0.50, 0.18, 0, 0.08, 0.15, 0.22, GOLD_BRIGHT);

    // === SPINE & TORSO (Tailored Double-Breasted Gold-Piped Midnight-Navy Pirate Coat) ===
    b.part('spine', 'plushRound', 0, 0.04, 0, 0.98, 0.46, 1.08, NAVY_COAT);
    b.part('torso', 'plushCanopy', 0, 0.04, 0, 1.04, 0.96, 1.14, NAVY_COAT);

    // Gold-piped standing pirate collar (top strictly <= neck.y - 0.10 = 0.42 — ZERO beak clipping!)
    b.part('torso', 'plushDrum', 0.04, 0.36, 0, 0.78, 0.14, 0.84, NAVY_DEEP);
    for (const s of [-1, 1] as const) {
      b.capsule('torso', 0.38, 0.41, s * 0.24, 0.04, 0.41, s * 0.42, 0.032, GOLD_PIPE);
      b.capsule('torso', 0.04, 0.41, s * 0.42, -0.34, 0.40, 0, 0.028, GOLD_PIPE);
    }

    // Double-breasted front lapel flap with thick golden piping & 4 domed brass buttons
    b.part('torso', 'plushPanel', 0.45, 0.02, 0, 0.20, 0.62, 0.70, NAVY_DEEP);
    b.capsule('torso', 0.54, 0.34, -0.28, 0.54, 0.16, 0.24, 0.030, GOLD_PIPE);
    b.capsule('torso', 0.54, 0.16, 0.24, 0.52, -0.30, 0.22, 0.028, GOLD_PIPE);
    for (const by of [0.06, -0.14]) {
      for (const bz of [-0.14, 0.14]) {
        b.part('torso', 'round', 0.55, by, bz, 0.095, 0.095, 0.08, GOLD_BRIGHT);
      }
    }

    // Gold key pinned CLEANLY to right lapel (+Z) — ZERO floating!
    buildPinnedGoldKey(b);

    // === BILLOWING GOLD-TRIMMED PIRATE COAT TAILS ON CAPE BONES ===
    b.part('cape', 'plushPanel', -0.06, -0.34, 0, 0.12, 0.74, 0.78, NAVY_COAT, { roll: 0.14 });
    b.part('cape', 'plushPanel', -0.08, -0.68, 0, 0.10, 0.08, 0.82, GOLD_PIPE, { roll: 0.14 });
    for (const s of [-1, 1] as const) {
      const cb = s < 0 ? 'capeL' : 'capeR';
      b.part(cb, 'plushPanel', -0.04, -0.32, s * 0.04, 0.10, 0.66, 0.28, NAVY_DEEP, { yaw: -s * 0.24, roll: 0.16 });
      b.capsule(cb, -0.04, 0.0, s * 0.14, -0.08, -0.62, s * 0.16, 0.024, GOLD_PIPE);
    }

    // === NECK & MIDNIGHT-NAVY PLUSH PIRATE DUCK HEAD WITH HEART-SHAPED CREAM MASK ===
    b.part('neck', 'plushRound', 0, 0.14, 0, 0.62, 0.42, 0.68, NAVY_PLUSH);
    // Deep midnight-navy cranium + fluffy navy side jowls
    b.part('head', 'heroFur', 0, 0.02, 0, 1.02, 0.94, 1.10, NAVY_PLUSH);
    for (const s of [-1, 1] as const) {
      b.part('head', 'cheekFur', 0.02, -0.10, s * 0.48, 0.42, 0.38, 0.34, NAVY_PLUSH);
    }
    // Crisp heart-shaped cream-white facial mask framing both eyes, cheeks & chin!
    for (const s of [-1, 1] as const) {
      b.part('head', 'plushRound', 0.30, 0.07, s * 0.20, 0.48, 0.44, 0.42, FACE_CREAM);
    }
    b.part('head', 'plushRound', 0.34, -0.14, 0, 0.48, 0.42, 0.68, FACE_CREAM);
    b.part('head', 'plushRound', 0.30, -0.26, 0, 0.42, 0.26, 0.56, FACE_SHADE);

    // Furrowed thick dark-brown eyebrows meeting in a fierce pirate scowl
    for (const s of [-1, 1] as const) {
      b.part(
        'head',
        'plushPanel',
        0.52,
        0.22,
        s * 0.22,
        0.09,
        0.085,
        0.30,
        BROW_BROWN,
        { yaw: -s * 0.22, pitch: -s * 0.26 },
      );
    }

    // LEFT EYE (-Z): Bright glossy dark button eye with warm catchlight (flares fiery gold/red in P2)
    b.eye('head', 0.49, 0.06, -0.23, 0.115, EYE_INK, '#fff8ea', p2, '#ff4536');

    // RIGHT EYE (+Z): Stitched matte-black pirate eyepatch + diagonal leather strap!
    b.part('head', 'plushHorizontalDrum', 0.50, 0.06, 0.23, 0.27, 0.24, 0.09, PATCH_BLACK, { yaw: Math.PI * 0.5 - 0.26 });
    b.capsule('head', 0.48, 0.12, 0.34, 0.20, 0.24, 0.50, 0.024, PATCH_STRAP);
    b.capsule('head', 0.52, 0.14, 0.14, 0.46, 0.28, -0.06, 0.022, PATCH_STRAP);

    // Plump stitched bright-orange pirate duck beak (upper on head, lower on articulated jaw)
    b.part('head', 'plushRound', 0.56, -0.08, 0, 0.46, 0.19, 0.44, BEAK_ORANGE);
    b.stitch('head', 0.72, -0.11, -0.15, 0.72, -0.11, 0.15, 0.022, BEAK_STITCH);
    b.part('jaw', 'plushRound', 0.14, -0.02, 0, 0.38, 0.13, 0.36, BEAK_LOW);

    // Broad gold-piped pirate tricorne hat on hatSocket
    buildTricorneHat(b, p2);

    // === ARMS (Navy Gold-Cuffed Sleeves + Gold Fringed Epaulets + SHOULDER PARROT ON shoulderL!) ===
    for (const s of [-1, 1] as const) {
      const sh = s < 0 ? 'shoulderL' : 'shoulderR';
      const ua = s < 0 ? 'upperArmL' : 'upperArmR';
      const fa = s < 0 ? 'forearmL' : 'forearmR';
      const hd = s < 0 ? 'handL' : 'handR';

      b.part(sh, 'plushRound', 0, 0, 0, 0.36, 0.36, 0.36, NAVY_COAT);
      // Gold fringed epaulet pad on both shoulders
      b.part(sh, 'plushPanel', 0, 0.15, s * 0.04, 0.38, 0.09, 0.34, GOLD_PIPE, { pitch: s * 0.18 });
      b.part(sh, 'round', 0, 0.19, -s * 0.04, 0.09, 0.07, 0.09, GOLD_BRIGHT);
      for (let i = -2; i <= 2; i++) {
        b.capsule(sh, i * 0.075, 0.12, s * 0.18, i * 0.075, -0.04, s * 0.22, 0.024, GOLD_PIPE);
      }

      b.capsule(ua, 0, -0.02, 0, 0, -BASE_PROPS.upperArmLen, 0, 0.16, NAVY_COAT, 'plushRound');
      b.capsule(fa, 0, 0, 0, 0, -BASE_PROPS.forearmLen, 0, 0.145, NAVY_DEEP, 'plushRound');
      // Folded gold-trimmed pirate coat cuff
      b.part(fa, 'plushDrum', 0, -BASE_PROPS.forearmLen + 0.08, 0, 0.33, 0.07, 0.33, GOLD_PIPE);
      b.part(hd, 'plushRound', 0.08, -0.02, 0, 0.26, 0.20, 0.22, NAVY_PLUSH);
    }

    // Articulated colorful plush scarlet+teal pirate parrot perched SOLIDLY on shoulderL gold epaulet!
    buildShoulderParrot(b, state.time, parrotExcited, state.quiet);

    // === LEGS & BUCKLED PIRATE BOOTS ===
    for (const s of [-1, 1] as const) {
      const th = s < 0 ? 'thighL' : 'thighR';
      const sh = s < 0 ? 'shinL' : 'shinR';
      const ft = s < 0 ? 'footL' : 'footR';
      b.capsule(th, 0, 0, 0, 0, -BASE_PROPS.thighLen, 0, 0.145, NAVY_DEEP, 'plushRound');
      b.capsule(sh, 0, 0, 0, 0, -BASE_PROPS.shinLen, 0, 0.12, BOOT_DARK, 'plushRound');
      b.part(ft, 'plushRound', 0.12, 0.05, 0, 0.45, 0.16, 0.31, BOOT_DARK);
      b.part(ft, 'plushPanel', 0.20, 0.11, 0, 0.09, 0.07, 0.15, GOLD_BRIGHT);
    }

    // === NAVY TAIL FEATHERS ===
    b.featherFan('tail0', [0, 0, 0], 3, 0.30, 0.13, 0.08, 0.30, 0.10, NAVY_PLUSH, NAVY_DEEP, { yaw: Math.PI, roll: 0.20 });
  },
};

registerBossModel(BLACK_SAIL_MODEL);
