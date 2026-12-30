import type { Enemy } from '../../game';
import { registerBossModel } from '../registry';
import type { BossActionState, BossModelDef, BossPartBuilder, BossRigInstance } from '../types';

const PAL = {
  feather: '#F2F6FA',
  featherShade: '#DCE7F2',
  cheek: '#E9F2FA',
  brow: '#2B313B',
  eye: '#171C24',
  eyeRim: '#7AD4F2',
  beak: '#F29A2E',
  beakLow: '#DA8020',
  beakMouth: '#BC623A',
  cap: '#254C7D',
  capDeep: '#1A385E',
  capBrim: '#162D4C',
  coat: '#234B7A',
  coatDeep: '#19375C',
  belt: '#182C46',
  fleece: '#F0F5FA',
  fleeceShade: '#DFEBF4',
  silver: '#CFDCE8',
  silverDark: '#8EA5BA',
  crystal: '#67D8FA',
  crystalCore: '#B8F4FF',
  crystalDeep: '#3A9ED6',
  boot: '#243448',
  foot: '#E48D2B',
  snowWhite: '#F7FBFF',
};

const HALF_PI = Math.PI * 0.5;

/** Stamp a faceted 8-face ice crystal (two mirrored square pyramids) along a bone-local direction. */
function stampCrystalShard(
  b: BossPartBuilder,
  bone: 'hatSocket' | 'torso' | 'handL' | 'weaponSocketL' | 'cape',
  lx: number,
  ly: number,
  lz: number,
  width: number,
  height: number,
  pitch: number,
  roll: number,
  yaw: number,
  glowAlpha: number,
): void {
  const halfH = height * 0.5;
  b.part(bone, 'squarePyramid', lx, ly, lz, width, height, width, PAL.crystal, { yaw, pitch, roll }, { noTint: true });
  b.glow(bone, 'squarePyramid', lx, ly, lz, width * 0.72, height * 0.88, width * 0.72, PAL.crystalCore, glowAlpha, { yaw, pitch, roll });
  // Lower facet cap for diamond-cut profile.
  b.part(
    bone,
    'squarePyramid',
    lx + Math.sin(roll) * halfH * 0.52,
    ly - Math.cos(roll) * Math.cos(pitch) * halfH * 0.52,
    lz - Math.sin(pitch) * halfH * 0.52,
    width * 0.92,
    height * 0.48,
    width * 0.92,
    PAL.crystalDeep,
    { yaw, pitch: pitch + Math.PI, roll: -roll },
    { noTint: true },
  );
}

/** Crisp 6-point plush snowflake mounted VERTICALLY on the FRONT (+X) of the marshal cap. */
function buildFrontSnowflake(b: BossPartBuilder, cx: number, cy: number, cz: number, radius: number, glowAmt: number): void {
  const thick = 0.022;
  // 3 crossing diameter bars lying strictly in the vertical YZ plane (facing +X forward).
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const dy = Math.cos(a) * radius;
    const dz = Math.sin(a) * radius;
    b.capsule('hatSocket', cx, cy - dy, cz - dz, cx, cy + dy, cz + dz, thick, PAL.snowWhite, 'smooth', { noTint: true });

    // Little V-chevrons on both ends of each arm (6 tips total).
    for (const dir of [-1, 1] as const) {
      const tipY = cy + dir * dy * 0.66;
      const tipZ = cz + dir * dz * 0.66;
      for (const s of [-1, 1] as const) {
        const ba = a + s * 0.68;
        const by = tipY + dir * Math.cos(ba) * radius * 0.34;
        const bz = tipZ + dir * Math.sin(ba) * radius * 0.34;
        b.capsule('hatSocket', cx + 0.005, tipY, tipZ, cx + 0.005, by, bz, thick * 0.78, PAL.snowWhite, 'smooth', { noTint: true });
      }
    }
  }
  b.part('hatSocket', 'round', cx + 0.01, cy, cz, 0.055, 0.09, 0.09, PAL.snowWhite, undefined, { noTint: true });
  if (glowAmt > 0.05) {
    b.glow('hatSocket', 'round', cx + 0.02, cy, cz, 0.07, 0.16, 0.16, PAL.crystalCore, glowAmt * 0.65);
  }
}

export const FROST_MARSHAL_MODEL: BossModelDef = {
  id: 'frostMarshal',
  species: 'monarch',
  proportions: {
    pelvisY: 0.68,
    spineLen: 0.24,
    torsoLen: 0.36,
    torsoLength: 1.56,
    torsoHeight: 1.28,
    torsoWidth: 1.48,
    neckOffset: [0.06, 0.62, 0],
    headOffset: [0.04, 0.46, 0],
    jawOffset: [0.46, -0.13, 0],
    hatOffset: [0.00, 0.42, 0],
    shoulderOffset: [0.04, 0.30, 0.88],
    upperArmLen: 0.40,
    forearmLen: 0.36,
    handLen: 0.20,
    hipOffset: [0.02, -0.06, 0.38],
    thighLen: 0.34,
    shinLen: 0.32,
    capeOffset: [-0.74, 0.46, 0],
    weaponHand: 'right',
    hasCape: true,
    hasJaw: true,
    hasTail: false,
    hasWings: false,
  },
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.12, 0.04, 0],
    scale: 0.62,
  },

  poseHook(rig: BossRigInstance, state: BossActionState, _e: Enemy): void {
    if (state.deathProgress > 0.001) return;
    const b = rig.bones;
    const t = state.time;
    const move = state.moveSpeed;
    const cast = Math.max(state.windup, state.castSnap, state.custom.frostBrace);
    const qMul = state.quiet ? 0.35 : 1;

    // Articulated officer cape billows cleanly BACKWARD (-rotation.z) and flares OUTWARD on capeL/R.
    const cloakWave = Math.sin(t * 3.8 + state.walkPhase * 0.5) * (0.07 + 0.14 * move) * qMul;
    b.cape.rotation.set(
      0,
      state.turnRate * 0.32,
      -(0.20 + 0.28 * move + 0.42 * cast + cloakWave),
    );
    b.capeL.rotation.set(0.22 + 0.34 * cast + Math.abs(cloakWave) * 0.6, 0.14 + 0.22 * cast, -0.10 - 0.16 * cast);
    b.capeR.rotation.set(-(0.22 + 0.34 * cast + Math.abs(cloakWave) * 0.6), -(0.14 + 0.22 * cast), -0.10 - 0.16 * cast);

    // Subtle heroic chest lift & head poise during iceBox channel.
    if (cast > 0.01) {
      b.torso.rotation.z += 0.12 * cast;
      b.head.rotation.z += 0.08 * cast;
    }

    // Right arm: crisp frostmp9 commander aim on weaponSocketR with recoil kick.
    const kick = state.kick;
    const shZ = rig.clearances.shoulderClearZ;
    rig.solveArmIK(
      1,
      0.72 - kick * 0.16 - cast * 0.10,
      1.18 + cast * 0.18 + Math.sin(state.walkPhase) * 0.04 * move,
      shZ + 0.10,
      0.92,
      { yaw: 0.04, pitch: 0, roll: 0.06 + kick * 0.24 + cast * 0.22 },
    );

    // Left arm: holds glacial command baton at left side, sweeping high forward during iceBox cast!
    const swingL = Math.sin(state.walkPhase) * 0.16 * move;
    rig.solveArmIK(
      -1,
      0.26 + swingL + cast * 0.72,
      1.02 + cast * 0.92,
      -(shZ + 0.18 + cast * 0.12),
      0.95,
      { yaw: -0.16 - cast * 0.18, pitch: 0.15 - cast * 0.25, roll: -0.25 + cast * 1.18 },
    );
  },

  build(b: BossPartBuilder, state: BossActionState, _e: Enemy): void {
    const p2 = state.phase2;
    const cast = Math.max(state.windup, state.castSnap, state.custom.frostBrace);
    const crystalGlow = 0.55 + (p2 ? 0.28 : 0) + cast * 0.32;

    // ---- 1. LOWER BODY, COAT SKIRT & LEGS ----
    b.part('pelvis', 'plushRound', -0.02, 0.04, 0, 1.32, 0.56, 1.34, PAL.coatDeep);
    // Flared winter greatcoat skirt hem with crisp white fleece trim.
    b.part('pelvis', 'plushDrum', -0.04, -0.10, 0, 1.38, 0.38, 1.40, PAL.coat);
    b.part('pelvis', 'plushDrum', -0.04, -0.27, 0, 1.44, 0.13, 1.46, PAL.fleece);

    // Legs & webbed arctic officer boots.
    for (const s of [-1, 1] as const) {
      const thigh = s < 0 ? 'thighL' : 'thighR';
      const shin = s < 0 ? 'shinL' : 'shinR';
      const foot = s < 0 ? 'footL' : 'footR';
      b.capsule(thigh, 0, 0, 0, 0, -0.34, 0, 0.16, PAL.coatDeep, 'plushRound');
      b.capsule(shin, 0, 0, 0, 0, -0.30, 0, 0.13, PAL.boot, 'plushRound');
      b.part(shin, 'plushDrum', 0, -0.06, 0, 0.29, 0.10, 0.29, PAL.fleece);
      // Planted orange plush webbed duck foot (bottom safely >= groundY).
      b.part(foot, 'plushRound', 0.12, 0.05, 0, 0.56, 0.16, 0.34, PAL.foot);
      b.part(foot, 'plushRound', 0.30, 0.04, s * 0.08, 0.22, 0.11, 0.14, PAL.foot);
      b.part(foot, 'plushRound', 0.30, 0.04, -s * 0.08, 0.22, 0.11, 0.14, PAL.foot);
    }

    // ---- 2. SPINE & FROST-BLUE OFFICER GREATCOAT TORSO ----
    b.part('spine', 'plushRound', 0, 0.06, 0, 1.38, 0.58, 1.36, PAL.coat);
    // Officer waist sash & silver buckle.
    b.part('spine', 'plushDrum', 0.02, 0.02, 0, 1.42, 0.18, 1.40, PAL.belt);
    b.part('spine', 'plushBlock', 0.70, 0.02, 0, 0.10, 0.22, 0.28, PAL.silver, undefined, { noTint: true });
    b.part('spine', 'plushBlock', 0.72, 0.02, 0, 0.08, 0.12, 0.16, PAL.coatDeep);

    // Sculpted greatcoat torso.
    b.part('torso', 'plushRound', 0, 0.02, 0, 1.52, 1.24, 1.46, PAL.coat);
    b.part('torso', 'plushRound', 0.18, 0.06, 0, 1.24, 1.02, 1.18, PAL.coatDeep);

    // Crisp vertical white fleece front coat-lapel trims framing the chest.
    for (const s of [-1, 1] as const) {
      b.capsule('torso', 0.68, 0.34, s * 0.16, 0.64, -0.46, s * 0.26, 0.065, PAL.fleece, 'plushRound');
      // Silver double-breasted officer buttons.
      b.part('torso', 'round', 0.73, 0.06, s * 0.27, 0.08, 0.09, 0.09, PAL.silver, undefined, { noTint: true });
      b.part('torso', 'round', 0.72, -0.18, s * 0.30, 0.08, 0.09, 0.09, PAL.silver, undefined, { noTint: true });
    }
    // Delicate white stitched snowflake star motifs on lower chest coat flanks.
    for (const s of [-1, 1] as const) {
      const sx = 0.56;
      const sy = -0.12;
      const sz = s * 0.50;
      b.stitch('torso', sx, sy - 0.10, sz, sx, sy + 0.10, sz, 0.022, PAL.snowWhite);
      b.stitch('torso', sx - 0.06, sy, sz - 0.08, sx + 0.06, sy, sz + 0.08, 0.022, PAL.snowWhite);
    }

    // ---- 3. FLUFFY WHITE FLEECE FUR COLLAR (strictly <= neck.y - 0.06; ZERO chin slabs!) ----
    const collarY = 0.44; // neckOffset[1] is 0.62 -> 0.18 clearance below neck pivot!
    const puffCount = 12;
    for (let i = 0; i < puffCount; i++) {
      const a = (i / puffCount) * Math.PI * 2;
      const px = Math.cos(a) * 0.58 + 0.04;
      const pz = Math.sin(a) * 0.64;
      // Front-center dips slightly lower to frame the glowing diamond brooch cleanly!
      const frontDip = Math.max(0, Math.cos(a)) * 0.07;
      const col = i % 2 === 0 ? PAL.fleece : PAL.fleeceShade;
      b.part('torso', 'heroFur', px, collarY - frontDip, pz, 0.34, 0.26, 0.34, col);
    }

    // Braided silver collar cords draping from the shoulders into the central brooch.
    for (const s of [-1, 1] as const) {
      b.capsule('torso', 0.50, 0.40, s * 0.44, 0.70, 0.31, s * 0.12, 0.042, PAL.silver, 'smooth', { noTint: true });
      // Twin flanking faceted cyan collar crystals on left & right fur edges.
      stampCrystalShard(b, 'torso', 0.48, 0.44, s * 0.48, 0.13, 0.24, s * 0.18, -0.12, 0, crystalGlow * 0.8);
    }

    // Central glowing cyan diamond chest brooch in sculpted silver wing bezel!
    b.part('torso', 'plushPanel', 0.72, 0.32, 0, 0.09, 0.24, 0.34, PAL.silver, undefined, { noTint: true });
    b.part('torso', 'plushPanel', 0.74, 0.32, -0.16, 0.07, 0.12, 0.14, PAL.silverDark, { pitch: 0.45 }, { noTint: true });
    b.part('torso', 'plushPanel', 0.74, 0.32, 0.16, 0.07, 0.12, 0.14, PAL.silverDark, { pitch: -0.45 }, { noTint: true });
    b.part('torso', 'squarePyramid', 0.77, 0.39, 0, 0.16, 0.19, 0.18, PAL.crystal, { roll: -0.12 }, { noTint: true });
    b.part('torso', 'squarePyramid', 0.77, 0.24, 0, 0.16, 0.19, 0.18, PAL.crystalDeep, { pitch: Math.PI, roll: 0.12 }, { noTint: true });
    b.glow('torso', 'round', 0.80, 0.32, 0, 0.12, 0.24, 0.20, PAL.crystalCore, crystalGlow);

    // ---- 4. ARTICULATED OFFICER CAPE (cape / capeL / capeR) ----
    // Center cloak hanging cleanly down (-Y) behind torso with white fleece trim & frost icicles.
    b.part('cape', 'plushPanel', -0.06, -0.52, 0, 0.14, 1.12, 1.08, PAL.coat);
    b.part('cape', 'plushPanel', -0.11, -0.54, 0, 0.08, 1.02, 0.96, PAL.coatDeep);
    // Crisp white fur bottom border & embroidered frost emblem on back of cloak.
    b.part('cape', 'plushPanel', -0.08, -1.08, 0, 0.18, 0.16, 1.16, PAL.fleece);
    b.stitch('cape', -0.15, -0.34, 0, -0.15, -0.74, 0, 0.028, PAL.snowWhite);
    b.stitch('cape', -0.15, -0.54, -0.22, -0.15, -0.54, 0.22, 0.028, PAL.snowWhite);
    // Glowing frost icicle tips along cloak hem (longer & brighter in Phase 2!).
    const icicleLen = p2 ? 0.34 : 0.20;
    for (let i = -2; i <= 2; i++) {
      const iz = i * 0.22;
      b.part('cape', 'squarePyramid', -0.10, -1.16 - icicleLen * 0.4, iz, 0.10, icicleLen, 0.10, PAL.crystal, { pitch: Math.PI }, { noTint: true });
      b.glow('cape', 'squarePyramid', -0.10, -1.16 - icicleLen * 0.4, iz, 0.07, icicleLen * 0.85, 0.07, PAL.crystalCore, crystalGlow * 0.75, { pitch: Math.PI });
    }
    // Left & right articulated cape wing-drapes with white fleece borders.
    for (const s of [-1, 1] as const) {
      const cb = s < 0 ? 'capeL' : 'capeR';
      b.part(cb, 'plushPanel', 0.02, -0.44, s * 0.06, 0.13, 0.96, 0.46, PAL.coat, { yaw: -s * 0.22 });
      b.part(cb, 'plushPanel', 0.06, -0.44, s * 0.26, 0.14, 0.98, 0.14, PAL.fleece, { yaw: -s * 0.22 });
      b.part(cb, 'plushPanel', 0.02, -0.92, s * 0.08, 0.15, 0.14, 0.50, PAL.fleece, { yaw: -s * 0.22 });
    }

    // ---- 5. NECK, SNOW-WHITE PLUSH HEAD, FIERCE BROWS & BEAK ----
    b.capsule('neck', 0, -0.08, 0, 0.02, 0.34, 0, 0.34, PAL.feather, 'plushRound');

    // Main snow-white plush duck head + fluffy cheek tufts.
    b.part('head', 'heroFur', 0, 0.02, 0, 1.14, 1.06, 1.16, PAL.feather);
    b.part('head', 'cheekFur', 0.14, -0.10, -0.46, 0.46, 0.40, 0.36, PAL.cheek);
    b.part('head', 'cheekFur', 0.14, -0.10, 0.46, 0.46, 0.40, 0.36, PAL.cheek);
    // Soft plush ear/temple tufts peeking under the cap sides.
    b.part('head', 'plushRound', -0.06, 0.04, -0.58, 0.28, 0.22, 0.22, PAL.featherShade);
    b.part('head', 'plushRound', -0.06, 0.04, 0.58, 0.28, 0.22, 0.22, PAL.featherShade);

    // Expressive dark button eyes with subtle ice-blue rim (glowing frost cyan in P2!).
    for (const s of [-1, 1] as const) {
      b.part('head', 'round', 0.44, 0.05, s * 0.27, 0.16, 0.22, 0.22, PAL.eyeRim, undefined, { noTint: true });
      b.eye('head', 0.48, 0.05, s * 0.27, 0.095, PAL.eye, '#FFFFFF', p2, '#6DF0FF');
      // Sharp furrowed dark charcoal marshal eyebrows sloping fiercely inward.
      b.capsule('head', 0.50, 0.22, s * 0.40, 0.55, 0.14, s * 0.10, 0.046, PAL.brow, 'plushBlock', { noTint: true });
    }

    // Firm golden-orange upper beak (head) & articulated lower beak (jaw).
    b.part('head', 'plushRound', 0.56, -0.08, 0, 0.44, 0.19, 0.42, PAL.beak);
    b.part('head', 'plushRound', 0.68, -0.09, 0, 0.24, 0.14, 0.30, PAL.beak);
    b.part('head', 'round', 0.64, -0.02, -0.08, 0.04, 0.03, 0.03, '#9A5212');
    b.part('head', 'round', 0.64, -0.02, 0.08, 0.04, 0.03, 0.03, '#9A5212');
    b.part('jaw', 'plushRound', 0.12, -0.02, 0, 0.34, 0.11, 0.32, PAL.beakLow);
    b.part('jaw', 'plushRound', 0.08, 0.02, 0, 0.20, 0.06, 0.18, PAL.beakMouth);

    // ---- 6. ICE-MARSHAL OFFICER CAP (hatSocket) ----
    // Structured frost-blue cap band & tall flared officer crown.
    b.part('hatSocket', 'plushDrum', -0.02, 0.08, 0, 1.06, 0.28, 1.12, PAL.capDeep);
    b.part('hatSocket', 'plushRound', -0.02, 0.30, 0, 1.24, 0.56, 1.32, PAL.cap, { roll: 0.12 });
    // Raised center crown peak ridge matching concept art.
    b.part('hatSocket', 'plushRound', 0.06, 0.44, 0, 1.08, 0.36, 0.92, PAL.cap, { roll: 0.14 });
    // Crisp white piping seam along upper cap ridge.
    b.stitch('hatSocket', -0.44, 0.42, -0.36, 0.42, 0.48, -0.26, 0.026, PAL.silver);
    b.stitch('hatSocket', -0.44, 0.42, 0.36, 0.42, 0.48, 0.26, 0.026, PAL.silver);

    // Sleek dark-navy curved officer visor brim cleanly above brows!
    b.part('hatSocket', 'plushRound', 0.44, -0.02, 0, 0.54, 0.09, 0.90, PAL.capBrim, { roll: -0.14 });

    // Silver-white braided hat cord across the front crown above the visor.
    for (let i = -3; i <= 3; i++) {
      const u = i / 3;
      const cz = u * 0.52;
      const cx = 0.52 - u * u * 0.34;
      b.part('hatSocket', 'plushRound', cx, 0.06, cz, 0.10, 0.10, 0.16, PAL.silver, { yaw: -u * 0.45 }, { noTint: true });
    }

    // BOLD 6-POINT WHITE SNOWFLAKE EMBLEM ON THE FRONT (+X) OF THE CAP!
    buildFrontSnowflake(b, 0.54, 0.30, 0, 0.21, cast + (p2 ? 0.35 : 0.15));

    // Twin glacial ice-crystal ear-plumes flaring crisply from left & right silver side-pins!
    for (const s of [-1, 1] as const) {
      // Circular silver crystal-inset side-pin.
      b.part('hatSocket', 'plushHorizontalDrum', 0.06, 0.06, s * 0.58, 0.18, 0.18, 0.08, PAL.silver, undefined, { noTint: true });
      b.part('hatSocket', 'round', 0.06, 0.06, s * 0.62, 0.09, 0.10, 0.05, PAL.crystal, undefined, { noTint: true });

      // 3 faceted glacial crystal plumes per side flaring upward & outward (zero head clipping!).
      stampCrystalShard(b, 'hatSocket', -0.02, 0.44, s * 0.78, 0.15, 0.58, s * 0.52, 0.14, 0, crystalGlow);
      stampCrystalShard(b, 'hatSocket', -0.14, 0.30, s * 0.80, 0.12, 0.40, s * 0.72, 0.26, 0, crystalGlow * 0.85);
      stampCrystalShard(b, 'hatSocket', 0.10, 0.28, s * 0.70, 0.11, 0.32, s * 0.44, -0.10, 0, crystalGlow * 0.8);
    }

    // ---- 7. SHOULDERS, SLEEVES, HANDS & FROST COMMAND BATON ----
    for (const s of [-1, 1] as const) {
      const sh = s < 0 ? 'shoulderL' : 'shoulderR';
      const ua = s < 0 ? 'upperArmL' : 'upperArmR';
      const fa = s < 0 ? 'forearmL' : 'forearmR';
      const hd = s < 0 ? 'handL' : 'handR';

      // Silver-trimmed marshal shoulder epaulet + crystal stud.
      b.part(sh, 'plushPanel', 0, 0.14, s * 0.06, 0.34, 0.12, 0.36, PAL.coatDeep, { pitch: s * 0.18 });
      b.part(sh, 'plushPanel', 0, 0.19, s * 0.08, 0.38, 0.06, 0.32, PAL.silver, { pitch: s * 0.18 }, { noTint: true });
      b.part(sh, 'round', 0.04, 0.23, s * 0.14, 0.10, 0.10, 0.10, PAL.crystal, undefined, { noTint: true });

      // Greatcoat sleeves with thick white fleece cuffs.
      b.capsule(ua, 0, 0, 0, 0, -0.38, 0, 0.18, PAL.coat, 'plushRound');
      b.capsule(fa, 0, 0, 0, 0, -0.34, 0, 0.15, PAL.coat, 'plushRound');
      b.part(fa, 'plushDrum', 0, -0.28, 0, 0.34, 0.14, 0.34, PAL.fleece);

      // Snow-white gloved plush hands.
      b.part(hd, 'plushRound', 0.06, 0, 0, 0.24, 0.20, 0.22, PAL.feather);
    }

    // Left-hand glacial marshal frost baton / crystal scepter (sweeps high during iceBox!).
    b.capsule('weaponSocketL', -0.20, 0, 0, 0.42, 0, 0, 0.045, PAL.silver, 'smooth', { noTint: true });
    b.part('weaponSocketL', 'plushDrum', 0.26, 0, 0, 0.15, 0.07, 0.15, PAL.silverDark, { roll: -HALF_PI }, { noTint: true });
    b.part('weaponSocketL', 'squarePyramid', 0.56, 0, 0, 0.16, 0.34, 0.16, PAL.crystal, { roll: -HALF_PI }, { noTint: true });
    b.glow('weaponSocketL', 'round', 0.54, 0, 0, 0.22, 0.22, 0.22, PAL.crystalCore, crystalGlow);

    // Subtle frosty crystal aura glint on right weapon socket to tie frostmp9 to the marshal's theme.
    if (p2 || cast > 0.15) {
      b.glow('weaponSocketR', 'round', 0.38, 0.04, 0, 0.18, 0.18, 0.18, PAL.crystalCore, 0.35 + cast * 0.4);
    }
  },
};

registerBossModel(FROST_MARSHAL_MODEL);
