import type { Enemy } from '../../game';
import { registerBossModel } from '../registry';
import type { BossActionState, BossModelDef, BossPartBuilder, BossProportions, BossRigInstance } from '../types';

const PROPORTIONS: BossProportions = {
  pelvisY: 0.7,
  spineLen: 0.2,
  torsoLen: 0.34,
  torsoLength: 1.3,
  torsoHeight: 1.08,
  torsoWidth: 1.38,
  neckOffset: [0.1, 0.52, 0],
  headOffset: [0.06, 0.36, 0],
  jawOffset: [0.38, -0.1, 0],
  hatOffset: [0, 0.42, 0],
  shoulderOffset: [0.08, 0.18, 0.78],
  upperArmLen: 0.34,
  forearmLen: 0.32,
  handLen: 0.16,
  hipOffset: [0.02, -0.06, 0.4],
  thighLen: 0.34,
  shinLen: 0.32,
  tailOffset: [-0.62, -0.14, 0],
  tailSegLen: 0.16,
  capeOffset: [-0.42, 0.34, 0],
  backPropOffset: [-0.76, 0.18, 0],
  weaponHand: 'right',
  hasWings: false,
  hasTail: true,
  hasCape: true,
  hasJaw: true,
};

const PAL = {
  cream: '#EFE5CE',
  creamBright: '#F7F1E2',
  creamShadow: '#DFD0B2',
  cheekPink: '#F2A4A6',
  beak: '#F29A2E',
  beakLower: '#DF8520',
  tongue: '#E88A76',
  eyeDark: '#261D18',
  browWarm: '#8C7056',
  browAngry: '#543A28',
  crownGold: '#EBB538',
  crownGoldBright: '#F7D25E',
  amberGem: '#E5941E',
  hibiscus: '#E85D7E',
  hibiscusDeep: '#CF4668',
  stamen: '#FFCA44',
  leafMain: '#5C7F32',
  leafBright: '#769B42',
  leafDark: '#486626',
  vineGold: '#E8BE48',
  broochGem: '#82AB3A',
  broochGlow: '#C4F066',
  wicker: '#B88446',
  wickerDark: '#91632E',
  wickerRim: '#D2A262',
  straw: '#E8D49E',
  egg: '#F6ECD6',
  eggSpeck: '#A87D52',
  footOrange: '#EE8F28',
} as const;

function poseBroodQueen(rig: BossRigInstance, state: BossActionState, _e: Enemy): void {
  const b = rig.bones;
  const t = state.time;
  const w = state.windup;
  const snap = state.castSnap;
  const p2 = state.phase2 ? 1 : 0;
  if (state.deathProgress > 0.01) {
    const d = state.deathProgress;
    b.backProp.rotation.z = 0.25 * d;
    return;
  }

  const quietMul = state.quiet ? 0.35 : 1;
  const cradle = state.custom.nurseryCradle;
  const summoning = /summon/i.test(state.skill) && (w > 0.01 || snap > 0.01 || state.activeHold > 0.01);

  // Gentle maternal nursery cradle sway when alive & idle/moving.
  const cradleWave = Math.sin(t * 2.7) * (0.06 + 0.09 * cradle) * quietMul;
  b.torso.rotation.x += cradleWave;
  b.head.rotation.x -= cradleWave * 0.7;
  b.head.rotation.z += 0.05 + (summoning ? 0.24 * w - 0.16 * snap : 0);

  // Joyful open singing beak during summon & cheerful idle micro-chatter!
  if (summoning) {
    b.jaw.rotation.z = -Math.min(0.62, 0.45 * w + 0.56 * snap);
  } else {
    b.jaw.rotation.z = -(0.14 + Math.max(0, Math.sin(t * 2.7) * 0.08 * quietMul));
  }

  // Arms open wide in maternal blessing during summon; otherwise hold SMG cleanly at right side.
  if (summoning) {
    const lift = Math.min(1, w * 1.15 + snap * 0.4);
    for (const s of [-1, 1] as const) {
      rig.solveArmIK(
        s,
        0.28 + 0.34 * snap,
        1.44 + 0.56 * lift - 0.22 * snap,
        s * (0.98 + 0.18 * lift),
        0.92,
        { pitch: -s * 0.2, yaw: 0, roll: 0.45 * lift - 0.35 * snap },
      );
    }
  } else {
    rig.solveArmIK(
      1,
      0.42 - state.kick * 0.12,
      1.18 + state.kick * 0.05,
      0.88,
      0.92,
      { pitch: 0.04, yaw: -0.05, roll: 0.1 + state.kick * 0.16 },
    );
    rig.solveArmIK(
      -1,
      0.28 + Math.sin(state.walkPhase) * 0.18 * state.moveSpeed,
      1.14 + Math.abs(cradleWave) * 0.4,
      -0.88,
      0.92,
      { pitch: -0.1, yaw: 0.12, roll: 0.2 },
    );
  }

  // Soft leaf shawl drapes smoothly and stays cleanly clear of the back woven brood basket!
  const leafSway = Math.sin(t * 3.1 + state.walkPhase * 0.5) * (0.05 + 0.08 * state.moveSpeed) * quietMul;
  b.cape.rotation.set(0, state.turnRate * 0.18, 0.06 + 0.12 * state.moveSpeed + 0.16 * w + leafSway);
  b.capeL.rotation.set(-0.14 - 0.22 * w, 0.14, leafSway);
  b.capeR.rotation.set(0.14 + 0.22 * w, -0.14, -leafSway);

  // Woven brood basket bounces subtly on walk and trembles excitedly during summon!
  const eggJiggle = summoning ? Math.sin(t * 24) * 0.08 * w * quietMul : Math.sin(state.walkPhase * 2) * 0.03 * state.moveSpeed;
  b.backProp.rotation.set(eggJiggle, 0, 0.04 + 0.08 * w + 0.04 * p2);
}

function buildBroodQueen(b: BossPartBuilder, state: BossActionState, _e: Enemy): void {
  const hatching =
    state.phase2 || (/summon/i.test(state.skill) && (state.windup > 0.08 || state.castSnap > 0.08));

  // =========================================================================
  // 1. PELVIS & PLUMP WARM MATRIARCH BELLY
  // =========================================================================
  b.part('pelvis', 'heroFur', -0.02, 0.02, 0, 1.18, 0.6, 1.26, PAL.cream);
  b.part('pelvis', 'plushRound', 0.24, -0.04, 0, 0.84, 0.48, 0.96, PAL.creamBright);

  // =========================================================================
  // 2. SPINE & TORSO (Cream plush matriarch + soft gold-veined felt leaf shawl)
  // =========================================================================
  b.part('spine', 'plushRound', 0, 0.1, 0, 1.12, 0.48, 1.2, PAL.cream);
  b.part('torso', 'heroFur', 0, 0.0, 0, 1.24, 1.06, 1.32, PAL.cream);
  b.part('torso', 'plushRound', 0.26, -0.08, 0, 0.84, 0.78, 0.96, PAL.creamBright);

  // Soft Verdant Felt Leaf Shawl draped smoothly over chest & shoulders (ZERO upward cactus spikes, ZERO basket clipping!).
  const frontLeafAngles = [-1.22, -0.82, -0.44, 0.44, 0.82, 1.22];
  for (let i = 0; i < frontLeafAngles.length; i++) {
    const a = frontLeafAngles[i];
    const lx = Math.cos(a) * 0.56 + 0.04;
    const lz = Math.sin(a) * 0.66;
    const ly = 0.28 + Math.abs(Math.sin(a)) * 0.04;
    // Lower broader felt leaf + upper slightly overlapping lighter leaf.
    b.part('torso', 'plushPanel', lx, ly - 0.1, lz, 0.14, 0.36, 0.3, PAL.leafDark, {
      yaw: -a,
      roll: -0.44,
    });
    b.part('torso', 'plushPanel', lx + Math.cos(a) * 0.04, ly, lz + Math.sin(a) * 0.04, 0.13, 0.3, 0.26, i % 2 === 0 ? PAL.leafMain : PAL.leafBright, {
      yaw: -a,
      roll: -0.36,
    });
    // Delicate golden embroidered vine midrib along each leaf!
    b.stitch(
      'torso',
      lx + Math.cos(a) * 0.08,
      ly + 0.09,
      lz + Math.sin(a) * 0.08,
      lx + Math.cos(a) * 0.13,
      ly - 0.14,
      lz + Math.sin(a) * 0.13,
      0.022,
      PAL.vineGold,
    );
  }
  // Golden floral brooch with olive-emerald teardrop gem clasping the shawl at chest center!
  const bx = 0.64;
  const by = 0.22;
  b.part('torso', 'plushRound', bx, by, 0, 0.1, 0.24, 0.22, PAL.crownGoldBright);
  b.part('torso', 'plushPanel', bx - 0.01, by + 0.06, -0.09, 0.07, 0.11, 0.08, PAL.crownGold, { pitch: -0.55 });
  b.part('torso', 'plushPanel', bx - 0.01, by + 0.06, 0.09, 0.07, 0.11, 0.08, PAL.crownGold, { pitch: 0.55 });
  b.part('torso', 'bud', bx + 0.04, by, 0, 0.09, 0.15, 0.11, PAL.broochGem, undefined, { noTint: true });
  if (hatching) {
    b.glow('torso', 'round', bx + 0.05, by, 0, 0.15, 0.22, 0.18, PAL.broochGlow, 0.65);
  }

  // Soft draped side leaf shawl panels on `capeL`/`capeR` (staying compact so `backProp` basket stays 100% clear!).
  b.part('cape', 'plushPanel', -0.02, -0.14, 0, 0.1, 0.36, 0.72, PAL.leafDark, { roll: 0.08 });
  b.part('capeL', 'plushPanel', 0.08, -0.18, -0.06, 0.12, 0.44, 0.36, PAL.leafMain, { yaw: 0.36, roll: 0.1 });
  b.stitch('capeL', 0.12, -0.02, -0.08, 0.12, -0.34, -0.12, 0.02, PAL.vineGold);
  b.part('capeR', 'plushPanel', 0.08, -0.18, 0.06, 0.12, 0.44, 0.36, PAL.leafMain, { yaw: -0.36, roll: 0.1 });
  b.stitch('capeR', 0.12, -0.02, 0.08, 0.12, -0.34, 0.12, 0.02, PAL.vineGold);

  // =========================================================================
  // 3. NECK & WARM CREAM PLUSH MATRIARCH HEAD (Happy lashey smile / P2 fierce mama!)
  // =========================================================================
  b.part('neck', 'plushRound', 0, 0.1, 0, 0.54, 0.42, 0.6, PAL.cream);

  b.part('head', 'heroFur', 0, 0.04, 0, 0.94, 0.86, 1.0, PAL.cream);
  for (const s of [-1, 1] as const) {
    // Soft puffy warm cream cheeks + rosy pink felt blush circles!
    b.part('head', 'cheekFur', 0.14, -0.12, s * 0.35, 0.44, 0.36, 0.42, PAL.creamBright);
    b.part('head', 'plushRound', 0.36, -0.12, s * 0.28, 0.12, 0.15, 0.18, PAL.cheekPink, { yaw: -s * 0.28 });

    if (state.phase2) {
      // Phase 2 protective fierce mama-duck eyes & angled brows!
      b.eye('head', 0.44, 0.04, s * 0.23, 0.072, PAL.eyeDark, '#fff9ec', true, PAL.broochGlow);
      b.capsule('head', 0.46, 0.15, s * 0.1, 0.38, 0.23, s * 0.34, 0.036, PAL.browAngry);
    } else {
      // Happy curved dark-lashed smiling eyes + outward eyelash flicks (matching plush-avatar-broodQueen.webp!).
      b.capsule('head', 0.46, 0.03, s * 0.14, 0.45, 0.09, s * 0.23, 0.032, PAL.eyeDark);
      b.capsule('head', 0.45, 0.09, s * 0.23, 0.41, 0.03, s * 0.33, 0.032, PAL.eyeDark);
      // Cute outward upturned lash flick!
      b.capsule('head', 0.41, 0.04, s * 0.32, 0.37, 0.09, s * 0.39, 0.022, PAL.eyeDark);
      // Soft friendly arched eyebrows.
      b.capsule('head', 0.43, 0.19, s * 0.13, 0.38, 0.22, s * 0.29, 0.03, PAL.browWarm);
    }
  }

  // Cheerful open orange duck beak (`head` upper bill + `jaw` lower bill + cute pink tongue!).
  b.part('head', 'plushRound', 0.5, -0.05, 0, 0.36, 0.14, 0.38, PAL.beak, { roll: 0.14 });
  for (const s of [-1, 1] as const) {
    b.part('head', 'round', 0.52, -0.01, s * 0.055, 0.028, 0.024, 0.028, PAL.browAngry, undefined, { noTint: true });
  }
  b.part('jaw', 'plushRound', 0.12, -0.03, 0, 0.3, 0.11, 0.32, PAL.beakLower, { roll: -0.08 });
  b.part('jaw', 'plushRound', 0.1, 0.01, 0, 0.18, 0.07, 0.18, PAL.tongue);

  // =========================================================================
  // 4. 5-POINT GOLDEN CROWN + ANCHORED 5-PETAL CORAL HIBISCUS (`hatSocket`)
  //    NO brown forehead saucer! Flower anchored DIRECTLY onto left crown base!
  // =========================================================================
  // Tilted slightly right like concept art; base drum hugs head top cleanly.
  b.part('hatSocket', 'plushDrum', 0, 0.04, 0.04, 0.58, 0.15, 0.6, PAL.crownGold, { pitch: 0.14 });
  // 5 ornate gold crown points with spherical ball finials & inlaid amber teardrop gems!
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const tall = i === 0 ? 0.3 : 0.22;
    const px = ca * 0.26;
    const pz = 0.04 + sa * 0.27;
    const py = 0.1 + tall * 0.45 - sa * 0.04;
    b.part('hatSocket', 'plushCone', px, py, pz, 0.15, tall, 0.15, PAL.crownGoldBright, { pitch: 0.14 });
    b.part('hatSocket', 'plushRound', px, py + tall * 0.54, pz, 0.11, 0.11, 0.11, PAL.crownGoldBright);
    if (i === 0 || i === 1 || i === 4) {
      b.part('hatSocket', 'bud', px * 1.12, py - 0.02, pz * 1.06, 0.08, 0.12, 0.08, PAL.amberGem, undefined, {
        noTint: true,
      });
    }
  }

  // LARGE 5-PETAL CORAL-PINK HIBISCUS FLOWER anchored DIRECTLY onto the left side of the crown (`-lz`)!
  const fx = 0.16;
  const fy = 0.08;
  const fz = -0.34;
  // Two verdant green felt leaves tucked neatly beneath the hibiscus against the crown & temple!
  b.part('hatSocket', 'plushPanel', fx - 0.06, fy - 0.16, fz - 0.08, 0.09, 0.22, 0.14, PAL.leafMain, {
    yaw: 0.45,
    pitch: -0.62,
  });
  b.part('hatSocket', 'plushPanel', fx - 0.1, fy - 0.08, fz - 0.14, 0.08, 0.2, 0.13, PAL.leafBright, {
    yaw: 0.65,
    pitch: -0.95,
  });
  // 5 lush radial coral-pink petals facing forward-and-left (perpendicular to normal (+0.87, 0, -0.50))!
  for (let p = 0; p < 5; p++) {
    const pa = (p / 5) * Math.PI * 2 + 0.18;
    const py = Math.cos(pa) * 0.14;
    const pt = Math.sin(pa) * 0.14;
    const pxOff = pt * 0.5;
    const pzOff = pt * 0.87;
    b.part(
      'hatSocket',
      'plushRound',
      fx + pxOff,
      fy + py,
      fz + pzOff,
      0.11,
      0.2,
      0.2,
      p % 2 === 0 ? PAL.hibiscus : PAL.hibiscusDeep,
      { yaw: 0.52 },
    );
  }
  // Golden yellow hibiscus stamen stem + pollen cluster right at flower center!
  b.capsule('hatSocket', fx, fy, fz, fx + 0.09, fy + 0.02, fz - 0.08, 0.028, PAL.stamen);
  b.part('hatSocket', 'plushRound', fx + 0.1, fy + 0.03, fz - 0.09, 0.09, 0.09, 0.09, PAL.stamen);
  b.part('hatSocket', 'plushRound', fx + 0.11, fy + 0.07, fz - 0.06, 0.055, 0.055, 0.055, PAL.crownGoldBright);
  b.part('hatSocket', 'plushRound', fx + 0.08, fy - 0.01, fz - 0.12, 0.055, 0.055, 0.055, PAL.crownGoldBright);

  // =========================================================================
  // 5. WOVEN WICKER BROOD NEST BASKET WITH SPECKLED EGGS (`backProp`)
  //    Cleanly mounted behind torso with ZERO clipping into the leaf shawl!
  // =========================================================================
  // Basket body (woven honey-wicker drum + braided rim + horizontal weave ribs).
  b.part('backProp', 'plushDrum', -0.14, -0.02, 0, 0.62, 0.52, 0.72, PAL.wicker);
  b.part('backProp', 'plushDrum', -0.14, 0.22, 0, 0.68, 0.1, 0.78, PAL.wickerRim);
  b.part('backProp', 'plushDrum', -0.14, 0.05, 0, 0.65, 0.06, 0.75, PAL.wickerDark);
  b.part('backProp', 'plushDrum', -0.14, -0.14, 0, 0.61, 0.06, 0.71, PAL.wickerDark);
  // Soft cream nest straw bed inside the rim.
  b.part('backProp', 'heroFur', -0.14, 0.22, 0, 0.54, 0.16, 0.64, PAL.straw);
  // 3 Cozy Speckled Cream Eggs nestled snugly inside the basket!
  const eggs = [
    { x: -0.08, y: 0.34, z: -0.15, pitch: -0.18, roll: 0.08 },
    { x: -0.22, y: 0.36, z: 0.0, pitch: 0.04, roll: -0.14 },
    { x: -0.08, y: 0.34, z: 0.15, pitch: 0.2, roll: 0.1 },
  ];
  for (const egg of eggs) {
    b.part('backProp', 'plushCanopy', egg.x, egg.y, egg.z, 0.22, 0.32, 0.22, PAL.egg, {
      pitch: egg.pitch,
      roll: egg.roll,
    });
    // Cute brown egg speckles.
    b.part('backProp', 'round', egg.x - 0.06, egg.y + 0.04, egg.z + 0.06, 0.045, 0.045, 0.045, PAL.eggSpeck);
    b.part('backProp', 'round', egg.x + 0.06, egg.y - 0.02, egg.z - 0.05, 0.04, 0.04, 0.04, PAL.eggSpeck);
  }
  if (hatching) {
    b.glow('backProp', 'round', -0.14, 0.36, 0, 0.52, 0.38, 0.58, PAL.broochGlow, 0.52);
  }

  // =========================================================================
  // 6. WARM PLUSH WINGS/ARMS, CUTE DUCK TAIL & WEBBED FEET
  // =========================================================================
  for (const s of [-1, 1] as const) {
    const sh = s < 0 ? 'shoulderL' : 'shoulderR';
    const ua = s < 0 ? 'upperArmL' : 'upperArmR';
    const fa = s < 0 ? 'forearmL' : 'forearmR';
    const ha = s < 0 ? 'handL' : 'handR';

    // Soft leaf shoulder cap + warm cream plush duck wing-arm.
    b.part(sh, 'plushPanel', 0, 0.08, s * 0.04, 0.34, 0.14, 0.34, PAL.leafBright, { pitch: s * 0.36 });
    b.capsule(ua, 0, 0, 0, 0, -0.32, 0, 0.125, PAL.cream);
    b.capsule(fa, 0, 0, 0, 0, -0.3, 0, 0.11, PAL.creamBright);
    b.part(ha, 'plushRound', 0.05, -0.02, 0, 0.22, 0.16, 0.22, PAL.cream);
  }

  // Cute short cream duck tail feathers (replaces disconnected tan worm!).
  b.part('tail0', 'plushCanopy', -0.06, 0.04, 0, 0.32, 0.26, 0.38, PAL.cream, { roll: 0.45 });
  b.part('tail1', 'plushCanopy', -0.04, 0.06, 0, 0.22, 0.18, 0.26, PAL.creamBright, { roll: 0.55 });

  // Sturdy orange webbed matriarch duck feet cleanly grounded at y >= 0.02.
  for (const s of [-1, 1] as const) {
    const th = s < 0 ? 'thighL' : 'thighR';
    const sh = s < 0 ? 'shinL' : 'shinR';
    const ft = s < 0 ? 'footL' : 'footR';

    b.part(th, 'plushRound', 0, -0.15, 0, 0.34, 0.36, 0.34, PAL.cream);
    b.capsule(sh, 0, 0, 0, 0, -0.3, 0, 0.082, PAL.footOrange);
    b.part(ft, 'plushPanel', 0.13, 0.04, 0, 0.42, 0.1, 0.34, PAL.footOrange);
    b.capsule(ft, 0.02, 0.04, -0.06, 0.32, 0.03, -0.13, 0.042, PAL.footOrange);
    b.capsule(ft, 0.02, 0.04, 0.06, 0.32, 0.03, 0.13, 0.042, PAL.footOrange);
  }
}

export const BROOD_QUEEN_MODEL: BossModelDef = {
  id: 'broodQueen',
  species: 'waterfowl',
  proportions: PROPORTIONS,
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.06, -0.02, 0.03],
    scale: 0.44,
    hideDuringSkills: ['summon', 'summonWind'],
  },
  poseHook: poseBroodQueen,
  build: buildBroodQueen,
};

registerBossModel(BROOD_QUEEN_MODEL);
