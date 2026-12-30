import type { Enemy } from '../../game';
import { registerBossModel } from '../registry';
import type { BossActionState, BossModelDef, BossPartBuilder, BossProportions, BossRigInstance } from '../types';

const PROPORTIONS: BossProportions = {
  pelvisY: 0.78,
  spineLen: 0.22,
  torsoLen: 0.36,
  torsoLength: 1.18,
  torsoHeight: 1.16,
  torsoWidth: 1.24,
  neckOffset: [0.1, 0.56, 0],
  headOffset: [0.1, 0.36, 0],
  jawOffset: [0.36, -0.1, 0],
  hatOffset: [-0.02, 0.38, 0],
  shoulderOffset: [0.12, 0.22, 0.72],
  upperArmLen: 0.38,
  forearmLen: 0.34,
  handLen: 0.18,
  wingRootOffset: [-0.16, 0.3, 0.72],
  wingMidLen: 0.68,
  wingTipLen: 0.66,
  hipOffset: [0.02, -0.06, 0.36],
  thighLen: 0.4,
  shinLen: 0.38,
  tailOffset: [-0.54, -0.08, 0],
  tailSegLen: 0.24,
  capeOffset: [-0.48, 0.34, 0],
  backPropOffset: [-0.62, 0.14, 0],
  weaponHand: 'right',
  hasWings: true,
  hasTail: true,
  hasCape: false,
  hasJaw: true,
};

const PAL = {
  mahogany: '#6E3F24',
  mahoganyDark: '#4F2815',
  chestnut: '#8C532C',
  amberFeather: '#B37039',
  cream: '#F0DEC2',
  creamShadow: '#D8BE98',
  stitchGold: '#E8B85C',
  lapis: '#1E4380',
  lapisDeep: '#153261',
  gold: '#EAB238',
  goldBright: '#F6CF65',
  goldDark: '#B87E1E',
  emerald: '#1BA886',
  emeraldBright: '#2BD4AA',
  emeraldDark: '#12725C',
  beakTop: '#F2AB2C',
  beakHook: '#DC8B1E',
  beakLower: '#C4751A',
  sclera: '#F5EAD6',
  iris: '#4A2414',
  pupil: '#1C100A',
  legGold: '#E2A232',
  clawDark: '#2E1E16',
  solarGlow: '#FFE15A',
} as const;

function posePharaohFalcon(rig: BossRigInstance, state: BossActionState, _e: Enemy): void {
  const b = rig.bones;
  const t = state.time;
  const w = state.windup;
  const snap = state.castSnap;
  const hold = state.activeHold;
  const p2 = state.phase2 ? 1 : 0;
  const dying = state.deathProgress > 0.01;
  if (dying) {
    // Let the majestic wings splay naturally downward on collapse.
    const d = state.deathProgress;
    b.wingRootL.rotation.set(-0.45 * d, 0.35 * d, -0.22 * d);
    b.wingRootR.rotation.set(0.45 * d, -0.35 * d, -0.22 * d);
    b.wingMidL.rotation.set(0.25 * d, 0.35 * d, 0);
    b.wingMidR.rotation.set(-0.25 * d, -0.35 * d, 0);
    return;
  }

  const sunCasting = /sunScorch/i.test(state.skill) && (w > 0.01 || snap > 0.01 || hold > 0.01);
  const flare = Math.min(1, w * 1.1 + snap * 0.9 + state.enrageBurst * 1.15 + p2 * 0.22);
  const idleFlap = Math.sin(t * (2.6 + p2 * 0.9)) * (0.06 + 0.05 * p2) * (state.quiet ? 0.35 : 1);

  // Regal upright raptor poise: chest proud, keen micro head-scans when idle.
  b.spine.rotation.z += 0.08 + 0.14 * w;
  b.head.rotation.z += 0.06 - 0.12 * state.moveSpeed + (sunCasting ? 0.24 * w : 0);

  // 3-segment articulated eagle wings:
  // At rest, tucked gracefully downward and swept back along his flanks (no horizontal T-pose stick-out);
  // On sunScorch / phase2 burst, unfurling wide (> 1.25 rad) & soaring skyward into a blazing solar eagle crest!
  const rootLift = -0.32 + 1.06 * flare + (sunCasting ? 0.28 * w - 0.45 * snap : 0) + idleFlap;
  const rootSweep = 0.92 - 1.04 * flare + (sunCasting ? -0.18 * w + 0.35 * snap : 0);
  const midFold = 0.48 - 0.56 * flare;
  const midLift = -0.44 + 0.56 * flare;
  const tipFold = 0.24 - 0.24 * flare;
  const tipLift = -0.22 + 0.48 * flare + idleFlap * 0.5;

  b.wingRootL.rotation.set(rootLift, rootSweep, 0.12 + 0.1 * state.moveSpeed);
  b.wingMidL.rotation.set(midLift, midFold, -0.05 * flare);
  b.wingTipL.rotation.set(tipLift, tipFold, 0);

  b.wingRootR.rotation.set(-rootLift, -rootSweep, 0.12 + 0.1 * state.moveSpeed);
  b.wingMidR.rotation.set(-midLift, -midFold, -0.05 * flare);
  b.wingTipR.rotation.set(-tipLift, -tipFold, 0);

  // Hover subtly during sunScorch channel windup.
  if (sunCasting && w > 0.05) {
    b.pelvis.position.y += 0.22 * w;
  }

  // Right arm wields the Golden Solar Ankh-Scepter cleanly outside the right shoulder.
  if (sunCasting) {
    const raise = Math.min(1, w * 1.15 + snap * 0.5);
    rig.solveArmIK(
      1,
      0.34 + 0.34 * snap,
      1.68 + 0.66 * raise - 0.28 * snap,
      0.86 + 0.12 * raise,
      0.9,
      { pitch: 0.1, yaw: -0.08, roll: 0.55 * raise - 0.45 * snap },
    );
  } else {
    const scepterBob = Math.sin(t * 2.8) * 0.04 * (state.quiet ? 0.35 : 1);
    rig.solveArmIK(
      1,
      0.32 + state.moveSpeed * 0.08,
      1.36 + scepterBob + state.enrageBurst * 0.45,
      0.88,
      0.92,
      { pitch: 0.06, yaw: -0.06, roll: 0.18 + state.enrageBurst * 0.35 },
    );
  }

  // Left arm aims the secondary rifle cleanly outside the left flank.
  rig.solveArmIK(
    -1,
    0.42 - state.kick * 0.12,
    1.28 + state.kick * 0.06,
    -0.84,
    0.9,
    { pitch: 0, yaw: 0.04, roll: state.kick * 0.18 },
  );

  // Fierce screech jaw snap on sunScorch / phase2 burst.
  if (sunCasting || state.enrageBurst > 0.1) {
    b.jaw.rotation.z = -Math.min(0.68, 0.42 * w + 0.62 * snap + 0.58 * state.enrageBurst);
  }

  // Regal fan tail balance.
  b.tail0.rotation.z = -0.22 + 0.18 * flare + 0.12 * state.moveSpeed;
  b.tail1.rotation.z = -0.08 + 0.1 * flare;
}

function buildPharaohFalcon(b: BossPartBuilder, state: BossActionState, _e: Enemy): void {
  const solarPulse =
    state.phase2 || /sunScorch/i.test(state.skill) && (state.windup > 0.1 || state.castSnap > 0.1);
  const squint = state.custom.eclipseSquint;

  // =========================================================================
  // 1. PELVIS & ROYAL SHENDYT BELT (Heroic tapered raptor lower torso)
  // =========================================================================
  b.part('pelvis', 'plushRound', -0.04, 0.02, 0, 0.88, 0.56, 0.94, PAL.mahogany);
  b.part('pelvis', 'plushRound', 0.22, -0.02, 0, 0.58, 0.46, 0.72, PAL.creamShadow);
  // Gold & lapis Egyptian royal waistband (cleanly seated around pelvis).
  b.part('pelvis', 'plushDrum', 0.02, 0.09, 0, 0.94, 0.14, 0.98, PAL.gold);
  b.part('pelvis', 'plushDrum', 0.02, 0.09, 0, 0.96, 0.06, 1.0, PAL.lapis);
  // Central gold-bordered shendyt apron tab (clears inner thighs).
  b.part('pelvis', 'plushPanel', 0.46, -0.08, 0, 0.1, 0.34, 0.3, PAL.gold, { roll: -0.1 });
  b.part('pelvis', 'plushPanel', 0.49, -0.08, 0, 0.08, 0.26, 0.18, PAL.lapis, { roll: -0.1 });
  b.part('pelvis', 'bud', 0.52, 0.08, 0, 0.12, 0.14, 0.14, PAL.emerald, undefined, { noTint: true });

  // =========================================================================
  // 2. SPINE & TORSO (Chestnut eagle body + scalloped cream bib + Usekh collar)
  // =========================================================================
  b.part('spine', 'plushRound', 0, 0.12, 0, 0.92, 0.52, 0.98, PAL.mahogany);
  // Tapered upright raptor chest (mahogany back/sides, NOT teal!).
  b.part('torso', 'heroFur', -0.06, 0.04, 0, 1.12, 1.12, 1.18, PAL.mahogany);
  b.part('torso', 'plushRound', -0.26, 0.18, 0, 0.86, 0.82, 1.06, PAL.chestnut);
  // Warm cream raptor chest & lower belly contour.
  b.part('torso', 'plushRound', 0.26, -0.08, 0, 0.78, 0.9, 0.88, PAL.cream);

  // Scalloped overlapping teardrop cream breast feathers (matching concept art!).
  const bibRows = [
    { y: -0.32, x: 0.5, zOffs: [-0.22, 0, 0.22], col: PAL.creamShadow },
    { y: -0.16, x: 0.55, zOffs: [-0.3, -0.1, 0.1, 0.3], col: PAL.cream },
    { y: 0.0, x: 0.56, zOffs: [-0.24, 0, 0.24], col: PAL.cream },
    { y: 0.14, x: 0.53, zOffs: [-0.16, 0.16], col: PAL.creamShadow },
  ];
  for (const row of bibRows) {
    for (const lz of row.zOffs) {
      const curveX = row.x - Math.abs(lz) * 0.24;
      b.part('torso', 'plushCanopy', curveX, row.y, lz, 0.16, 0.24, 0.2, row.col, {
        yaw: -lz * 0.55,
        roll: -0.16,
      });
    }
  }

  // Broad Semicircular USEKH Collar (strictly <= neck.y - 0.08 -> ly = 0.26..0.44; ZERO chin clipping!).
  const collarSegs = 9;
  for (let i = 0; i < collarSegs; i++) {
    const u = (i / (collarSegs - 1)) * 2 - 1; // -1..+1 left to right
    const ang = u * 1.38;
    const cx = Math.cos(ang) * 0.54 + 0.04;
    const cz = Math.sin(ang) * 0.62;
    const cy = 0.34 + (1 - Math.cos(ang)) * 0.08;
    // Outer golden laurel rim + striped lapis/emerald inlaid collar segments.
    b.part('torso', 'plushPanel', cx, cy, cz, 0.16, 0.22, 0.2, PAL.gold, {
      yaw: -ang,
      roll: -0.42,
    });
    const inlayCol = i % 3 === 0 ? PAL.emerald : i % 3 === 1 ? PAL.lapis : PAL.goldBright;
    b.part('torso', 'plushPanel', cx + Math.cos(ang) * 0.04, cy + 0.02, cz + Math.sin(ang) * 0.04, 0.1, 0.14, 0.13, inlayCol, {
      yaw: -ang,
      roll: -0.42,
    });
  }
  // Golden laurel stitched lower arc on the Usekh collar.
  b.part('torso', 'plushDrum', 0.06, 0.29, 0, 1.14, 0.07, 1.24, PAL.goldBright, { roll: -0.16 });

  // Central Gold-Framed Oval EMERALD SCARAB Medallion + striped tassel on Usekh center.
  b.part('torso', 'plushRound', 0.6, 0.26, 0, 0.14, 0.24, 0.22, PAL.goldBright);
  b.part('torso', 'bud', 0.64, 0.26, 0, 0.11, 0.17, 0.15, PAL.emeraldBright, undefined, { noTint: true });
  b.stitch('torso', 0.69, 0.32, 0, 0.69, 0.2, 0, 0.022, PAL.emeraldDark);
  if (solarPulse) {
    b.glow('torso', 'round', 0.65, 0.26, 0, 0.18, 0.24, 0.22, PAL.emeraldBright, 0.72);
  }
  // Striped trapezoid tassel beneath the scarab medallion.
  b.part('torso', 'plushPanel', 0.58, 0.09, 0, 0.08, 0.18, 0.22, PAL.gold, { roll: -0.15 });
  b.part('torso', 'plushPanel', 0.6, 0.09, -0.05, 0.06, 0.14, 0.05, PAL.lapis, { roll: -0.15 });
  b.part('torso', 'plushPanel', 0.6, 0.09, 0.05, 0.06, 0.14, 0.05, PAL.lapis, { roll: -0.15 });

  // =========================================================================
  // 3. UPRIGHT FEATHERED EAGLE NECK
  // =========================================================================
  b.part('neck', 'plushRound', -0.04, 0.14, 0, 0.58, 0.5, 0.6, PAL.mahogany);
  b.part('neck', 'plushRound', 0.14, 0.12, 0, 0.44, 0.42, 0.48, PAL.cream);
  // Crisp overlapping throat feathers bridging neck to chin.
  for (const lz of [-0.14, 0, 0.14]) {
    b.part('neck', 'plushCanopy', 0.3 - Math.abs(lz) * 0.25, 0.08, lz, 0.14, 0.2, 0.16, PAL.cream, {
      yaw: -lz * 0.4,
      roll: -0.18,
    });
  }

  // =========================================================================
  // 4. SCULPTED GOLDEN EAGLE HEAD & HOOKED RAPTOR BEAK (ZERO potato-nose!)
  // =========================================================================
  // Angular chestnut-brown raptor cranium (proud & streamlined, NOT a beige duck egg).
  b.part('head', 'heroFur', 0.0, 0.04, 0, 0.94, 0.84, 0.82, PAL.mahogany);
  b.part('head', 'plushRound', 0.14, 0.14, 0, 0.72, 0.52, 0.72, PAL.chestnut);
  // Warm cream cheek & chin plumage + fierce dark-mahogany malar stripe under each eye.
  for (const s of [-1, 1] as const) {
    b.part('head', 'plushRound', 0.2, -0.12, s * 0.24, 0.52, 0.36, 0.34, PAL.cream);
    // Dark malar raptor stripe sweeping cleanly backward below eye.
    b.capsule('head', 0.36, -0.08, s * 0.3, 0.06, -0.16, s * 0.38, 0.052, PAL.mahoganyDark);

    // Fierce deep-set golden eagle eye: almond sclera + espresso iris + dark pupil + gold lid rim.
    b.part('head', 'plushRound', 0.33, 0.04, s * 0.25, 0.18, 0.22, 0.2, PAL.sclera, { yaw: -s * 0.22 }, { noTint: true });
    b.part('head', 'plushRound', 0.37, 0.03, s * 0.26, 0.14, 0.17, 0.15, PAL.iris, { yaw: -s * 0.22 }, { noTint: true });
    b.eye(
      'head',
      0.41,
      0.03,
      s * 0.26,
      0.068,
      PAL.pupil,
      '#fff8e6',
      solarPulse,
      PAL.solarGlow,
    );
    // Subtle dark-gold eyeliner rim & optional eclipse squint lid.
    b.capsule('head', 0.36, 0.12 - squint * 0.04, s * 0.16, 0.28, 0.14 - squint * 0.02, s * 0.36, 0.026, PAL.mahoganyDark);

    // Fierce angled dual-tone eagle eyebrow ridge (cream felt crest + dark mahogany lower brow).
    b.capsule('head', 0.43, 0.1, s * 0.1, 0.28, 0.2, s * 0.36, 0.052, PAL.cream);
    b.capsule('head', 0.43, 0.08, s * 0.11, 0.29, 0.16, s * 0.35, 0.034, PAL.mahoganyDark);
  }

  // Sculpted 3-Piece Curved Hooked Golden Raptor Beak on `head`:
  // 1) Golden cere bridge + crisp nostril dots.
  b.part('head', 'plushRound', 0.44, -0.01, 0, 0.22, 0.2, 0.24, PAL.beakTop);
  for (const s of [-1, 1] as const) {
    b.part('head', 'round', 0.49, 0.02, s * 0.085, 0.045, 0.038, 0.04, PAL.mahoganyDark, undefined, { noTint: true });
  }
  // 2) Arched upper culmen sweeping forward.
  b.capsule('head', 0.46, 0.01, 0, 0.66, -0.04, 0, 0.1, PAL.beakTop);
  // 3) Sharp downward-curved hooked eagle tip!
  b.capsule('head', 0.62, -0.03, 0, 0.72, -0.19, 0, 0.068, PAL.beakHook);
  b.part('head', 'plushCone', 0.72, -0.22, 0, 0.09, 0.14, 0.08, PAL.beakLower, { roll: -2.95 });

  // Articulated Lower Mandible on `jaw` bone (tucks cleanly under upper beak; opens on screech!).
  b.capsule('jaw', 0.04, 0.0, 0, 0.24, -0.03, 0, 0.068, PAL.beakLower);
  b.part('jaw', 'plushRound', 0.14, -0.02, 0, 0.22, 0.1, 0.17, PAL.beakLower);

  // =========================================================================
  // 5. CONTINUOUS NEMES HEADCLOTH & FLUSH WINGED-SUN CROWN (`hatSocket`)
  //    ZERO cheek banana discs, ZERO UFO floating stack!
  // =========================================================================
  // Smooth continuous royal-lapis nemes dome hugging the crown & back of the eagle head.
  b.part('hatSocket', 'plushRound', -0.06, -0.12, 0, 0.96, 0.7, 0.96, PAL.lapis);
  b.part('hatSocket', 'plushRound', -0.22, -0.28, 0, 0.82, 0.56, 0.92, PAL.lapisDeep);

  // 4 smooth flush golden contour bands wrapping over the crown dome (tightly contoured, ZERO protrusion).
  for (let i = 0; i < 4; i++) {
    const a = -0.55 + i * 0.42;
    const bx = -0.06 + Math.sin(a) * 0.28;
    const by = -0.1 + Math.cos(a) * 0.22;
    b.part('hatSocket', 'plushPanel', bx, by, 0, 0.11, 0.14, 0.96 - Math.abs(i - 1.5) * 0.04, PAL.gold, {
      roll: -a,
    });
  }

  // Smooth golden browband framing the forehead above the eagle eyebrows.
  b.part('hatSocket', 'plushPanel', 0.28, -0.16, 0, 0.22, 0.12, 0.86, PAL.goldBright, { roll: 0.22 });
  b.part('hatSocket', 'plushPanel', 0.22, -0.18, 0, 0.24, 0.08, 0.9, PAL.goldDark, { roll: 0.22 });

  // Flush Forehead Winged-Sun & Emerald Diamond Emblem (replaces floating UFO discs!).
  // Plush golden solar disc sitting cleanly on top of browband center.
  b.part('hatSocket', 'plushRound', 0.28, 0.11, 0, 0.18, 0.28, 0.28, PAL.goldBright);
  b.part('hatSocket', 'plushRound', 0.31, 0.11, 0, 0.13, 0.21, 0.21, PAL.gold);
  if (solarPulse) {
    b.glow('hatSocket', 'round', 0.3, 0.11, 0, 0.24, 0.34, 0.34, PAL.solarGlow, 0.65);
  }
  // Gold-framed faceted emerald diamond gem centered on browband.
  b.part('hatSocket', 'plushPanel', 0.39, -0.08, 0, 0.09, 0.22, 0.18, PAL.goldBright, { pitch: 0.785 });
  b.part('hatSocket', 'bud', 0.42, -0.08, 0, 0.09, 0.16, 0.13, PAL.emeraldBright, undefined, { noTint: true });
  // Sleek twin miniature golden+emerald wings hugging flush along the browband!
  for (const s of [-1, 1] as const) {
    for (let f = 0; f < 3; f++) {
      const fz = s * (0.16 + f * 0.095);
      const fx = 0.37 - f * 0.055;
      const fy = -0.05 + f * 0.04;
      b.part('hatSocket', 'plushPanel', fx, fy, fz, 0.07, 0.09 - f * 0.012, 0.18, PAL.goldBright, {
        yaw: -s * (0.35 + f * 0.16),
        pitch: s * (0.28 + f * 0.08),
      });
      b.part('hatSocket', 'plushPanel', fx + 0.02, fy - 0.02, fz * 0.94, 0.06, 0.06, 0.12, PAL.emerald, {
        yaw: -s * (0.35 + f * 0.16),
        pitch: s * (0.28 + f * 0.08),
      });
    }
  }

  // Smooth Continuous Nemes Side-Hood & Tapered Lappets (hugging outside cheeks cleanly above collar!).
  for (const s of [-1, 1] as const) {
    // Upper swept nemes cheek-flare (smooth flared hood behind temples).
    b.part('hatSocket', 'plushPanel', -0.04, -0.32, s * 0.49, 0.46, 0.5, 0.16, PAL.lapis, {
      yaw: s * 0.14,
      pitch: -s * 0.24,
    });
    // Tapered front lappet panel descending cleanly to shoulder clearance (ly = -0.58 clears torso collar!).
    b.part('hatSocket', 'plushPanel', 0.12, -0.48, s * 0.48, 0.28, 0.44, 0.14, PAL.lapis, {
      yaw: -s * 0.28,
      pitch: -s * 0.16,
      roll: 0.12,
    });
    // Crisp flush horizontal gold stripes along the nemes side-hood & lappet (NO detached banana slices!).
    for (let st = 0; st < 5; st++) {
      const sy = -0.22 - st * 0.105;
      const sx = 0.02 + st * 0.028;
      const sz = s * (0.52 - st * 0.008);
      b.part('hatSocket', 'plushPanel', sx, sy, sz, 0.34 - st * 0.024, 0.048, 0.13, PAL.goldBright, {
        yaw: -s * (0.12 + st * 0.04),
        pitch: -s * 0.2,
      });
    }
    // Gold vertical edging trim framing the face opening.
    b.capsule('hatSocket', 0.24, -0.18, s * 0.42, 0.2, -0.64, s * 0.44, 0.032, PAL.goldBright);
  }
  // Rear nemes striped tail draping neatly down the nape.
  b.part('hatSocket', 'plushPanel', -0.48, -0.44, 0, 0.16, 0.46, 0.24, PAL.lapisDeep, { roll: -0.2 });
  b.part('hatSocket', 'plushPanel', -0.5, -0.36, 0, 0.14, 0.06, 0.26, PAL.gold, { roll: -0.2 });
  b.part('hatSocket', 'plushPanel', -0.53, -0.52, 0, 0.14, 0.06, 0.24, PAL.gold, { roll: -0.2 });

  // =========================================================================
  // 6. 3-SEGMENT ARTICULATED EAGLE WINGS (`wingRoot -> wingMid -> wingTip`)
  //    Layered chestnut & gold-trimmed eagle feathers — NEVER a raccoon tail!
  // =========================================================================
  for (const s of [-1, 1] as const) {
    const rootBone = s < 0 ? 'wingRootL' : 'wingRootR';
    const midBone = s < 0 ? 'wingMidL' : 'wingMidR';
    const tipBone = s < 0 ? 'wingTipL' : 'wingTipR';

    // Wing Root (inner muscular covert shoulder + overlapping gold-edged chestnut coverts).
    b.capsule(rootBone, 0.04, 0.04, 0, -0.02, 0.04, s * 0.66, 0.14, PAL.mahogany);
    for (let i = 0; i < 4; i++) {
      const fz = s * (0.14 + i * 0.16);
      const col = i % 2 === 0 ? PAL.mahogany : PAL.chestnut;
      b.part(rootBone, 'plushPanel', -0.14 - i * 0.02, -0.04, fz, 0.48, 0.1, 0.22, col, {
        yaw: s * 0.18,
        pitch: s * 0.08,
      });
      // Golden embroidered feather edge highlight.
      b.part(rootBone, 'plushPanel', -0.34 - i * 0.02, -0.04, fz, 0.12, 0.07, 0.18, PAL.stitchGold, {
        yaw: s * 0.18,
      });
    }

    // Wing Mid (layered secondary flight feathers).
    b.capsule(midBone, 0.02, 0.02, 0, -0.04, 0.0, s * 0.64, 0.1, PAL.chestnut);
    for (let i = 0; i < 5; i++) {
      const fz = s * (0.08 + i * 0.145);
      const flen = 0.64 + i * 0.05;
      const col = i % 2 === 0 ? PAL.chestnut : PAL.amberFeather;
      b.part(midBone, 'plushPanel', -flen * 0.42, -0.03 - i * 0.008, fz, flen, 0.085, 0.2, col, {
        yaw: s * (0.24 + i * 0.04),
      });
      b.part(midBone, 'plushPanel', -flen * 0.78, -0.03 - i * 0.008, fz, 0.14, 0.06, 0.15, PAL.goldBright, {
        yaw: s * (0.24 + i * 0.04),
      });
    }

    // Wing Tip (5 dramatic fanned primary eagle pinions!).
    for (let i = 0; i < 5; i++) {
      const u = i / 4; // 0..1
      const fang = s * (0.15 + u * 0.62);
      const plen = 0.74 - u * 0.16;
      const pz = s * (0.08 + u * 0.44);
      const px = -0.12 - (1 - u) * 0.22;
      const col = i < 2 ? PAL.mahoganyDark : i < 4 ? PAL.chestnut : PAL.amberFeather;
      b.part(tipBone, 'plushPanel', px, -0.02, pz, plen, 0.07, 0.16, col, {
        yaw: fang,
      });
      // Solar golden pinion tip gleam.
      b.part(tipBone, 'plushPanel', px - Math.cos(fang) * plen * 0.38, -0.02, pz + Math.sin(fang) * plen * 0.38, 0.16, 0.055, 0.11, PAL.goldBright, {
        yaw: fang,
      });
      if (solarPulse && i % 2 === 0) {
        b.glow(tipBone, 'plushPanel', px - 0.1, -0.02, pz, plen * 0.65, 0.06, 0.12, PAL.solarGlow, 0.45, {
          yaw: fang,
        });
      }
    }
  }

  // =========================================================================
  // 7. ARTICULATED ARMS & GOLDEN SOLAR ANKH-SCEPTER (`weaponSocketR`)
  // =========================================================================
  for (const s of [-1, 1] as const) {
    const sh = s < 0 ? 'shoulderL' : 'shoulderR';
    const ua = s < 0 ? 'upperArmL' : 'upperArmR';
    const fa = s < 0 ? 'forearmL' : 'forearmR';
    const ha = s < 0 ? 'handL' : 'handR';

    // Layered chestnut & gold shoulder pauldron feathers.
    b.part(sh, 'plushRound', 0, 0.02, 0, 0.34, 0.3, 0.34, PAL.mahogany);
    b.part(sh, 'plushPanel', 0.02, 0.08, s * 0.04, 0.32, 0.12, 0.32, PAL.gold, { pitch: s * 0.3 });

    // Feathered upper arm + forearm with ornate Egyptian gold & lapis wrist bracer.
    b.capsule(ua, 0, 0, 0, 0, -0.36, 0, 0.12, PAL.chestnut);
    b.capsule(fa, 0, 0, 0, 0, -0.32, 0, 0.105, PAL.mahogany);
    b.part(fa, 'plushDrum', 0, -0.22, 0, 0.24, 0.14, 0.24, PAL.gold);
    b.part(fa, 'plushDrum', 0, -0.22, 0, 0.25, 0.06, 0.25, PAL.lapis);

    // Golden raptor-grip hand.
    b.part(ha, 'plushRound', 0.05, -0.02, 0, 0.2, 0.18, 0.2, PAL.legGold);
    b.capsule(ha, 0.06, 0.02, -s * 0.04, 0.16, 0.04, -s * 0.02, 0.036, PAL.clawDark);
    b.capsule(ha, 0.06, -0.04, s * 0.04, 0.16, -0.05, s * 0.02, 0.036, PAL.clawDark);
  }

  // Golden Solar Ankh-Scepter cleanly mounted to `weaponSocketR` (upright along local +Y).
  b.capsule('weaponSocketR', 0, -0.52, 0, 0, 0.88, 0, 0.052, PAL.gold);
  b.part('weaponSocketR', 'plushDrum', 0, -0.06, 0, 0.13, 0.24, 0.13, PAL.lapis);
  b.part('weaponSocketR', 'plushDrum', 0, 0.68, 0, 0.18, 0.08, 0.18, PAL.goldBright);
  b.part('weaponSocketR', 'plushCone', 0, -0.58, 0, 0.12, 0.18, 0.12, PAL.goldDark, { roll: Math.PI });
  // Ankh crossbar & chunky plush golden teardrop solar loop finial!
  b.capsule('weaponSocketR', 0, 0.82, -0.22, 0, 0.82, 0.22, 0.048, PAL.goldBright);
  b.capsule('weaponSocketR', 0, 0.84, -0.04, 0, 1.04, -0.15, 0.042, PAL.goldBright);
  b.capsule('weaponSocketR', 0, 0.84, 0.04, 0, 1.04, 0.15, 0.042, PAL.goldBright);
  b.capsule('weaponSocketR', 0, 1.04, -0.15, 0, 1.22, 0, 0.044, PAL.goldBright);
  b.capsule('weaponSocketR', 0, 1.04, 0.15, 0, 1.22, 0, 0.044, PAL.goldBright);
  b.part('weaponSocketR', 'bud', 0.02, 1.04, 0, 0.15, 0.2, 0.18, PAL.emeraldBright, undefined, { noTint: true });
  b.glow('weaponSocketR', 'round', 0, 1.04, 0, 0.28, 0.34, 0.32, solarPulse ? PAL.solarGlow : PAL.emeraldBright, solarPulse ? 0.92 : 0.5);

  // =========================================================================
  // 8. CLEAN RAPTOR TAIL FAN (`tail0 -> tail1 -> tail2`)
  // =========================================================================
  b.part('tail0', 'plushRound', -0.06, 0.02, 0, 0.38, 0.26, 0.48, PAL.mahogany);
  b.featherFan(
    'tail1',
    [0.06, 0, 0],
    5,
    0.76,
    0.16,
    0.07,
    0.42,
    0.04,
    PAL.mahogany,
    PAL.amberFeather,
    { yaw: Math.PI, roll: -0.14 },
  );
  b.featherFan(
    'tail2',
    [0.04, 0.02, 0],
    3,
    0.42,
    0.13,
    0.055,
    0.26,
    0.02,
    PAL.goldBright,
    PAL.gold,
    { yaw: Math.PI, roll: -0.14 },
  );

  // =========================================================================
  // 9. FEATHERED RAPTOR THIGHS, GOLDEN LEGS & CURVED 3-TOE TALONS
  // =========================================================================
  for (const s of [-1, 1] as const) {
    const th = s < 0 ? 'thighL' : 'thighR';
    const sh = s < 0 ? 'shinL' : 'shinR';
    const ft = s < 0 ? 'footL' : 'footR';

    // Feathered eagle drumstick thigh + golden knee band.
    b.part(th, 'heroFur', 0.02, -0.18, 0, 0.38, 0.44, 0.36, PAL.mahogany);
    b.part(th, 'plushCanopy', 0.04, -0.32, 0, 0.34, 0.24, 0.32, PAL.chestnut);
    b.part(th, 'plushDrum', 0.02, -0.37, 0, 0.22, 0.08, 0.22, PAL.gold);

    // Golden scaled raptor shin + ankle cuff.
    b.capsule(sh, 0, 0, 0, 0, -0.36, 0, 0.082, PAL.legGold);
    b.part(sh, 'plushDrum', 0, -0.3, 0, 0.19, 0.07, 0.19, PAL.goldBright);

    // 3 forward curved golden raptor toes + rear hallux + sharp dark claws (ground-seated!).
    b.part(ft, 'plushRound', 0.02, 0.05, 0, 0.2, 0.12, 0.22, PAL.legGold);
    const toeAngles = [-0.42, 0, 0.42];
    for (const ta of toeAngles) {
      const tx = Math.cos(ta) * 0.24;
      const tz = Math.sin(ta) * 0.24;
      b.capsule(ft, 0.04, 0.05, 0, 0.04 + tx, 0.03, tz, 0.046, PAL.legGold);
      b.capsule(ft, 0.04 + tx, 0.03, tz, 0.04 + tx * 1.38, 0.0, tz * 1.32, 0.03, PAL.clawDark);
    }
    // Rear hallux talon.
    b.capsule(ft, -0.02, 0.05, 0, -0.18, 0.03, 0, 0.042, PAL.legGold);
    b.capsule(ft, -0.18, 0.03, 0, -0.26, 0.0, 0, 0.026, PAL.clawDark);
  }
}

export const PHARAOH_FALCON_MODEL: BossModelDef = {
  id: 'pharaohFalcon',
  species: 'raptor',
  proportions: PROPORTIONS,
  weaponMount: {
    bone: 'weaponSocketL',
    offset: [0.06, 0, -0.03],
    scale: 0.46,
    hideDuringSkills: ['sunScorch', 'sunScorchWind'],
  },
  poseHook: posePharaohFalcon,
  build: buildPharaohFalcon,
};

registerBossModel(PHARAOH_FALCON_MODEL);
