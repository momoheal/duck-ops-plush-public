import type { Enemy } from '../../game';
import { registerBossModel } from '../registry';
import type { BossActionState, BossModelDef, BossPartBuilder, BossRigInstance } from '../types';

const PAL = {
  feather: '#EFF3F5',
  featherShade: '#DCE5EA',
  brow: '#253238',
  eye: '#151C22',
  beak: '#F29A2E',
  beakLow: '#DC8220',
  beakMouth: '#BF6038',
  parka: '#1E6070',
  parkaLight: '#2A7588',
  parkaDeep: '#154452',
  fleece: '#F0F3F2',
  fleeceShade: '#DFE6E8',
  harness: '#253036',
  goggleFrame: '#1A2D35',
  goggleGlass: '#38E8D0',
  radarBg: '#0E2E36',
  radarCyan: '#3CF5DC',
  beaconCyan: '#32F2FF',
  dishFace: '#C8D8E0',
  dishBack: '#264B58',
  packBody: '#2A3E48',
  hazardAmber: '#DC9A32',
  boot: '#22313A',
  foot: '#E48C2A',
};

const HALF_PI = Math.PI * 0.5;

export const RADAR_WARDEN_MODEL: BossModelDef = {
  id: 'radarWarden',
  species: 'waterfowl',
  proportions: {
    pelvisY: 0.66,
    spineLen: 0.24,
    torsoLen: 0.36,
    torsoLength: 1.56,
    torsoHeight: 1.28,
    torsoWidth: 1.52,
    neckOffset: [0.06, 0.60, 0],
    headOffset: [0.04, 0.46, 0],
    jawOffset: [0.45, -0.14, 0],
    hatOffset: [0.00, 0.34, 0],
    shoulderOffset: [0.04, 0.28, 0.90],
    upperArmLen: 0.40,
    forearmLen: 0.36,
    handLen: 0.20,
    hipOffset: [0.02, -0.06, 0.40],
    thighLen: 0.34,
    shinLen: 0.32,
    backPropOffset: [-0.92, 0.16, 0],
    weaponHand: 'right',
    hasCape: false,
    hasJaw: true,
    hasTail: false,
    hasWings: false,
  },
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.16, 0.04, 0],
    scale: 0.66,
  },

  poseHook(rig: BossRigInstance, state: BossActionState, _e: Enemy): void {
    if (state.deathProgress > 0.001) return;
    const b = rig.bones;
    const t = state.time;
    const move = state.moveSpeed;
    const scan = Math.max(state.windup, state.activeHold, state.castSnap * 0.85);
    const kick = state.kick;
    const qMul = state.quiet ? 0.35 : 1;
    const shZ = rig.clearances.shoulderClearZ;

    // Continuously pan parabolic radar dish on backProp (faster lock-on sweep during scan & P2!).
    const scanSpeed = state.phase2 ? 2.6 : 1.5;
    const dishPan = scan > 0.15
      ? Math.sin(t * 5.2) * 0.22 * (1 - scan * 0.7) // narrows onto target during lock-on!
      : Math.sin(t * scanSpeed) * 0.58 * qMul;
    const dishTilt = -0.06 + scan * 0.12;
    b.backProp.rotation.set(0, dishPan, dishTilt);

    // Subtle marksman steadiness during scan lock-on.
    if (scan > 0.01) {
      b.torso.rotation.y -= 0.16 * scan;
      b.head.rotation.y += 0.14 * scan;
    }

    // Right arm: arctic marksman rifle aim on weaponSocketR (raises into crisp sniper bead on scan!).
    rig.solveArmIK(
      1,
      0.76 - kick * 0.22 + scan * 0.10,
      1.16 + scan * 0.14 + Math.sin(state.walkPhase) * 0.03 * move,
      shZ + 0.08 - scan * 0.06,
      0.92,
      { yaw: 0.06 + scan * 0.08, pitch: 0, roll: 0.04 + kick * 0.26 + scan * 0.04 },
    );

    // Left arm: tactical recon brace / wrist-scanner pose cleanly outside left flank.
    const swingL = Math.sin(state.walkPhase) * 0.14 * move;
    rig.solveArmIK(
      -1,
      0.44 + swingL + scan * 0.34,
      1.04 + scan * 0.16,
      -(shZ + 0.12 - scan * 0.14),
      0.96,
      { yaw: -0.34 - scan * 0.24, pitch: 0.08, roll: 0.18 + scan * 0.16 },
    );
  },

  build(b: BossPartBuilder, state: BossActionState, _e: Enemy): void {
    const p2 = state.phase2;
    const scan = Math.max(state.windup, state.activeHold, state.castSnap);
    const t = state.time;
    const beaconPulse = 0.65 + Math.sin(t * (scan > 0.1 ? 14 : 4.5)) * 0.25;

    // ---- 1. QUILTED PARKA HEM & ARCTIC SNOW BOOTS ----
    b.part('pelvis', 'plushRound', 0, 0.05, 0, 1.38, 0.56, 1.40, PAL.parkaDeep);
    b.part('pelvis', 'plushDrum', 0, -0.10, 0, 1.44, 0.30, 1.46, PAL.parka);
    b.part('pelvis', 'plushDrum', 0, -0.24, 0, 1.48, 0.13, 1.50, PAL.fleece);

    for (const s of [-1, 1] as const) {
      const thigh = s < 0 ? 'thighL' : 'thighR';
      const shin = s < 0 ? 'shinL' : 'shinR';
      const foot = s < 0 ? 'footL' : 'footR';
      b.capsule(thigh, 0, 0, 0, 0, -0.34, 0, 0.18, PAL.parkaDeep, 'plushRound');
      b.capsule(shin, 0, 0, 0, 0, -0.30, 0, 0.15, PAL.boot, 'plushRound');
      b.part(shin, 'plushDrum', 0, -0.05, 0, 0.33, 0.11, 0.33, PAL.fleece);
      b.part(foot, 'plushRound', 0.13, 0.05, 0, 0.58, 0.16, 0.36, PAL.foot);
    }

    // ---- 2. QUILTED SNOW PARKA TORSO, FLEECE COLLAR & GLOWING CHEST RADAR SCREEN ----
    b.part('spine', 'plushRound', 0, 0.06, 0, 1.44, 0.56, 1.42, PAL.parka);
    b.part('torso', 'plushRound', 0, 0.02, 0, 1.50, 1.22, 1.48, PAL.parka);
    // Horizontal quilted puffer baffle ribs.
    b.part('torso', 'plushDrum', 0, -0.20, 0, 1.52, 0.14, 1.50, PAL.parkaDeep);
    b.part('torso', 'plushDrum', 0, 0.12, 0, 1.48, 0.12, 1.46, PAL.parkaLight);

    // Dark tactical chest harness straps + glowing cyan status LEDs.
    for (const s of [-1, 1] as const) {
      b.capsule('torso', 0.62, 0.42, s * 0.42, 0.66, -0.34, s * 0.34, 0.058, PAL.harness, 'plushBlock');
      b.glow('torso', 'plushBlock', 0.69, 0.24, s * 0.40, 0.04, 0.06, 0.08, PAL.beaconCyan, 0.85);
      b.glow('torso', 'plushBlock', 0.70, 0.12, s * 0.39, 0.04, 0.06, 0.08, PAL.beaconCyan, 0.75);
    }
    b.capsule('torso', 0.70, 0.14, -0.44, 0.70, 0.14, 0.44, 0.052, PAL.harness, 'plushBlock');

    // Fluffy white fleece collar fur seated cleanly below neck.y - 0.08!
    const collarY = 0.45; // neckOffset[1] = 0.60 -> 0.15 clearance below neck!
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const fx = Math.cos(a) * 0.58 + 0.04;
      const fz = Math.sin(a) * 0.64;
      const frontDip = Math.max(0, Math.cos(a)) * 0.06;
      b.part('torso', 'heroFur', fx, collarY - frontDip, fz, 0.32, 0.24, 0.32, i % 2 === 0 ? PAL.fleece : PAL.fleeceShade);
    }

    // GLOWING CYAN CHEST RADAR SCREEN WITH SWEEPING BLIP NEEDLE!
    const rx = 0.78;
    const ry = 0.14;
    b.part('torso', 'plushBlock', rx, ry, 0, 0.14, 0.44, 0.44, PAL.harness);
    b.part('torso', 'plushBlock', rx + 0.05, ry, 0, 0.06, 0.36, 0.36, PAL.radarBg, undefined, { noTint: true });
    // Glowing concentric radar rings facing forward (+X -> roll = -HALF_PI).
    b.glow('torso', 'ring', rx + 0.09, ry, 0, 0.31, 0.31, 0.31, PAL.radarCyan, 0.88, { roll: -HALF_PI });
    b.glow('torso', 'ring', rx + 0.09, ry, 0, 0.17, 0.17, 0.17, PAL.radarCyan, 0.72, { roll: -HALF_PI });
    // Sweeping radar blip needle rotating smoothly in the vertical YZ plane!
    const sweepAng = t * (p2 ? 4.4 : 2.8);
    const ny = Math.cos(sweepAng) * 0.14;
    const nz = Math.sin(sweepAng) * 0.14;
    b.capsule('torso', rx + 0.095, ry, 0, rx + 0.095, ry + ny, nz, 0.014, PAL.beaconCyan, 'smooth', { glow: true, noTint: true });
    // Blinking radar target blip dot.
    const blipPulse = 0.55 + 0.45 * Math.sin(sweepAng * 2);
    b.glow('torso', 'round', rx + 0.10, ry + 0.06, 0.07, 0.05, 0.06, 0.06, '#FFFFFF', blipPulse);

    // ---- 3. SNOW-WHITE ARCTIC DUCK HEAD, CRISP VISIBLE EYES & TRANSLUCENT CYAN GOGGLES ----
    b.capsule('neck', 0, -0.08, 0, 0.02, 0.32, 0, 0.34, PAL.feather, 'plushRound');

    b.part('head', 'heroFur', 0, 0.02, 0, 1.14, 1.08, 1.18, PAL.feather);
    b.part('head', 'cheekFur', 0.14, -0.10, -0.45, 0.44, 0.40, 0.36, PAL.featherShade);
    b.part('head', 'cheekFur', 0.14, -0.10, 0.45, 0.44, 0.40, 0.36, PAL.featherShade);

    // 100% CRISP VISIBLE EYES + fierce furrowed brows (NO opaque teal sausage blocking eyes!).
    for (const s of [-1, 1] as const) {
      b.part('head', 'round', 0.44, 0.04, s * 0.26, 0.16, 0.24, 0.24, '#FFFFFF', undefined, { noTint: true });
      b.eye('head', 0.49, 0.04, s * 0.25, 0.095, PAL.eye, '#FFFFFF', p2, PAL.beaconCyan);
      b.capsule('head', 0.51, 0.20, s * 0.38, 0.56, 0.12, s * 0.08, 0.042, PAL.brow, 'plushBlock', { noTint: true });
    }

    // Translucent cyan arctic HUD goggles framing AROUND the eyes (clean hollow rubber rim + sheer glass tint!).
    // Top rim bar cleanly above brows (ly = +0.29), bottom rims curving below eyes (ly = -0.14), dipping at beak bridge.
    b.capsule('head', 0.56, 0.28, -0.42, 0.60, 0.30, 0, 0.036, PAL.goggleFrame, 'smooth');
    b.capsule('head', 0.56, 0.28, 0.42, 0.60, 0.30, 0, 0.036, PAL.goggleFrame, 'smooth');
    b.capsule('head', 0.54, -0.13, -0.42, 0.60, -0.02, 0, 0.036, PAL.goggleFrame, 'smooth');
    b.capsule('head', 0.54, -0.13, 0.42, 0.60, -0.02, 0, 0.036, PAL.goggleFrame, 'smooth');
    for (const s of [-1, 1] as const) {
      b.capsule('head', 0.56, 0.28, s * 0.42, 0.54, -0.13, s * 0.42, 0.038, PAL.goggleFrame, 'smooth');
      b.capsule('head', 0.54, 0.08, s * 0.44, 0.04, 0.06, s * 0.60, 0.040, PAL.goggleFrame, 'smooth');
    }
    // Sheer translucent cyan glass lens (alpha 0.22 so eyes remain razor-sharp underneath!).
    b.glow('head', 'plushPanel', 0.58, 0.09, 0, 0.04, 0.34, 0.80, PAL.goggleGlass, 0.22);
    // Crisp glowing HUD targeting reticle on the right lens (signature touch from concept art!).
    b.glow('head', 'ring', 0.61, 0.08, 0.25, 0.24, 0.24, 0.24, PAL.beaconCyan, 0.55 + scan * 0.35, { roll: -HALF_PI });
    b.glow('head', 'ring', 0.61, 0.08, 0.25, 0.12, 0.12, 0.12, PAL.beaconCyan, 0.45 + scan * 0.35, { roll: -HALF_PI });

    // Shouting golden-orange duck beak (upper on head, hinged lower on jaw).
    b.part('head', 'plushRound', 0.56, -0.10, 0, 0.44, 0.18, 0.40, PAL.beak);
    b.part('head', 'plushRound', 0.70, -0.11, 0, 0.22, 0.13, 0.28, PAL.beak);
    b.part('jaw', 'plushRound', 0.11, -0.06, 0, 0.34, 0.11, 0.30, PAL.beakLow, { roll: -0.22 });
    b.part('jaw', 'plushRound', 0.08, -0.02, 0, 0.22, 0.07, 0.18, PAL.beakMouth, { roll: -0.16 });

    // ---- 4. QUILTED PARKA HOOD, FLUFFY WHITE FLEECE HOOD TRIM, HEADPHONES & TWIN ANTENNAS (hatSocket) ----
    // Quilted deep teal parka hood wrapping crown & back of head.
    b.part('hatSocket', 'plushRound', -0.08, 0.12, 0, 1.24, 0.90, 1.28, PAL.parka);
    b.part('hatSocket', 'plushRound', -0.20, -0.14, 0, 1.06, 0.78, 1.22, PAL.parkaDeep);
    // Quilt stitch lines over hood crown.
    b.stitch('hatSocket', -0.52, 0.40, 0, 0.36, 0.46, 0, 0.026, PAL.parkaDeep);
    b.stitch('hatSocket', -0.44, 0.30, -0.34, 0.28, 0.36, -0.30, 0.024, PAL.parkaDeep);
    b.stitch('hatSocket', -0.44, 0.30, 0.34, 0.28, 0.36, 0.30, 0.024, PAL.parkaDeep);

    // Fluffy white fleece fur hood rim arching cleanly over the goggle brow & framing the face!
    const trimCount = 11;
    for (let i = 0; i < trimCount; i++) {
      const u = (i / (trimCount - 1)) * 2 - 1; // -1..+1
      const ang = u * Math.PI * 0.58;
      const tz = Math.sin(ang) * 0.62;
      const ty = Math.cos(ang) * 0.42 - 0.06;
      const tx = 0.42 - Math.abs(u) * 0.22;
      b.part('hatSocket', 'heroFur', tx, ty, tz, 0.26, 0.26, 0.26, i % 2 === 0 ? PAL.fleece : PAL.fleeceShade);
    }

    // Chunky teal tactical headphones & twin angled antenna masts with glowing cyan beacon orbs!
    for (const s of [-1, 1] as const) {
      // Ear-cup headphone assembly.
      b.part('hatSocket', 'plushHorizontalDrum', -0.02, -0.26, s * 0.66, 0.42, 0.42, 0.18, PAL.harness);
      b.part('hatSocket', 'plushHorizontalDrum', -0.02, -0.26, s * 0.73, 0.34, 0.34, 0.10, PAL.parkaLight);
      b.part('hatSocket', 'round', -0.02, -0.26, s * 0.77, 0.16, 0.16, 0.06, PAL.parkaDeep);

      // Angled dark antenna mast rising cleanly outside hood with glowing cyan beacon orb!
      b.part('hatSocket', 'plushDrum', -0.04, 0.22, s * 0.50, 0.13, 0.16, 0.13, PAL.harness, { pitch: s * 0.34 });
      b.capsule('hatSocket', -0.04, 0.24, s * 0.50, -0.06, 0.76, s * 0.68, 0.036, PAL.harness, 'smooth');
      b.part('hatSocket', 'round', -0.06, 0.80, s * 0.70, 0.17, 0.17, 0.17, PAL.beaconCyan, undefined, { noTint: true });
      b.glow('hatSocket', 'round', -0.06, 0.80, s * 0.70, 0.26, 0.26, 0.26, PAL.beaconCyan, beaconPulse);
    }

    // ---- 5. ARCTIC COMMS PACK + TRUE CONCAVE PARABOLIC RADAR DISH + ROTATING FEED HORN (backProp) ----
    // Compact backpack housing with hazard stripes (clearly behind torso & hood!).
    b.part('backProp', 'plushBlock', 0.02, 0.02, 0, 0.46, 0.78, 0.86, PAL.packBody);
    b.part('backProp', 'plushPanel', -0.20, -0.14, 0, 0.08, 0.16, 0.72, PAL.hazardAmber, undefined, { noTint: true });
    b.part('backProp', 'plushDrum', 0.02, 0.36, 0, 0.34, 0.18, 0.34, PAL.harness);

    // Gimbal riser mast stepping cleanly back & up behind the hood (ZERO head/ear/antenna clipping!).
    const dx = -0.22;
    const dy = 0.94;
    b.capsule('backProp', 0.0, 0.40, 0, dx, dy - 0.12, 0, 0.068, PAL.harness, 'smooth');
    b.part('backProp', 'round', dx, dy - 0.08, 0, 0.20, 0.20, 0.20, PAL.packBody);

    // TRUE CONCAVE PARABOLIC RADAR DISH ('dish' geometry opens along +Y; roll = -Math.PI*0.36 aims concave bowl forward-up!).
    const dishRoll = -Math.PI * 0.36;
    b.part('backProp', 'dish', dx, dy, 0, 1.06, 0.48, 1.06, PAL.dishFace, { roll: dishRoll }, { noTint: true });
    b.part('backProp', 'dish', dx - 0.04, dy - 0.02, 0, 1.08, 0.36, 1.08, PAL.dishBack, { roll: dishRoll });
    b.glow('backProp', 'ring', dx + 0.16, dy + 0.08, 0, 1.06, 1.06, 1.06, PAL.radarCyan, 0.42 + scan * 0.45, { roll: dishRoll });

    // Rotating tripod feed-horn emitter inside the concave dish bowl!
    // Axis of the dish points along (+sin(|dishRoll|), +cos(|dishRoll|), 0) = (+0.905, +0.426, 0).
    const axX = Math.sin(-dishRoll);
    const axY = Math.cos(-dishRoll);
    const tipX = dx + axX * 0.48;
    const tipY = dy + axY * 0.48;
    const spin = t * (scan > 0.1 ? 7.5 : 2.6);
    for (let i = 0; i < 3; i++) {
      const a = spin + (i * Math.PI * 2) / 3;
      const rRim = 0.38;
      // Tangent circle on the dish face perpendicular to (axX, axY, 0):
      const bx = dx + axX * 0.12 + (-axY * Math.cos(a)) * rRim;
      const by = dy + axY * 0.12 + (axX * Math.cos(a)) * rRim;
      const bz = Math.sin(a) * rRim;
      b.capsule('backProp', bx, by, bz, tipX, tipY, 0, 0.018, PAL.harness, 'smooth');
    }
    b.capsule('backProp', dx + axX * 0.04, dy + axY * 0.04, 0, tipX, tipY, 0, 0.036, PAL.packBody, 'smooth');
    b.part('backProp', 'round', tipX, tipY, 0, 0.14, 0.14, 0.14, PAL.beaconCyan, undefined, { noTint: true });
    b.glow('backProp', 'round', tipX, tipY, 0, 0.24, 0.24, 0.24, PAL.beaconCyan, 0.65 + scan * 0.35);

    // ---- 6. PARKA SHOULDERS, QUILTED SLEEVES & FLUFFY WHITE FLEECE CUFFS ----
    for (const s of [-1, 1] as const) {
      const sh = s < 0 ? 'shoulderL' : 'shoulderR';
      const ua = s < 0 ? 'upperArmL' : 'upperArmR';
      const fa = s < 0 ? 'forearmL' : 'forearmR';
      const hd = s < 0 ? 'handL' : 'handR';

      // Armored arctic shoulder pad with miniature radar insignia ring.
      b.part(sh, 'plushPanel', 0, 0.10, s * 0.10, 0.40, 0.18, 0.34, PAL.parkaDeep, { pitch: s * 0.24 });
      b.glow(sh, 'ring', 0, 0.14, s * 0.24, 0.16, 0.16, 0.16, PAL.radarCyan, 0.65, { pitch: HALF_PI + s * 0.24 });

      // Quilted sleeves + thick fluffy white fleece cuff fur!
      b.capsule(ua, 0, 0, 0, 0, -0.38, 0, 0.18, PAL.parka, 'plushRound');
      b.capsule(fa, 0, 0, 0, 0, -0.34, 0, 0.16, PAL.parka, 'plushRound');
      b.part(fa, 'heroFur', 0, -0.28, 0, 0.38, 0.18, 0.38, PAL.fleece);

      // Dark arctic tactical mittens.
      b.part(hd, 'plushRound', 0.06, 0, 0, 0.24, 0.21, 0.23, PAL.harness);
    }

    // Subtle cyan laser-designator glint on right marksman rifle socket during scan lock-on.
    if (scan > 0.1 || p2) {
      b.glow('weaponSocketR', 'round', 0.44, 0.05, 0, 0.12, 0.12, 0.12, PAL.beaconCyan, 0.5 + scan * 0.45);
    }
  },
};

registerBossModel(RADAR_WARDEN_MODEL);
