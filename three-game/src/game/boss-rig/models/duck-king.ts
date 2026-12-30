import type { Enemy } from '../../game';
import { registerBossModel } from '../registry';
import type { BossActionState, BossModelDef, BossPartBuilder, BossProportions, BossRigInstance } from '../types';

const PROPORTIONS: BossProportions = {
  pelvisY: 0.74,
  spineLen: 0.22,
  torsoLen: 0.34,
  torsoLength: 1.32,
  torsoHeight: 1.14,
  torsoWidth: 1.4,
  neckOffset: [0.08, 0.56, 0],
  headOffset: [0.06, 0.36, 0],
  jawOffset: [0.4, -0.1, 0],
  hatOffset: [-0.02, 0.42, 0],
  shoulderOffset: [0.06, 0.22, 0.8],
  upperArmLen: 0.36,
  forearmLen: 0.34,
  handLen: 0.18,
  hipOffset: [0.02, -0.06, 0.42],
  thighLen: 0.36,
  shinLen: 0.34,
  tailOffset: [-0.6, -0.1, 0],
  tailSegLen: 0.2,
  capeOffset: [-0.54, 0.42, 0],
  backPropOffset: [-0.68, 0.16, 0],
  weaponHand: 'right',
  hasWings: false,
  hasTail: true,
  hasCape: true,
  hasJaw: true,
};

const PAL = {
  goldDuck: '#F6BD32',
  goldDuckBright: '#FFD250',
  cheekPeach: '#F59B4C',
  beak: '#F28D26',
  beakLower: '#D97418',
  sclera: '#FFF8EB',
  pupil: '#1C1412',
  brow: '#3D2415',
  eyelid: '#4D2D19',
  velvet: '#4E1D69',
  velvetBright: '#652688',
  velvetDark: '#36124B',
  crownGold: '#EAB434',
  crownGoldBright: '#F7D25E',
  crownGoldDark: '#B57D18',
  ruby: '#C8182E',
  rubyGlow: '#FF3654',
  ermine: '#F5F0E8',
  ermineShadow: '#E3DACD',
  ermineSpot: '#362B2F',
  scepterOrb: '#C26BFF',
  scepterGlow: '#DF9BFF',
  footOrange: '#EE8B26',
} as const;

function poseDuckKing(rig: BossRigInstance, state: BossActionState, _e: Enemy): void {
  const b = rig.bones;
  const t = state.time;
  const w = state.windup;
  const snap = state.castSnap;
  const p2 = state.phase2 ? 1 : 0;
  if (state.deathProgress > 0.01) {
    // Cape flops dramatically over the fallen monarch.
    const d = state.deathProgress;
    b.cape.rotation.z = 0.55 * d;
    b.capeL.rotation.set(-0.35 * d, 0.25 * d, 0);
    b.capeR.rotation.set(0.35 * d, -0.25 * d, 0);
    return;
  }

  const binding = /royalBind|honk/i.test(state.skill) && (w > 0.01 || snap > 0.01 || state.activeHold > 0.01);
  const quietMul = state.quiet ? 0.35 : 1;

  // Haughty chin-up royal posture; scoffs downward during royalBind decree.
  b.spine.rotation.z += 0.06 + 0.14 * w;
  b.head.rotation.z += 0.09 - (binding ? 0.18 * w : 0);
  b.head.rotation.y += Math.sin(t * 1.45) * 0.12 * (1 - state.moveSpeed) * quietMul;

  // Right arm holds the SINGLE royal gilded scepter cleanly outside the right flank — NEVER in front of face!
  if (binding) {
    const raise = Math.min(1, w * 1.15 + snap * 0.45);
    rig.solveArmIK(
      1,
      0.34 + 0.38 * snap,
      1.62 + 0.72 * raise - 0.34 * snap,
      0.92 + 0.12 * raise,
      0.92,
      { pitch: 0.08, yaw: -0.06, roll: 0.48 * raise - 0.52 * snap },
    );
  } else {
    const sway = Math.sin(t * 2.3) * 0.04 * quietMul;
    rig.solveArmIK(
      1,
      0.3 + state.moveSpeed * 0.1,
      1.32 + sway + state.enrageBurst * 0.42,
      0.94,
      0.95,
      { pitch: 0.1, yaw: -0.08, roll: 0.12 + state.enrageBurst * 0.38 },
    );
  }

  // Left arm carries his royal firearm cleanly outside the left flank.
  rig.solveArmIK(
    -1,
    0.44 - state.kick * 0.14,
    1.22 + state.kick * 0.06,
    -0.88,
    0.9,
    { pitch: 0, yaw: 0.05, roll: state.kick * 0.2 },
  );

  // Regal velvet cape billows grandly on stride, turn, and royalBind decree.
  const billow = 0.18 + 0.28 * state.moveSpeed + 0.42 * w + 0.32 * snap + 0.16 * p2;
  const flutter = Math.sin(t * (3.2 + p2 * 1.1) + state.walkPhase * 0.5) * (0.07 + 0.1 * state.moveSpeed) * quietMul;
  b.cape.rotation.set(0, state.turnRate * 0.32, billow + flutter);
  b.capeL.rotation.set(-0.22 - 0.32 * w - 0.15 * p2, 0.16 + 0.2 * state.moveSpeed, flutter);
  b.capeR.rotation.set(0.22 + 0.32 * w + 0.15 * p2, -0.16 - 0.2 * state.moveSpeed, -flutter);
}

function buildDuckKing(b: BossPartBuilder, state: BossActionState, _e: Enemy): void {
  const royalSurge =
    state.phase2 || (/royalBind|honk/i.test(state.skill) && (state.windup > 0.08 || state.castSnap > 0.08));

  // =========================================================================
  // 1. PELVIS & IMPERIAL ROBE SKIRT
  // =========================================================================
  b.part('pelvis', 'plushRound', -0.02, 0.02, 0, 1.16, 0.58, 1.24, PAL.velvet);
  b.part('pelvis', 'plushDrum', -0.02, -0.12, 0, 1.2, 0.14, 1.28, PAL.crownGold);
  // White ermine front tunic inset down the center belly.
  b.part('pelvis', 'plushPanel', 0.52, -0.02, 0, 0.16, 0.44, 0.42, PAL.ermine);
  b.part('pelvis', 'round', 0.6, -0.06, -0.08, 0.05, 0.08, 0.05, PAL.ermineSpot);
  b.part('pelvis', 'round', 0.6, 0.06, 0.08, 0.05, 0.08, 0.05, PAL.ermineSpot);

  // =========================================================================
  // 2. SPINE & TORSO (Purple velvet robe + gold laurel trim + ERMINE COLLAR + SUNBURST BROOCH)
  // =========================================================================
  b.part('spine', 'plushRound', 0, 0.1, 0, 1.12, 0.5, 1.2, PAL.velvet);
  // Grand royal purple velvet tunic torso.
  b.part('torso', 'plushRound', -0.02, 0.02, 0, 1.24, 1.12, 1.34, PAL.velvet);
  // Plump white ermine inner vest peeking down the royal front opening.
  b.part('torso', 'plushRound', 0.4, -0.06, 0, 0.56, 0.86, 0.52, PAL.ermine);
  for (const [ey, ez] of [[-0.24, -0.1], [-0.08, 0.1], [0.08, -0.08]] as const) {
    b.part('torso', 'round', 0.66, ey, ez, 0.05, 0.09, 0.055, PAL.ermineSpot);
  }

  // Gold-piped purple velvet robe lapels + embroidered golden laurel leaves!
  for (const s of [-1, 1] as const) {
    b.capsule('torso', 0.46, 0.28, s * 0.22, 0.54, -0.34, s * 0.34, 0.052, PAL.crownGoldBright);
    // 3 embroidered golden laurel leaves along each velvet breast panel.
    for (let i = 0; i < 3; i++) {
      const ly = 0.12 - i * 0.17;
      const lz = s * (0.36 + i * 0.04);
      const lx = 0.52 - i * 0.015;
      b.part('torso', 'plushPanel', lx, ly, lz, 0.08, 0.14, 0.08, PAL.crownGoldBright, {
        yaw: -s * 0.45,
        pitch: s * 0.52,
      });
      b.part('torso', 'plushPanel', lx - 0.03, ly - 0.04, lz + s * 0.08, 0.07, 0.12, 0.07, PAL.crownGold, {
        yaw: -s * 0.55,
        pitch: -s * 0.48,
      });
    }
  }

  // Signature Plush White ERMINE-SPOTTED FUR COLLAR (seated cleanly below neck.y = 0.56 -> ly = 0.34..0.44!).
  const erminePuffs = 10;
  for (let i = 0; i < erminePuffs; i++) {
    const a = (i / erminePuffs) * Math.PI * 2;
    // Slight gap right at front center for the sunburst ruby brooch.
    if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) > 0.8) continue;
    const rx = Math.cos(a) * 0.58;
    const rz = Math.sin(a) * 0.68;
    const ry = 0.38 - Math.cos(a) * 0.04;
    b.part('torso', 'heroFur', rx, ry, rz, 0.36, 0.32, 0.36, i % 2 === 0 ? PAL.ermine : PAL.ermineShadow);
    // Crisp dark charcoal ermine tail spots on the outer collar surface!
    b.part(
      'torso',
      'plushRound',
      rx * 1.24,
      ry + 0.04,
      rz * 1.2,
      0.065,
      0.11,
      0.065,
      PAL.ermineSpot,
      { yaw: -a, roll: -0.3 },
    );
  }

  // SUNBURST GOLD & RUBY CHEST BROOCH (at front center where ermine wrap meets robe!).
  const bx = 0.66;
  const by = 0.25;
  for (let r = 0; r < 8; r++) {
    const ra = (r / 8) * Math.PI * 2;
    b.part(
      'torso',
      'plushCone',
      bx - 0.01,
      by + Math.cos(ra) * 0.12,
      Math.sin(ra) * 0.12,
      0.06,
      0.16,
      0.075,
      PAL.crownGoldBright,
      { pitch: ra },
    );
  }
  b.part('torso', 'plushRound', bx, by, 0, 0.1, 0.2, 0.18, PAL.crownGold);
  b.part('torso', 'bud', bx + 0.04, by, 0, 0.1, 0.15, 0.13, PAL.ruby, undefined, { noTint: true });
  if (royalSurge) {
    b.glow('torso', 'round', bx + 0.05, by, 0, 0.16, 0.22, 0.2, PAL.rubyGlow, 0.72);
  }

  // =========================================================================
  // 3. NECK & GOLDEN PLUSH DUCK HEAD WITH SMUG HALF-LIDDED ROYAL EYES
  // =========================================================================
  b.part('neck', 'plushRound', 0, 0.12, 0, 0.56, 0.44, 0.6, PAL.goldDuck);

  // Vibrant golden-yellow plush duck head + puffy warm cheeks.
  b.part('head', 'heroFur', 0, 0.04, 0, 0.96, 0.88, 1.02, PAL.goldDuck);
  for (const s of [-1, 1] as const) {
    b.part('head', 'cheekFur', 0.14, -0.1, s * 0.34, 0.46, 0.38, 0.42, PAL.goldDuckBright);
    b.part('head', 'plushRound', 0.32, -0.12, s * 0.26, 0.16, 0.14, 0.18, PAL.cheekPeach);

    // ICONIC SMUG HALF-LIDDED ROYAL EYES (matching plush-avatar-duckKing.webp!):
    // Lower visible white sclera + dark espresso pupil.
    b.part('head', 'plushRound', 0.4, 0.05, s * 0.24, 0.16, 0.2, 0.2, PAL.sclera, { yaw: -s * 0.18 }, { noTint: true });
    b.eye(
      'head',
      0.45,
      0.03,
      s * 0.23,
      0.072,
      PAL.pupil,
      '#fff8e6',
      state.phase2 && state.enrageBurst > 0.15,
      PAL.rubyGlow,
    );
    // Heavy flat-angled dark upper eyelid slicing cleanly across top half of eye!
    b.part('head', 'plushPanel', 0.43, 0.11, s * 0.25, 0.14, 0.085, 0.24, PAL.goldDuck, {
      yaw: -s * 0.18,
      pitch: -s * 0.08,
    });
    b.capsule('head', 0.49, 0.085, s * 0.14, 0.43, 0.105, s * 0.37, 0.028, PAL.eyelid);
    // Bold smug dark-brown furrowed eyebrow angled inward!
    b.capsule('head', 0.47, 0.19, s * 0.09, 0.38, 0.27, s * 0.33, 0.042, PAL.brow);
  }

  // Proud closed-smirk orange duck beak (`head` upper bill + `jaw` lower lip).
  b.part('head', 'plushRound', 0.54, -0.07, 0, 0.42, 0.15, 0.44, PAL.beak, { roll: 0.08 });
  b.part('head', 'plushRound', 0.48, -0.02, 0, 0.26, 0.12, 0.28, PAL.beak);
  for (const s of [-1, 1] as const) {
    b.part('head', 'round', 0.54, -0.01, s * 0.06, 0.03, 0.025, 0.03, PAL.brow, undefined, { noTint: true });
  }
  b.part('jaw', 'plushRound', 0.12, -0.04, 0, 0.34, 0.12, 0.34, PAL.beakLower, { roll: -0.04 });

  // =========================================================================
  // 4. GRAND IMPERIAL VELVET & RUBY-STUDDED CROWN (`hatSocket`)
  // =========================================================================
  // Deep royal purple plush velvet cushion dome inside the gold arches.
  b.part('hatSocket', 'plushRound', 0, 0.2, 0, 0.86, 0.56, 0.9, PAL.velvet);
  b.part('hatSocket', 'plushRound', 0, 0.24, 0, 0.72, 0.48, 0.76, PAL.velvetBright);
  // Ornate gilded crown headband + lower trim ring.
  b.part('hatSocket', 'plushDrum', 0, 0.02, 0, 0.92, 0.16, 0.96, PAL.crownGold);
  b.part('hatSocket', 'plushDrum', 0, -0.04, 0, 0.95, 0.06, 0.99, PAL.crownGoldBright);
  // 4 sculpted arched gold ribs rising from the band to the top cross/orb finial!
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    b.capsule('hatSocket', ca * 0.45, 0.06, sa * 0.47, ca * 0.38, 0.34, sa * 0.4, 0.055, PAL.crownGoldBright);
    b.capsule('hatSocket', ca * 0.38, 0.34, sa * 0.4, 0, 0.52, 0, 0.052, PAL.crownGoldBright);
    // Rim rubies around the band (side & back arches).
    if (i > 0) {
      b.part('hatSocket', 'bud', ca * 0.49, 0.08, sa * 0.51, 0.09, 0.11, 0.09, PAL.ruby, undefined, { noTint: true });
    }
  }
  // Ornate front gold crest plaque + HUGE faceted center crimson ruby!
  b.part('hatSocket', 'plushRound', 0.46, 0.2, 0, 0.14, 0.3, 0.28, PAL.crownGoldBright);
  b.part('hatSocket', 'bud', 0.52, 0.2, 0, 0.12, 0.22, 0.18, PAL.ruby, undefined, { noTint: true });
  if (royalSurge) {
    b.glow('hatSocket', 'round', 0.53, 0.2, 0, 0.18, 0.26, 0.22, PAL.rubyGlow, 0.7);
  }
  // Rim decorative pearls/rubies flanking the front crest.
  for (const s of [-1, 1] as const) {
    b.part('hatSocket', 'plushRound', 0.38, 0.08, s * 0.28, 0.1, 0.12, 0.1, PAL.crownGoldBright);
    b.part('hatSocket', 'bud', 0.42, 0.08, s * 0.3, 0.075, 0.09, 0.075, PAL.ruby, undefined, { noTint: true });
  }
  // Imperial top orb & cross finial.
  b.part('hatSocket', 'plushRound', 0, 0.56, 0, 0.18, 0.18, 0.18, PAL.crownGoldBright);
  b.capsule('hatSocket', 0, 0.62, 0, 0, 0.78, 0, 0.032, PAL.crownGoldBright);
  b.capsule('hatSocket', 0, 0.71, -0.09, 0, 0.71, 0.09, 0.03, PAL.crownGoldBright);

  // =========================================================================
  // 5. ARTICULATED ROYAL VELVET CAPE (`cape`, `capeL`, `capeR`)
  // =========================================================================
  // Center royal purple velvet mantle train with gold hem & white lining.
  b.part('cape', 'plushPanel', -0.08, -0.44, 0, 0.16, 0.98, 0.86, PAL.velvet, { roll: 0.12 });
  b.part('cape', 'plushPanel', 0.01, -0.44, 0, 0.08, 0.9, 0.76, PAL.ermineShadow, { roll: 0.12 });
  b.part('cape', 'plushPanel', -0.14, -0.9, 0, 0.18, 0.12, 0.9, PAL.crownGoldBright, { roll: 0.12 });
  // Articulated left & right billowing cape wings.
  b.part('capeL', 'plushPanel', -0.04, -0.42, -0.08, 0.14, 0.92, 0.44, PAL.velvetBright, { yaw: 0.32, roll: 0.12 });
  b.part('capeL', 'plushPanel', -0.08, -0.84, -0.08, 0.15, 0.1, 0.46, PAL.crownGold, { yaw: 0.32, roll: 0.12 });
  b.part('capeR', 'plushPanel', -0.04, -0.42, 0.08, 0.14, 0.92, 0.44, PAL.velvetBright, { yaw: -0.32, roll: 0.12 });
  b.part('capeR', 'plushPanel', -0.08, -0.84, 0.08, 0.15, 0.1, 0.46, PAL.crownGold, { yaw: -0.32, roll: 0.12 });

  // =========================================================================
  // 6. REGAL SLEEVED ARMS & SINGLE ROYAL GILDED SCEPTER (`weaponSocketR`)
  // =========================================================================
  for (const s of [-1, 1] as const) {
    const sh = s < 0 ? 'shoulderL' : 'shoulderR';
    const ua = s < 0 ? 'upperArmL' : 'upperArmR';
    const fa = s < 0 ? 'forearmL' : 'forearmR';
    const ha = s < 0 ? 'handL' : 'handR';

    // Puffed purple velvet royal shoulders trimmed in gold.
    b.part(sh, 'plushRound', 0, 0.02, 0, 0.38, 0.34, 0.38, PAL.velvet);
    b.part(sh, 'plushPanel', 0, 0.12, s * 0.04, 0.34, 0.1, 0.36, PAL.crownGoldBright, { pitch: s * 0.25 });

    // Velvet sleeves + white ermine wrist cuffs + golden plush duck hands.
    b.capsule(ua, 0, 0, 0, 0, -0.34, 0, 0.13, PAL.velvet);
    b.capsule(fa, 0, 0, 0, 0, -0.32, 0, 0.115, PAL.velvetBright);
    b.part(fa, 'plushDrum', 0, -0.25, 0, 0.28, 0.12, 0.28, PAL.ermine);
    b.part(fa, 'plushDrum', 0, -0.18, 0, 0.26, 0.05, 0.26, PAL.crownGold);
    b.part(ha, 'plushRound', 0.06, -0.02, 0, 0.22, 0.18, 0.22, PAL.goldDuck);
  }

  // SINGLE CLEAN ROYAL GILDED SCEPTER in `weaponSocketR` (upright in right hand, NEVER centered in front of face, NEVER double orbs!).
  b.capsule('weaponSocketR', 0, -0.44, 0, 0, 0.78, 0, 0.052, PAL.crownGold);
  b.part('weaponSocketR', 'plushDrum', 0, -0.04, 0, 0.13, 0.24, 0.13, PAL.velvet);
  b.part('weaponSocketR', 'plushRound', 0, -0.48, 0, 0.13, 0.13, 0.13, PAL.crownGoldDark);
  // Miniature golden crown collar cradling ONE single luminous violet-gold royal orb!
  b.part('weaponSocketR', 'plushDrum', 0, 0.74, 0, 0.24, 0.1, 0.24, PAL.crownGoldBright);
  b.part('weaponSocketR', 'bud', 0, 0.92, 0, 0.28, 0.28, 0.28, PAL.scepterOrb, undefined, { noTint: true });
  // Sculpted chunky gold equatorial & meridian bands embracing the royal orb.
  b.part('weaponSocketR', 'plushDrum', 0, 0.92, 0, 0.31, 0.045, 0.31, PAL.crownGoldBright);
  b.part('weaponSocketR', 'plushHorizontalDrum', 0, 0.92, 0, 0.31, 0.31, 0.045, PAL.crownGoldBright);
  b.part('weaponSocketR', 'plushCone', 0, 1.12, 0, 0.11, 0.15, 0.11, PAL.crownGoldBright);
  b.glow(
    'weaponSocketR',
    'round',
    0,
    0.92,
    0,
    0.34,
    0.34,
    0.34,
    royalSurge ? PAL.rubyGlow : PAL.scepterGlow,
    royalSurge ? 0.88 : 0.52,
  );

  // =========================================================================
  // 7. TAIL & STURDY WEBBED DUCK LEGS/FEET
  // =========================================================================
  b.part('tail0', 'plushCanopy', -0.08, 0.04, 0, 0.34, 0.28, 0.42, PAL.goldDuck, { roll: 0.4 });
  b.part('tail1', 'plushCanopy', -0.04, 0.06, 0, 0.24, 0.2, 0.28, PAL.goldDuckBright, { roll: 0.5 });

  for (const s of [-1, 1] as const) {
    const th = s < 0 ? 'thighL' : 'thighR';
    const sh = s < 0 ? 'shinL' : 'shinR';
    const ft = s < 0 ? 'footL' : 'footR';

    b.part(th, 'plushRound', 0, -0.16, 0, 0.34, 0.38, 0.34, PAL.goldDuck);
    b.capsule(sh, 0, 0, 0, 0, -0.32, 0, 0.088, PAL.footOrange);
    // Plump webbed royal duck feet grounded at y >= 0.02.
    b.part(ft, 'plushPanel', 0.14, 0.04, 0, 0.44, 0.11, 0.36, PAL.footOrange);
    b.capsule(ft, 0.02, 0.04, -0.06, 0.34, 0.03, -0.14, 0.045, PAL.footOrange);
    b.capsule(ft, 0.02, 0.04, 0.06, 0.34, 0.03, 0.14, 0.045, PAL.footOrange);
  }
}

export const DUCK_KING_MODEL: BossModelDef = {
  id: 'duckKing',
  species: 'monarch',
  proportions: PROPORTIONS,
  weaponMount: {
    bone: 'weaponSocketL',
    offset: [0.06, -0.02, -0.03],
    scale: 0.48,
    hideDuringSkills: ['royalBind', 'royalBindWind', 'honk', 'honkWind'],
  },
  poseHook: poseDuckKing,
  build: buildDuckKing,
};

registerBossModel(DUCK_KING_MODEL);
