import type { Enemy } from '../../game';
import { registerBossModel } from '../registry';
import type { BossActionState, BossModelDef, BossPartBuilder, BossRigInstance } from '../types';

const PAL = {
  feather: '#7A4024',
  featherLight: '#93522F',
  featherDark: '#5A2C16',
  brow: '#2B1810',
  eye: '#151010',
  beak: '#F59B2A',
  beakLow: '#DC801E',
  beakMouth: '#C45B35',
  leather: '#5C3B28',
  leatherDeep: '#42281A',
  leatherLight: '#764B32',
  shearling: '#EDE0CC',
  brass: '#D6A23C',
  brassDark: '#9A6F22',
  goggleLens: '#D97228',
  goggleGlint: '#FFE084',
  flameRed: '#D92B2B',
  flameOrange: '#F56A24',
  flameGold: '#FFD248',
  flameHot: '#FFF2A6',
  scarfRed: '#B82B26',
  scarfMid: '#D44826',
  scarfGold: '#E8922E',
  gunmetal: '#4A4D52',
  gunmetalDark: '#2F3238',
  boot: '#3D261A',
  foot: '#E48B28',
};

const HALF_PI = Math.PI * 0.5;

export const FLAME_ACE_MODEL: BossModelDef = {
  id: 'flameAce',
  species: 'aerial',
  proportions: {
    pelvisY: 0.68,
    spineLen: 0.22,
    torsoLen: 0.36,
    torsoLength: 1.48,
    torsoHeight: 1.22,
    torsoWidth: 1.38,
    neckOffset: [0.06, 0.58, 0],
    headOffset: [0.05, 0.46, 0],
    jawOffset: [0.46, -0.13, 0],
    hatOffset: [0.00, 0.36, 0],
    shoulderOffset: [0.04, 0.28, 0.84],
    upperArmLen: 0.38,
    forearmLen: 0.36,
    handLen: 0.20,
    hipOffset: [0.02, -0.06, 0.36],
    thighLen: 0.34,
    shinLen: 0.32,
    capeOffset: [-0.08, 0.48, 0],
    backPropOffset: [-0.88, 0.10, 0],
    weaponHand: 'right',
    hasCape: true,
    hasJaw: true,
    hasTail: false,
    hasWings: false,
  },
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.12, 0.03, 0],
    scale: 0.64,
  },

  poseHook(rig: BossRigInstance, state: BossActionState, _e: Enemy): void {
    if (state.deathProgress > 0.001) return;
    const b = rig.bones;
    const t = state.time;
    const move = state.moveSpeed;
    const boost = Math.max(state.windup, state.castSnap, state.activeHold);
    const kick = state.kick;
    const qMul = state.quiet ? 0.35 : 1;
    const shZ = rig.clearances.shoulderClearZ;

    // Tilt twin jetpack pods smoothly on move & strafe boost (clean vertical hang in idle!).
    const thrustTilt = 0.04 + 0.26 * move + 0.42 * boost;
    b.backProp.rotation.set(
      state.turnRate * 0.28,
      -state.turnRate * 0.20,
      thrustTilt,
    );

    // Dynamic flight-scarf tail on capeL streams out to the LEFT-REAR cleanly clear of the jetpack!
    const scarfFlutter = Math.sin(t * (7.2 + move * 4.5 + boost * 5.0)) * (0.14 + 0.20 * move + 0.24 * boost) * qMul;
    b.cape.rotation.set(0, 0, 0);
    b.capeL.rotation.set(
      0.55 + 0.35 * move + 0.30 * boost + scarfFlutter * 0.6,
      0.24 + 0.40 * move + 0.35 * boost + scarfFlutter,
      -(0.28 + 0.35 * move + 0.38 * boost),
    );
    b.capeR.rotation.set(0, 0, 0);

    // Aggressive aerial lean forward during boost/strafe.
    if (boost > 0.01) {
      b.torso.rotation.z -= 0.14 * boost;
      b.head.rotation.z += 0.16 * boost;
    }

    // Right arm: steady aviator weapon aim on weaponSocketR with rapid rotary/SMG kick.
    rig.solveArmIK(
      1,
      0.74 - kick * 0.18 + boost * 0.10,
      1.20 + Math.sin(state.walkPhase) * 0.04 * move + boost * 0.08,
      shZ + 0.12,
      0.92,
      { yaw: 0.04, pitch: 0, roll: 0.08 + kick * 0.20 + boost * 0.12 },
    );

    // Left arm: dynamic pilot balance / throttle gesture flaring cleanly outside left flank.
    const swingL = Math.sin(state.walkPhase) * 0.18 * move;
    rig.solveArmIK(
      -1,
      0.34 + swingL + boost * 0.28,
      1.04 + boost * 0.26,
      -(shZ + 0.24 + boost * 0.16),
      1.02,
      { yaw: -0.25, pitch: 0.12, roll: 0.14 + boost * 0.45 },
    );
  },

  build(b: BossPartBuilder, state: BossActionState, _e: Enemy): void {
    const p2 = state.phase2;
    const boost = Math.max(state.windup, state.castSnap, state.activeHold);
    const move = state.moveSpeed;
    const t = state.time;
    const flamePulse = 0.88 + Math.sin(t * 18) * 0.12;

    // ---- 1. FLIGHT TROUSERS, BOMBER HEM & AVIATOR BOOTS ----
    b.part('pelvis', 'plushRound', 0, 0.05, 0, 1.28, 0.54, 1.28, PAL.leatherDeep);
    b.part('pelvis', 'plushDrum', 0, -0.06, 0, 1.34, 0.16, 1.34, PAL.shearling);

    for (const s of [-1, 1] as const) {
      const thigh = s < 0 ? 'thighL' : 'thighR';
      const shin = s < 0 ? 'shinL' : 'shinR';
      const foot = s < 0 ? 'footL' : 'footR';
      b.capsule(thigh, 0, 0, 0, 0, -0.34, 0, 0.16, PAL.leatherDeep, 'plushRound');
      b.capsule(shin, 0, 0, 0, 0, -0.30, 0, 0.14, PAL.boot, 'plushRound');
      b.part(shin, 'plushDrum', 0, -0.06, 0, 0.30, 0.10, 0.30, PAL.brassDark);
      b.part(foot, 'plushRound', 0.12, 0.05, 0, 0.56, 0.16, 0.34, PAL.foot);
    }

    // ---- 2. LEATHER BOMBER JACKET TORSO & HARNESS ----
    b.part('spine', 'plushRound', 0, 0.06, 0, 1.34, 0.54, 1.32, PAL.leather);
    b.part('spine', 'plushDrum', 0.02, 0.00, 0, 1.40, 0.15, 1.38, PAL.leatherDeep);
    b.part('spine', 'plushBlock', 0.68, 0.00, 0, 0.09, 0.18, 0.24, PAL.brass, undefined, { noTint: true });

    b.part('torso', 'plushRound', 0, 0.02, 0, 1.44, 1.18, 1.36, PAL.leather);
    // Bomber jacket center zipper seam & cream fleece lapel hints.
    b.stitch('torso', 0.72, 0.34, 0, 0.70, -0.44, 0, 0.030, PAL.brass);
    b.part('torso', 'plushPanel', 0.52, 0.36, -0.28, 0.24, 0.18, 0.28, PAL.shearling, { yaw: 0.28 });
    b.part('torso', 'plushPanel', 0.52, 0.36, 0.28, 0.24, 0.18, 0.28, PAL.shearling, { yaw: -0.28 });
    // Diagonal dark-leather chest flight harness & oversized brass buckle!
    b.capsule('torso', 0.64, 0.34, -0.38, 0.66, -0.34, 0.34, 0.055, PAL.leatherDeep, 'plushBlock');
    b.part('torso', 'plushBlock', 0.71, 0.06, -0.10, 0.09, 0.22, 0.22, PAL.brass, { pitch: 0.58 }, { noTint: true });
    b.part('torso', 'plushBlock', 0.72, 0.06, -0.10, 0.08, 0.12, 0.12, PAL.leatherDeep, { pitch: 0.58 });
    // Chest pockets with brass buttons.
    for (const s of [-1, 1] as const) {
      b.part('torso', 'plushPanel', 0.64, -0.12, s * 0.30, 0.10, 0.22, 0.24, PAL.leatherLight);
      b.part('torso', 'round', 0.69, -0.04, s * 0.30, 0.06, 0.06, 0.06, PAL.brass, undefined, { noTint: true });
    }

    // ---- 3. STITCHED RED-GOLD FLIGHT SCARF (cleanly seated around neck base <= neck.y - 0.06!) ----
    const scarfY = 0.44; // neckOffset[1] = 0.58 -> strictly below chin/head!
    const scarfSegs = 12;
    for (let i = 0; i < scarfSegs; i++) {
      const a = (i / scarfSegs) * Math.PI * 2;
      const sx = Math.cos(a) * 0.54 + 0.05;
      const sz = Math.sin(a) * 0.58;
      const front = Math.max(0, Math.cos(a));
      const col = front > 0.65 ? PAL.scarfMid : i % 2 === 0 ? PAL.scarfRed : '#C93A26';
      b.part('torso', 'plushRound', sx, scarfY - front * 0.04, sz, 0.30, 0.22, 0.32, col);
    }
    // Sewn bright yellow-orange felt flame patch dead-center on the front scarf!
    b.part('torso', 'flame', 0.70, scarfY - 0.03, 0, 0.14, 0.26, 0.20, PAL.flameGold, undefined, { noTint: true });
    b.part('torso', 'flame', 0.73, scarfY - 0.05, 0, 0.10, 0.17, 0.13, PAL.flameOrange, undefined, { noTint: true });

    // Articulated fluttering red scarf tail on capeL (streams cleanly out LEFT-REAR, ZERO jetpack collision!).
    b.part('capeL', 'plushPanel', -0.06, -0.26, -0.22, 0.10, 0.54, 0.28, PAL.scarfRed, { pitch: 0.38, yaw: 0.26 });
    b.part('capeL', 'plushPanel', -0.14, -0.62, -0.40, 0.08, 0.42, 0.26, PAL.scarfMid, { pitch: 0.52, yaw: 0.32 });
    b.stitch('capeL', -0.08, -0.08, -0.16, -0.16, -0.76, -0.46, 0.020, PAL.flameGold);

    // ---- 4. WARM COCOA-BROWN PLUSH FACE (#7A4024 — NOT pitch black!) ----
    b.capsule('neck', 0, -0.08, 0, 0.02, 0.32, 0, 0.34, PAL.featherDark, 'plushRound');

    b.part('head', 'heroFur', 0, 0.02, 0, 1.14, 1.06, 1.16, PAL.feather);
    b.part('head', 'cheekFur', 0.14, -0.10, -0.45, 0.46, 0.40, 0.36, PAL.featherLight);
    b.part('head', 'cheekFur', 0.14, -0.10, 0.45, 0.46, 0.40, 0.36, PAL.featherLight);

    // Expressive dark button eyes (fiery amber glow in P2!) & thick dark brows.
    for (const s of [-1, 1] as const) {
      b.eye('head', 0.48, 0.03, s * 0.26, 0.10, PAL.eye, '#FFF5DC', p2, '#FF7B24');
      b.capsule('head', 0.50, 0.20, s * 0.40, 0.56, 0.11, s * 0.09, 0.048, PAL.brow, 'plushBlock', { noTint: true });
    }

    // Wide open shouting orange aviator beak!
    b.part('head', 'plushRound', 0.56, -0.08, 0, 0.44, 0.18, 0.42, PAL.beak);
    b.part('head', 'plushRound', 0.70, -0.09, 0, 0.22, 0.13, 0.30, PAL.beak);
    b.part('head', 'round', 0.64, -0.01, -0.08, 0.04, 0.03, 0.03, '#984C10');
    b.part('head', 'round', 0.64, -0.01, 0.08, 0.04, 0.03, 0.03, '#984C10');
    b.part('jaw', 'plushRound', 0.12, -0.06, 0, 0.34, 0.11, 0.32, PAL.beakLow, { roll: -0.24 });
    b.part('jaw', 'plushRound', 0.08, -0.02, 0, 0.22, 0.07, 0.20, PAL.beakMouth, { roll: -0.18 });

    // ---- 5. LEATHER AVIATOR HELMET, BRASS GOGGLES & LAYERED FLAME MOHAWK (hatSocket) ----
    // Stitched leather flight cap hugging crown & back of head.
    b.part('hatSocket', 'plushRound', -0.04, 0.06, 0, 1.20, 0.78, 1.24, PAL.leather);
    b.part('hatSocket', 'plushPanel', -0.08, 0.20, 0, 1.12, 0.46, 0.18, PAL.leatherDeep);
    // Cream shearling fur trim & chunky dark-leather + brass ear-cups on left/right temples!
    for (const s of [-1, 1] as const) {
      b.part('hatSocket', 'heroFur', 0.08, -0.22, s * 0.56, 0.32, 0.46, 0.18, PAL.shearling);
      b.part('hatSocket', 'plushHorizontalDrum', -0.02, -0.22, s * 0.62, 0.36, 0.36, 0.16, PAL.leatherDeep);
      b.part('hatSocket', 'plushHorizontalDrum', -0.02, -0.22, s * 0.67, 0.26, 0.26, 0.08, PAL.brass, undefined, { noTint: true });
      b.part('hatSocket', 'round', -0.02, -0.22, s * 0.70, 0.14, 0.14, 0.06, PAL.leather);
      // Goggle leather strap hugging helmet side.
      b.capsule('hatSocket', 0.38, 0.08, s * 0.48, -0.44, 0.02, s * 0.56, 0.055, PAL.leatherDeep, 'plushBlock');
    }

    // Oversized shiny brass-rimmed aviator goggles resting cleanly ABOVE eyes on forehead!
    b.capsule('hatSocket', 0.52, 0.08, -0.10, 0.52, 0.08, 0.10, 0.045, PAL.brass, 'smooth', { noTint: true });
    for (const s of [-1, 1] as const) {
      const gx = 0.48;
      const gy = 0.08;
      const gz = s * 0.25;
      // Thick brass circular lens bezel.
      b.part('hatSocket', 'plushDrum', gx, gy, gz, 0.36, 0.12, 0.36, PAL.brass, { roll: -HALF_PI + 0.18, yaw: -s * 0.24 }, { noTint: true });
      // Warm reflective amber lens glass + bright gold catchlight glint.
      b.part('hatSocket', 'plushDrum', gx + 0.03, gy + 0.01, gz, 0.28, 0.09, 0.28, PAL.goggleLens, { roll: -HALF_PI + 0.18, yaw: -s * 0.24 }, { noTint: true });
      b.part('hatSocket', 'round', gx + 0.07, gy + 0.07, gz - s * 0.05, 0.06, 0.08, 0.10, PAL.goggleGlint, undefined, { noTint: true });
    }

    // BOLD LAYERED FIERY ORANGE-GOLD FEATHERED MOHAWK CREST (5 swept flame plumes along crown!).
    const crestSpecs: readonly [number, number, number, number, number][] = [
      // [lx, ly, height, width, rollBack]
      [0.24, 0.42, 0.46, 0.22, 0.16],
      [0.06, 0.54, 0.68, 0.28, 0.30],
      [-0.14, 0.56, 0.64, 0.26, 0.44],
      [-0.32, 0.48, 0.52, 0.22, 0.58],
      [-0.46, 0.34, 0.38, 0.18, 0.72],
    ];
    for (let i = 0; i < crestSpecs.length; i++) {
      const [cx, cy, ch, cw, croll] = crestSpecs[i];
      const scaleH = ch * (p2 ? 1.15 : 1.0) * (1 + boost * 0.14);
      // Outer crimson-red felt flame silhouette.
      b.part('hatSocket', 'flame', cx, cy, 0, cw * 1.15, scaleH, cw * 0.72, PAL.flameRed, { roll: croll }, { noTint: true });
      // Mid blazing orange inner layer.
      b.part('hatSocket', 'flame', cx + 0.04, cy - 0.03, 0, cw * 0.86, scaleH * 0.78, cw * 0.58, PAL.flameOrange, { roll: croll - 0.04 }, { noTint: true });
      // Bright golden-yellow core flame.
      b.part('hatSocket', 'flame', cx + 0.07, cy - 0.06, 0, cw * 0.54, scaleH * 0.54, cw * 0.44, PAL.flameGold, { roll: croll - 0.06 }, { noTint: true });
      if (p2 || boost > 0.2) {
        b.glow('hatSocket', 'flame', cx + 0.02, cy + 0.02, 0, cw * 0.76, scaleH * 0.85, cw * 0.52, PAL.flameGold, 0.42 + boost * 0.35, { roll: croll });
      }
    }

    // ---- 6. TWIN TURBINE FUEL-CELL JETPACK (backProp — ZERO scarf clipping!) ----
    // Central crimson-and-brass fuel manifold bridge.
    b.part('backProp', 'plushBlock', 0.06, 0.14, 0, 0.26, 0.38, 0.78, PAL.scarfRed);
    b.part('backProp', 'plushPanel', 0.02, 0.26, 0, 0.22, 0.12, 0.86, PAL.brass, undefined, { noTint: true });
    b.part('backProp', 'round', -0.08, 0.14, 0, 0.16, 0.16, 0.16, PAL.brassDark);
    b.glow('backProp', 'round', -0.14, 0.14, 0, 0.10, 0.10, 0.10, PAL.flameGold, 0.55 + boost * 0.4);

    // Twin angled fuel-cell turbine cans + roaring thruster nozzles!
    for (const s of [-1, 1] as const) {
      const tz = s * 0.40;
      const tilt = s * 0.10;
      // Main gunmetal turbine cylinder.
      b.part('backProp', 'plushDrum', -0.04, 0.12, tz, 0.40, 0.82, 0.40, PAL.gunmetal, { pitch: tilt });
      // Top brass turbine intake ring & dark fan cap.
      b.part('backProp', 'plushDrum', -0.04, 0.52, tz + s * 0.04, 0.44, 0.14, 0.44, PAL.brass, { pitch: tilt }, { noTint: true });
      b.part('backProp', 'plushDrum', -0.04, 0.56, tz + s * 0.04, 0.30, 0.08, 0.30, PAL.gunmetalDark, { pitch: tilt });
      // Crimson fuel stripe band around canister mid.
      b.part('backProp', 'plushDrum', -0.04, 0.14, tz, 0.42, 0.16, 0.42, PAL.flameRed, { pitch: tilt });
      // Lower thruster nozzle bell.
      b.part('backProp', 'plushCone', -0.04, -0.34, tz - s * 0.04, 0.34, 0.26, 0.34, PAL.gunmetalDark, { pitch: tilt });
      b.part('backProp', 'plushDrum', -0.04, -0.44, tz - s * 0.05, 0.30, 0.08, 0.30, PAL.brass, { pitch: tilt }, { noTint: true });

      // Compact warm nozzle pilot flame in idle; roars bright downward on move, boost, strafe & Phase 2!
      const thrustAct = Math.min(1, move * 0.85 + boost * 1.2 + (p2 ? 0.45 : 0));
      const jetLen = (0.15 + 0.56 * thrustAct) * flamePulse;
      const jetW = 0.17 + 0.12 * thrustAct;
      const nozzleY = -0.47 - jetLen * 0.46;
      const nozzleZ = tz - s * 0.05;
      b.part('backProp', 'flame', -0.04, nozzleY, nozzleZ, jetW, jetLen, jetW, PAL.flameOrange, { pitch: Math.PI + tilt }, { noTint: true });
      b.glow('backProp', 'flame', -0.04, nozzleY + jetLen * 0.12, nozzleZ, jetW * 0.72, jetLen * 0.72, jetW * 0.72, PAL.flameGold, 0.36 + 0.42 * thrustAct, { pitch: Math.PI + tilt });
      if (thrustAct > 0.25) {
        b.glow('backProp', 'flame', -0.04, nozzleY + jetLen * 0.22, nozzleZ, jetW * 0.46, jetLen * 0.52, jetW * 0.46, PAL.flameHot, 0.48 * thrustAct, { pitch: Math.PI + tilt });
      }
    }

    // ---- 7. AVIATOR SHOULDERS, SLEEVES & GLOVES ----
    for (const s of [-1, 1] as const) {
      const sh = s < 0 ? 'shoulderL' : 'shoulderR';
      const ua = s < 0 ? 'upperArmL' : 'upperArmR';
      const fa = s < 0 ? 'forearmL' : 'forearmR';
      const hd = s < 0 ? 'handL' : 'handR';

      // Squadron winged-star shoulder patch (from flameace.webp!).
      b.part(sh, 'plushPanel', 0, 0.10, s * 0.10, 0.34, 0.22, 0.14, PAL.leatherDeep, { pitch: s * 0.25 });
      b.part(sh, 'plushPanel', 0, 0.10, s * 0.16, 0.24, 0.09, 0.06, PAL.brass, { pitch: s * 0.25 }, { noTint: true });

      b.capsule(ua, 0, 0, 0, 0, -0.36, 0, 0.17, PAL.leather, 'plushRound');
      b.capsule(fa, 0, 0, 0, 0, -0.34, 0, 0.15, PAL.leather, 'plushRound');
      b.part(fa, 'plushDrum', 0, -0.28, 0, 0.33, 0.12, 0.33, PAL.shearling);
      b.part(hd, 'plushRound', 0.06, 0, 0, 0.23, 0.20, 0.22, PAL.leatherDeep);
    }

    // Compact brass pilot-flame igniter cuff on right weaponSocketR (complements SMG/rotary cannon without colliding!).
    b.part('weaponSocketR', 'plushDrum', 0.04, -0.08, 0, 0.11, 0.16, 0.11, PAL.brass, { roll: -HALF_PI }, { noTint: true });
    b.glow('weaponSocketR', 'round', 0.16, -0.08, 0, 0.09, 0.09, 0.09, PAL.flameGold, 0.6 + boost * 0.35);
  },
};

registerBossModel(FLAME_ACE_MODEL);
