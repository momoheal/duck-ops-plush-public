import type { Enemy } from '../../game';
import { registerBossModel } from '../registry';
import type { BossActionState, BossModelDef, BossPartBuilder, BossProportions, BossRigInstance } from '../types';

const PROPORTIONS: BossProportions = {
  pelvisY: 0.72,
  spineLen: 0.22,
  torsoLen: 0.36,
  torsoLength: 1.24,
  torsoHeight: 1.18,
  torsoWidth: 1.46,
  neckOffset: [0.06, 0.56, 0],
  headOffset: [0.08, 0.4, 0],
  jawOffset: [0.42, -0.14, 0],
  hatOffset: [0, 0.48, 0],
  shoulderOffset: [0.08, 0.24, 0.84],
  upperArmLen: 0.4,
  forearmLen: 0.38,
  handLen: 0.2,
  hipOffset: [0.04, -0.06, 0.46],
  thighLen: 0.34,
  shinLen: 0.34,
  tailOffset: [-0.58, -0.18, 0],
  tailSegLen: 0.14,
  capeOffset: [-0.5, 0.44, 0],
  backPropOffset: [-0.64, 0.14, 0],
  weaponHand: 'right',
  hasWings: false,
  hasTail: true,
  hasCape: true,
  hasJaw: true,
};

const PAL = {
  fur: '#8E5332',
  furLight: '#A5633E',
  furDark: '#6D3D22',
  innerEar: '#D4A97E',
  muzzle: '#EED2B5',
  nose: '#4D2A1C',
  stitchDark: '#2E1810',
  stitchCream: '#EFE0C6',
  crimson: '#961938',
  crimsonBright: '#B52246',
  crimsonDark: '#6E0F28',
  heartRed: '#CC2538',
  heartStitch: '#FAF2E6',
  fleece: '#F0DFC6',
  fleeceShadow: '#DFC9AA',
  gold: '#F0B834',
  goldBright: '#F8D466',
  woodButton: '#ECD3B0',
  woodThread: '#784A2A',
  eyeDark: '#1A110E',
  rageRed: '#FF2B3D',
} as const;

function poseTeddyBear(rig: BossRigInstance, state: BossActionState, _e: Enemy): void {
  const b = rig.bones;
  const t = state.time;
  const w = state.windup;
  const snap = state.castSnap;
  const hold = state.activeHold;
  const p2 = state.phase2 ? 1 : 0;
  if (state.deathProgress > 0.01) {
    // Plush bear flops softly with splayed stubby paws and billowing crimson cape.
    const d = state.deathProgress;
    b.cape.rotation.z = 0.52 * d;
    return;
  }

  const quietMul = state.quiet ? 0.35 : 1;
  const pouncing = /teddyPounce|fissure/i.test(state.skill) && (w > 0.01 || snap > 0.01 || hold > 0.01);
  const parading = /teddyParade/i.test(state.skill) && (hold > 0.01 || w > 0.01);

  if (pouncing) {
    // Dramatic double-paw overhead bear rear-up -> crushing fissure paw slam!
    const raise = Math.min(1, w * 1.15);
    const slam = Math.min(1, snap * 1.2 + hold * 0.65);
    b.spine.rotation.z += 0.24 * raise - 0.32 * slam;
    b.head.rotation.z += 0.18 * raise - 0.16 * slam;
    b.jaw.rotation.z = -Math.min(0.62, 0.45 * raise + 0.58 * slam);
    for (const s of [-1, 1] as const) {
      rig.solveArmIK(
        s,
        0.38 + 0.48 * slam,
        1.52 + 0.86 * raise - 0.92 * slam,
        s * (0.94 + 0.14 * raise - 0.18 * slam),
        0.92,
        { pitch: s * 0.15, yaw: -s * 0.22, roll: 0.72 * raise - 0.85 * slam },
      );
    }
  } else if (parading) {
    // Joyfully menacing toy-king parade march with big pumping arms!
    const march = Math.sin(t * 9.2);
    b.pelvis.position.y += Math.abs(march) * 0.12;
    b.torso.rotation.x += march * 0.14;
    b.head.rotation.x -= march * 0.1;
    b.upperArmL.rotation.z = march * 0.95 + 0.25;
    b.upperArmR.rotation.z = -march * 0.95 + 0.25;
    b.forearmL.rotation.z = 0.55;
    b.forearmR.rotation.z = 0.55;
  } else {
    // Chunky cuddly-tough boxing stance; right paw grips weapon cleanly outside right torso.
    const sway = Math.sin(t * (2.8 + p2 * 0.9)) * 0.05 * quietMul;
    b.torso.rotation.z -= p2 * 0.12;
    rig.solveArmIK(
      1,
      0.42 - state.kick * 0.14,
      1.26 + sway + state.kick * 0.08 + state.enrageBurst * 0.42,
      0.94,
      0.92,
      { pitch: 0.04, yaw: -0.05, roll: 0.12 + state.kick * 0.22 },
    );
    rig.solveArmIK(
      -1,
      0.34 + Math.sin(state.walkPhase) * 0.22 * state.moveSpeed,
      1.22 - sway + state.enrageBurst * 0.48,
      -0.94,
      0.92,
      { pitch: -0.08, yaw: 0.14, roll: 0.28 + state.enrageBurst * 0.4 },
    );
  }

  // Royal crimson velvet cape swirl!
  const capeSway = Math.sin(t * 3.8 + state.walkPhase * 0.5) * (0.09 + 0.14 * state.moveSpeed) * quietMul;
  b.cape.rotation.set(0, state.turnRate * 0.34, 0.22 + 0.3 * state.moveSpeed + 0.38 * w + capeSway);
  b.capeL.rotation.set(-0.22 - 0.3 * w - 0.14 * p2, 0.18 + 0.22 * state.moveSpeed, capeSway);
  b.capeR.rotation.set(0.22 + 0.3 * w + 0.14 * p2, -0.18 - 0.22 * state.moveSpeed, -capeSway);
}

function stampWoodenButton(
  b: BossPartBuilder,
  bone: 'torso' | 'hatSocket',
  lx: number,
  ly: number,
  lz: number,
  size: number,
  yaw = 0,
): void {
  b.part(bone, 'plushRound', lx, ly, lz, size * 0.45, size, size, PAL.woodButton, { yaw });
  const r = size * 0.24;
  const cx = lx + size * 0.22;
  b.stitch(bone, cx, ly - r, lz - r, cx, ly + r, lz + r, size * 0.13, PAL.woodThread);
  b.stitch(bone, cx, ly + r, lz - r, cx, ly - r, lz + r, size * 0.13, PAL.woodThread);
}

function buildTeddyBear(b: BossPartBuilder, state: BossActionState, _e: Enemy): void {
  const rage = state.phase2;

  // =========================================================================
  // 1. PELVIS & PLUSH BEAR LOWER TUNIC (ZERO clipped white hip spots!)
  // =========================================================================
  b.part('pelvis', 'heroFur', -0.02, 0.0, 0, 1.12, 0.62, 1.28, PAL.fur);
  // Crisp crimson hussar coat hem wrapping cleanly over pelvis.
  b.part('pelvis', 'plushDrum', -0.02, 0.04, 0, 1.16, 0.3, 1.32, PAL.crimson);
  b.part('pelvis', 'plushDrum', -0.02, -0.1, 0, 1.19, 0.07, 1.35, PAL.gold);

  // =========================================================================
  // 2. SPINE & TORSO (Royal crimson velvet tunic + golden frogging + wooden X-buttons + cream fleece collar)
  // =========================================================================
  b.part('spine', 'plushRound', 0, 0.1, 0, 1.14, 0.5, 1.32, PAL.crimson);
  // Rich royal crimson velvet jacket body (#961938 — NOT dusty mauve!).
  b.part('torso', 'plushRound', -0.02, 0.02, 0, 1.2, 1.14, 1.4, PAL.crimson);
  // Subtle gold central vertical placket seam down the crimson hussar jacket.
  b.part('torso', 'plushPanel', 0.58, -0.08, 0, 0.08, 0.84, 0.12, PAL.gold);
  // Golden braided frogging cords & oversized wooden X-stitched buttons (matching combat-teddyBear.webp!).
  for (const rowY of [-0.2, 0.02]) {
    b.capsule('torso', 0.59, rowY, -0.24, 0.59, rowY, 0.24, 0.032, PAL.goldBright);
    stampWoodenButton(b, 'torso', 0.59, rowY, -0.26, 0.18, 0.25);
    stampWoodenButton(b, 'torso', 0.59, rowY, 0.26, 0.18, -0.25);
  }
  // Golden braided cape clasp cords & central oversized golden-cream wooden X-button!
  b.capsule('torso', 0.56, 0.25, -0.36, 0.61, 0.2, 0, 0.045, PAL.goldBright);
  b.capsule('torso', 0.56, 0.25, 0.36, 0.61, 0.2, 0, 0.045, PAL.goldBright);
  stampWoodenButton(b, 'torso', 0.62, 0.22, 0, 0.24, 0);
  // Shoulder wooden clasp buttons framing the cape collar.
  stampWoodenButton(b, 'torso', 0.42, 0.34, -0.44, 0.18, 0.55);
  stampWoodenButton(b, 'torso', 0.42, 0.34, 0.44, 0.18, -0.55);

  // Thick Cream Fleece Fur Collar Wrap (cleanly seated below neck.y = 0.56 -> ly = 0.36..0.44!).
  const fleecePuffs = 10;
  for (let i = 0; i < fleecePuffs; i++) {
    const a = (i / fleecePuffs) * Math.PI * 2;
    if (Math.abs(Math.sin(a)) < 0.26 && Math.cos(a) > 0.78) continue;
    const fx = Math.cos(a) * 0.54;
    const fz = Math.sin(a) * 0.68;
    const fy = 0.4 - Math.cos(a) * 0.03;
    b.part('torso', 'heroFur', fx, fy, fz, 0.32, 0.28, 0.32, i % 2 === 0 ? PAL.fleece : PAL.fleeceShadow);
  }

  // =========================================================================
  // 3. NECK & PROPER PLUSH TEDDY BEAR HEAD (Round ears, muzzle, forehead seam, crimson heart patch!)
  // =========================================================================
  b.part('neck', 'heroFur', 0, 0.12, 0, 0.56, 0.44, 0.64, PAL.fur);

  // Chunky warm cocoa-brown plush bear head + chubby fur cheeks.
  b.part('head', 'heroFur', 0, 0.04, 0, 1.0, 0.96, 1.08, PAL.fur);
  for (const s of [-1, 1] as const) {
    b.part('head', 'cheekFur', 0.14, -0.1, s * 0.36, 0.48, 0.42, 0.46, PAL.furLight);

    // Prominent ROUND PLUSH BEAR EARS (cocoa outer + warm tan inner felt cup!).
    b.part('head', 'heroFur', -0.02, 0.42, s * 0.48, 0.26, 0.42, 0.42, PAL.fur, {
      yaw: -s * 0.16,
      pitch: s * 0.22,
    });
    b.part('head', 'plushRound', 0.06, 0.42, s * 0.48, 0.14, 0.26, 0.26, PAL.innerEar, {
      yaw: -s * 0.16,
      pitch: s * 0.22,
    });

    // Expressive glossy dark button bear eyes (flaring fierce glowing crimson in Phase 2!).
    b.eye(
      'head',
      0.45,
      0.06,
      s * 0.25,
      0.088,
      PAL.eyeDark,
      '#fff8ec',
      rage,
      PAL.rageRed,
    );
    // Bold angry stitched bear eyebrows!
    b.capsule('head', 0.48, 0.16, s * 0.11, 0.4, 0.24, s * 0.34, 0.036, PAL.stitchDark);
  }

  // VERTICAL FOREHEAD PLUSH STITCH SEAM (climbing from muzzle bridge to crown!).
  b.stitch('head', 0.49, 0.12, 0, 0.38, 0.46, 0, 0.022, PAL.furDark);
  for (let i = 0; i < 4; i++) {
    const u = i / 3;
    const sx = 0.5 - u * 0.1;
    const sy = 0.17 + u * 0.25;
    b.stitch('head', sx, sy, -0.045, sx, sy, 0.045, 0.022, PAL.stitchCream);
  }

  // Broad Cream Stitched Teddy Muzzle + Dark Cocoa Plush Nose + Stitched Bear Mouth!
  b.part('head', 'plushRound', 0.46, -0.09, 0, 0.34, 0.38, 0.48, PAL.muzzle);
  b.part('head', 'plushRound', 0.61, 0.0, 0, 0.14, 0.12, 0.18, PAL.nose);
  // Stitched vertical philtrum + bear mouth curve (smirk/frown).
  b.stitch('head', 0.63, -0.04, 0, 0.63, -0.14, 0, 0.022, PAL.stitchDark);
  b.stitch('head', 0.62, -0.14, 0, 0.58, -0.18, -0.11, 0.022, PAL.stitchDark);
  b.stitch('head', 0.62, -0.14, 0, 0.58, -0.18, 0.11, 0.022, PAL.stitchDark);

  // Articulated Lower Chin on `jaw` (drops open for ferocious teddy roar!).
  b.part('jaw', 'plushRound', 0.08, -0.05, 0, 0.26, 0.16, 0.32, PAL.muzzle);

  // CLEAR STITCHED CRIMSON HEART CHEEK PATCH on bear's LEFT cheek (`-lz`, viewer's right in concept art!).
  // Built cleanly proud of the left cheek contour so it is unmistakable & crisp.
  const hx = 0.42;
  const hy = -0.11;
  const hz = -0.38;
  b.part('head', 'plushRound', hx + 0.03, hy + 0.04, hz + 0.045, 0.08, 0.13, 0.12, PAL.heartRed, { yaw: 0.52 });
  b.part('head', 'plushRound', hx - 0.02, hy + 0.04, hz - 0.04, 0.08, 0.13, 0.12, PAL.heartRed, { yaw: 0.52 });
  b.part('head', 'plushCone', hx + 0.01, hy - 0.04, hz, 0.08, 0.17, 0.18, PAL.heartRed, { yaw: 0.52, roll: Math.PI });
  // Crisp white whip-stitch dashes around the crimson heart border!
  for (const [dx, dy, dz] of [
    [0.05, 0.09, 0.06],
    [-0.01, 0.09, -0.05],
    [0.06, -0.01, 0.07],
    [-0.04, -0.01, -0.06],
    [0.02, -0.09, 0.01],
  ] as const) {
    b.part('head', 'plushPanel', hx + dx + 0.01, hy + dy, hz + dz - 0.01, 0.035, 0.022, 0.05, PAL.heartStitch, {
      yaw: 0.52,
    });
  }

  // =========================================================================
  // 4. ROYAL GOLDEN TOY-KING CROWN (`hatSocket`, nestled cleanly between bear ears)
  // =========================================================================
  b.part('hatSocket', 'plushRound', 0, 0.12, 0, 0.52, 0.34, 0.54, PAL.crimson);
  b.part('hatSocket', 'plushDrum', 0, 0.02, 0, 0.58, 0.16, 0.6, PAL.gold);
  // 5 sculpted crown points with spherical gold finials!
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const tall = i === 0 ? 0.28 : 0.21;
    b.part('hatSocket', 'plushCone', ca * 0.26, 0.1 + tall * 0.42, sa * 0.27, 0.14, tall, 0.14, PAL.goldBright);
    b.part('hatSocket', 'plushRound', ca * 0.26, 0.12 + tall * 0.88, sa * 0.27, 0.11, 0.11, 0.11, PAL.goldBright);
  }
  // Crimson ruby & wooden button accents on crown front!
  b.part('hatSocket', 'bud', 0.31, 0.12, 0, 0.09, 0.13, 0.12, PAL.heartRed, undefined, { noTint: true });
  stampWoodenButton(b, 'hatSocket', 0.2, 0.08, -0.24, 0.12, 0.8);
  stampWoodenButton(b, 'hatSocket', 0.2, 0.08, 0.24, 0.12, -0.8);

  // =========================================================================
  // 5. RICH ROYAL CRIMSON VELVET CAPE (`cape`, `capeL`, `capeR`)
  // =========================================================================
  b.part('cape', 'plushPanel', -0.08, -0.44, 0, 0.16, 0.98, 0.9, PAL.crimson, { roll: 0.14 });
  b.part('cape', 'plushPanel', 0.01, -0.44, 0, 0.08, 0.9, 0.8, PAL.fleeceShadow, { roll: 0.14 });
  b.part('cape', 'plushPanel', -0.14, -0.9, 0, 0.18, 0.12, 0.94, PAL.gold, { roll: 0.14 });

  b.part('capeL', 'plushPanel', -0.04, -0.42, -0.08, 0.14, 0.92, 0.46, PAL.crimsonBright, { yaw: 0.34, roll: 0.14 });
  b.part('capeL', 'plushPanel', -0.08, -0.84, -0.08, 0.16, 0.1, 0.48, PAL.gold, { yaw: 0.34, roll: 0.14 });

  b.part('capeR', 'plushPanel', -0.04, -0.42, 0.08, 0.14, 0.92, 0.46, PAL.crimsonBright, { yaw: -0.34, roll: 0.14 });
  b.part('capeR', 'plushPanel', -0.08, -0.84, 0.08, 0.16, 0.1, 0.48, PAL.gold, { yaw: -0.34, roll: 0.14 });

  // =========================================================================
  // 6. CHUNKY ARTICULATED TEDDY BEAR ARMS & CREAM-PADDED PAWS
  // =========================================================================
  for (const s of [-1, 1] as const) {
    const sh = s < 0 ? 'shoulderL' : 'shoulderR';
    const ua = s < 0 ? 'upperArmL' : 'upperArmR';
    const fa = s < 0 ? 'forearmL' : 'forearmR';
    const ha = s < 0 ? 'handL' : 'handR';

    // Crimson hussar gold-trimmed shoulder cap.
    b.part(sh, 'plushRound', 0, 0.04, 0, 0.42, 0.36, 0.42, PAL.crimson);
    b.part(sh, 'plushPanel', 0, 0.14, s * 0.05, 0.36, 0.1, 0.38, PAL.goldBright, { pitch: s * 0.28 });

    // Plush brown bear arms with crimson-gold cuffs.
    b.capsule(ua, 0, 0, 0, 0, -0.38, 0, 0.165, PAL.fur);
    b.capsule(fa, 0, 0, 0, 0, -0.36, 0, 0.155, PAL.furLight);
    b.part(fa, 'plushDrum', 0, -0.26, 0, 0.34, 0.12, 0.34, PAL.crimson);
    b.part(fa, 'plushDrum', 0, -0.2, 0, 0.35, 0.05, 0.35, PAL.gold);

    // Big cuddly plush bear paws with cream palm pad + 3 toe beans!
    b.part(ha, 'heroFur', 0.06, -0.02, 0, 0.32, 0.28, 0.32, PAL.fur);
    b.part(ha, 'plushRound', 0.14, -0.05, 0, 0.16, 0.14, 0.18, PAL.muzzle);
    for (const tz of [-0.07, 0, 0.07]) {
      b.part(ha, 'plushRound', 0.2, 0.02, tz, 0.07, 0.07, 0.065, PAL.muzzle);
    }
  }

  // =========================================================================
  // 7. CUTE ROUND POM-POM BEAR TAIL & STURDY BEAR LEGS WITH PAW PADS
  // =========================================================================
  b.part('tail0', 'heroFur', -0.06, 0, 0, 0.3, 0.3, 0.3, PAL.furLight);

  for (const s of [-1, 1] as const) {
    const th = s < 0 ? 'thighL' : 'thighR';
    const sh = s < 0 ? 'shinL' : 'shinR';
    const ft = s < 0 ? 'footL' : 'footR';

    b.part(th, 'heroFur', 0, -0.16, 0, 0.42, 0.4, 0.42, PAL.fur);
    b.capsule(sh, 0, 0, 0, 0, -0.32, 0, 0.15, PAL.furLight);
    // Chunky grounded bear foot with cream stitched sole pad!
    b.part(ft, 'heroFur', 0.12, 0.07, 0, 0.44, 0.22, 0.36, PAL.fur);
    b.part(ft, 'plushRound', 0.24, 0.07, 0, 0.18, 0.16, 0.24, PAL.muzzle);
  }
}

export const TEDDY_BEAR_MODEL: BossModelDef = {
  id: 'teddyBear',
  species: 'bear',
  proportions: PROPORTIONS,
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.06, -0.02, 0.04],
    scale: 0.46,
    hideDuringSkills: ['fissure', 'fissureWind', 'teddyPounce', 'teddyParade'],
  },
  poseHook: poseTeddyBear,
  build: buildTeddyBear,
};

registerBossModel(TEDDY_BEAR_MODEL);
