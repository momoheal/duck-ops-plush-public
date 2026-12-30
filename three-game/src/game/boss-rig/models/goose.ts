import { registerBossModel } from '../registry';
import type { BossModelDef, BossPartBuilder, BossProportions } from '../types';

const S = 1.24;
const scaleV = (v: readonly [number, number, number]): readonly [number, number, number] => [v[0] * S, v[1] * S, v[2] * S];

const BASE_PROPS = {
  pelvisY: 0.50,
  spineLen: 0.22,
  torsoLen: 0.36,
  torsoLength: 1.04,
  torsoHeight: 1.02,
  torsoWidth: 1.12,
  neckOffset: [0.08, 0.50, 0] as const,
  headOffset: [0.08, 0.58, 0] as const,
  jawOffset: [0.42, -0.14, 0] as const,
  hatOffset: [-0.04, 0.44, 0] as const,
  shoulderOffset: [0.04, 0.32, 0.64] as const,
  upperArmLen: 0.38,
  forearmLen: 0.36,
  handLen: 0.16,
  hipOffset: [0.02, -0.04, 0.34] as const,
  thighLen: 0.28,
  shinLen: 0.24,
  tailOffset: [-0.52, -0.02, 0] as const,
  tailSegLen: 0.18,
  backPropOffset: [-0.58, 0.06, 0] as const,
};

const PROPORTIONS: BossProportions = {
  pelvisY: BASE_PROPS.pelvisY * S,
  spineLen: BASE_PROPS.spineLen * S,
  torsoLen: BASE_PROPS.torsoLen * S,
  torsoLength: BASE_PROPS.torsoLength * S,
  torsoHeight: BASE_PROPS.torsoHeight * S,
  torsoWidth: BASE_PROPS.torsoWidth * S,
  neckOffset: scaleV(BASE_PROPS.neckOffset),
  // Iconic tall, proud upright goose neck!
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

// Concept-art palette from plush-avatar-goose.webp
const PLUSH_WHITE = '#F3F0E7';
const PLUSH_SHADE = '#DDD6C8';
const BEAK_GOLD = '#F39A2E';
const BEAK_DEEP = '#DC7D1E';
const BEAK_NOSTRIL = '#7A4218';
const BROW_DARK = '#3E2D24';

const GOLD_WIRE = '#DAA840';
const GOLD_BRIGHT = '#F2C75C';
const LENS_DARK = '#1A1F23';
const LENS_GLINT = '#667A8A';

const JACKET_OLIVE = '#4C5A3A';
const JACKET_DARK = '#39452C';
const JACKET_TRIM = '#63734C';
const SHIRT_WHITE = '#F6F6F2';
const TIE_CHARCOAL = '#32363B';

const RADIO_DARK = '#25292E';
const RADIO_LIGHT = '#3C424A';
const SATCHEL_TAN = '#8C6239';
const SATCHEL_STRAP = '#5A3E24';

export const GOOSE_MODEL: BossModelDef = {
  id: 'goose',
  species: 'waterfowl',
  proportions: PROPORTIONS,
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.10, 0.02, 0],
    scale: 0.58,
  },
  poseHook(rig, state) {
    if (state.deathProgress > 0.01) return;
    const b = rig.bones;
    const t = state.time;
    const quake = /quake|honk/i.test(state.skill);
    const w = state.windup;
    const snap = state.castSnap;
    const echo = state.echo > 0 ? 1 : 0;

    // Proud goose neck carriage with confident sway
    const neckSway = Math.sin(t * 2.8) * 0.05 * (state.quiet ? 0.35 : 1);
    b.neck.rotation.z += 0.08 + neckSway;
    b.head.rotation.z -= 0.08;

    if (quake && (w > 0 || snap > 0 || echo > 0)) {
      // Iconic Commander Goose HONK & 3-beat quake stomp!
      const honk = Math.max(w, snap * 1.15, echo * 0.55);
      b.neck.rotation.z += 0.34 * w - 0.18 * snap;
      b.head.rotation.z += 0.28 * w - 0.12 * snap;
      b.jaw.rotation.z = -Math.min(0.72, 0.68 * honk);
      // Chest puffs up grandly before slamming down
      b.torso.rotation.z += 0.22 * w - 0.32 * snap;
      b.shoulderL.rotation.set(-0.55 * w - 0.2 * snap, 0, 0.48 * w);
      b.shoulderR.rotation.set(0.45 * w + 0.15 * snap, 0, 0.42 * w);
      // Dramatic stomping left foot lift during windup
      if (w > 0.1) {
        rig.solveLegIK(-1, 0.22 * S * w, 0.06 + 0.34 * S * w, -0.38 * S, 0.25 * w, 0);
      }
    } else {
      // Tactical weapon-ready stance: right arm aims heavy gun, left steadies forward cleanly
      b.shoulderR.rotation.x += 0.18;
      b.upperArmR.rotation.z += 0.46 + state.kick * 0.32;
      b.forearmR.rotation.z += 0.52;
      b.upperArmL.rotation.z += 0.28;
      b.forearmL.rotation.z += 0.44;
    }
  },
  build(raw, state) {
    const b = scaledBuilder(raw);
    const p2 = state.phase2;

    // === PELVIS & OLIVE COMMAND TROUSERS ===
    b.part('pelvis', 'plushRound', 0, 0.04, 0, 0.94, 0.54, 1.02, JACKET_DARK);
    // Clean tactical side satchel mounted on pelvis (-Z) — zero hip/arm clipping!
    b.part('pelvis', 'plushPanel', -0.06, -0.02, -0.58, 0.38, 0.34, 0.18, SATCHEL_TAN, { pitch: 0.08 });
    b.part('pelvis', 'plushPanel', -0.06, 0.08, -0.60, 0.40, 0.14, 0.19, SATCHEL_STRAP, { pitch: 0.12 });
    b.part('pelvis', 'round', -0.06, 0.01, -0.68, 0.07, 0.07, 0.05, GOLD_WIRE);

    // === SPINE & TORSO (Olive Command Jacket + Crisp White Dress Shirt + Dark Necktie) ===
    b.part('spine', 'plushRound', 0, 0.04, 0, 0.96, 0.46, 1.04, JACKET_OLIVE);
    b.part('torso', 'plushCanopy', 0, 0.04, 0, 1.02, 0.98, 1.10, JACKET_OLIVE);
    // Cross-body satchel strap hugging torso cleanly
    b.capsule('torso', 0.30, 0.34, 0.38, 0.24, -0.34, -0.44, 0.036, SATCHEL_STRAP);
    b.capsule('torso', -0.32, 0.30, 0.36, -0.28, -0.32, -0.44, 0.036, SATCHEL_STRAP);

    // Crisp white dress shirt V-insert at upper chest (top strictly <= neck.y - 0.08 = 0.42!)
    b.part('torso', 'plushPanel', 0.44, 0.24, 0, 0.22, 0.34, 0.44, SHIRT_WHITE);
    // White dress shirt collar wings
    for (const s of [-1, 1] as const) {
      b.part('torso', 'plushPanel', 0.46, 0.36, s * 0.14, 0.12, 0.14, 0.20, SHIRT_WHITE, { yaw: -s * 0.35, pitch: -s * 0.22 });
    }
    // Dark charcoal necktie (triangular knot + tapered tie blade)
    b.part('torso', 'plushRound', 0.55, 0.32, 0, 0.08, 0.11, 0.12, TIE_CHARCOAL);
    b.part('torso', 'plushPanel', 0.54, 0.15, 0, 0.06, 0.28, 0.10, TIE_CHARCOAL);

    // Folded olive command jacket lapels + embroidered golden oak-leaf lapel pins!
    for (const s of [-1, 1] as const) {
      b.part('torso', 'plushPanel', 0.48, 0.22, s * 0.25, 0.14, 0.34, 0.22, JACKET_DARK, { yaw: -s * 0.38, pitch: s * 0.18 });
      // Golden oak-leaf lapel pin (central stem + twin angled gold leaves)
      b.capsule('torso', 0.55, 0.22, s * 0.26, 0.53, 0.32, s * 0.23, 0.018, GOLD_BRIGHT);
      b.part('torso', 'plushRound', 0.55, 0.28, s * 0.29, 0.04, 0.09, 0.06, GOLD_BRIGHT, { pitch: -s * 0.45 });
      b.part('torso', 'plushRound', 0.55, 0.25, s * 0.21, 0.04, 0.08, 0.06, GOLD_BRIGHT, { pitch: s * 0.45 });
    }
    // Jacket front brass buttons + pocket flaps
    for (const by of [-0.04, -0.22]) {
      b.part('torso', 'round', 0.54, by, 0.06, 0.07, 0.08, 0.08, GOLD_WIRE);
    }
    b.part('torso', 'plushPanel', 0.46, -0.14, 0.28, 0.10, 0.16, 0.24, JACKET_TRIM, { yaw: -0.35 });

    // Chest walkie-talkie radio clipped cleanly to left lapel (-Z) with sleek whip antenna!
    b.part('torso', 'plushBlock', 0.44, 0.12, -0.34, 0.18, 0.28, 0.16, RADIO_DARK, { yaw: 0.28 });
    b.part('torso', 'plushPanel', 0.52, 0.14, -0.36, 0.04, 0.16, 0.12, RADIO_LIGHT, { yaw: 0.28 });
    // Tiny speaker slots & active green/red radio LED
    b.glow('torso', 'round', 0.54, 0.22, -0.32, 0.04, 0.04, 0.04, p2 ? '#ff4a36' : '#58f288', 0.9);
    // Vertical whip antenna rising cleanly alongside left cheek (zero head clipping!)
    b.capsule('torso', 0.42, 0.26, -0.38, 0.40, 0.64, -0.44, 0.018, RADIO_DARK);
    b.part('torso', 'round', 0.40, 0.65, -0.44, 0.05, 0.05, 0.05, RADIO_LIGHT);

    // === ELONGATED UPRIGHT ARCHED GOOSE NECK ===
    b.capsule('neck', 0, 0.0, 0, 0.07, BASE_PROPS.headOffset[1] - 0.04, 0, 0.26, PLUSH_WHITE, 'plushRound');
    b.part('neck', 'plushRound', -0.02, 0.26, 0, 0.52, 0.46, 0.50, PLUSH_SHADE);

    // === EXPRESSIVE PROUD WHITE GOOSE HEAD ===
    b.part('head', 'heroFur', 0.02, 0.02, 0, 0.98, 0.88, 1.00, PLUSH_WHITE);
    for (const s of [-1, 1] as const) {
      b.part('head', 'cheekFur', 0.08, -0.10, s * 0.42, 0.40, 0.34, 0.32, PLUSH_WHITE);
    }

    // Thick dark-brown angled eyebrows above aviator sunglasses (NO blank face!)
    for (const s of [-1, 1] as const) {
      b.part(
        'head',
        'plushPanel',
        0.46,
        0.24,
        s * 0.23,
        0.10,
        0.09,
        0.30,
        BROW_DARK,
        { yaw: -s * 0.22, pitch: -s * 0.28 },
      );
    }

    // Sleek Gold-Rimmed Aviator Sunglasses (teardrop dark lenses + thin double gold bridge + wire rims!)
    // Double gold wire nose bridge
    b.capsule('head', 0.52, 0.14, -0.10, 0.52, 0.14, 0.10, 0.016, GOLD_WIRE);
    b.capsule('head', 0.53, 0.09, -0.09, 0.53, 0.09, 0.09, 0.014, GOLD_WIRE);
    for (const s of [-1, 1] as const) {
      const lz = s * 0.23;
      // Thin gold wire rim backing slightly larger than teardrop lens
      b.part('head', 'plushPanel', 0.49, 0.05, lz, 0.06, 0.26, 0.30, GOLD_WIRE, { yaw: -s * 0.22, pitch: s * 0.08 });
      // Glossy dark aviator lens
      b.part('head', 'plushPanel', 0.515, 0.05, lz, 0.05, 0.22, 0.26, LENS_DARK, { yaw: -s * 0.22, pitch: s * 0.08 }, { noTint: true });
      // Crisp diagonal glass glint (or fierce red P2 HUD reflection)
      b.part(
        'head',
        'plushPanel',
        0.542,
        0.10,
        lz - s * 0.04,
        0.02,
        0.05,
        0.12,
        p2 ? '#ff5842' : LENS_GLINT,
        { yaw: -s * 0.22, pitch: -0.45 },
        { noTint: true, glow: p2 },
      );
      // Gold temple hinge arms sweeping cleanly back along temples
      b.capsule('head', 0.44, 0.12, s * 0.38, 0.06, 0.10, s * 0.50, 0.018, RADIO_DARK);
    }

    // Single-ear tactical black+gold headset on right temple (+Z) with neat coiled cord dropping to neck!
    b.part('head', 'plushHorizontalDrum', 0.04, 0.04, 0.52, 0.20, 0.20, 0.12, RADIO_DARK);
    b.part('head', 'plushHorizontalDrum', 0.04, 0.04, 0.57, 0.13, 0.13, 0.04, GOLD_BRIGHT);
    // Coiled black cord curving gracefully from right earpiece down to collar
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const cy = -0.06 - u * 0.42;
      const cz = 0.52 - u * 0.14 + Math.sin(k * 2.4) * 0.04;
      const cx = 0.04 + Math.cos(k * 2.4) * 0.04;
      b.part('head', 'ring', cx, cy, cz, 0.10, 0.05, 0.10, RADIO_DARK, { pitch: 0.4 });
    }

    // Confident smooth golden-orange goose beak (upper on head, articulated lower on jaw for honk!)
    b.part('head', 'plushRound', 0.54, -0.07, 0, 0.46, 0.17, 0.40, BEAK_GOLD);
    b.part('head', 'plushRound', 0.72, -0.10, 0, 0.18, 0.11, 0.26, BEAK_GOLD);
    for (const s of [-1, 1] as const) {
      b.part('head', 'round', 0.62, -0.02, s * 0.08, 0.04, 0.03, 0.03, BEAK_NOSTRIL);
    }
    b.part('jaw', 'plushRound', 0.14, -0.02, 0, 0.38, 0.11, 0.34, BEAK_DEEP);

    // 3 Swept-Back Creamy-White Head-Crest Feather Tufts on hatSocket
    const crests: readonly [number, number, number, number, number][] = [
      [0.06, 0.06, 0.42, 0.24, -0.35],
      [-0.08, 0.14, 0.48, 0.26, -0.58],
      [-0.22, 0.06, 0.40, 0.22, -0.82],
    ];
    for (let i = 0; i < crests.length; i++) {
      const [cx, cy, len, h, roll] = crests[i];
      b.part('hatSocket', 'plushCanopy', cx, cy, 0, len, h, 0.20, i === 1 ? PLUSH_WHITE : PLUSH_SHADE, { roll });
    }

    // === ARMS (Olive Military Sleeves + Gold-Bordered Epaulets + White Goose Hands) ===
    for (const s of [-1, 1] as const) {
      const sh = s < 0 ? 'shoulderL' : 'shoulderR';
      const ua = s < 0 ? 'upperArmL' : 'upperArmR';
      const fa = s < 0 ? 'forearmL' : 'forearmR';
      const hd = s < 0 ? 'handL' : 'handR';

      b.part(sh, 'plushRound', 0, 0, 0, 0.36, 0.36, 0.36, JACKET_OLIVE);
      // Gold-bordered olive military epaulet on shoulder top (pops slightly higher in P2!)
      const epY = p2 ? 0.22 : 0.16;
      b.part(sh, 'plushPanel', 0, epY, s * 0.02, 0.34, 0.08, 0.26, GOLD_WIRE, { pitch: s * 0.22 });
      b.part(sh, 'plushPanel', 0, epY + 0.02, s * 0.02, 0.26, 0.06, 0.18, JACKET_DARK, { pitch: s * 0.22 });
      b.part(sh, 'round', 0, epY + 0.05, -s * 0.06, 0.06, 0.05, 0.06, GOLD_BRIGHT);

      b.capsule(ua, 0, -0.02, 0, 0, -BASE_PROPS.upperArmLen, 0, 0.16, JACKET_OLIVE, 'plushRound');
      b.capsule(fa, 0, 0, 0, 0, -BASE_PROPS.forearmLen, 0, 0.145, JACKET_DARK, 'plushRound');
      // Gold rank cuff stripe
      b.part(fa, 'plushDrum', 0, -BASE_PROPS.forearmLen + 0.08, 0, 0.31, 0.05, 0.31, GOLD_WIRE);
      b.part(hd, 'plushRound', 0.08, -0.02, 0, 0.26, 0.20, 0.22, PLUSH_WHITE);
    }

    // === LEGS & WEBBED GOOSE FEET ===
    for (const s of [-1, 1] as const) {
      const th = s < 0 ? 'thighL' : 'thighR';
      const sh = s < 0 ? 'shinL' : 'shinR';
      const ft = s < 0 ? 'footL' : 'footR';
      b.capsule(th, 0, 0, 0, 0, -BASE_PROPS.thighLen, 0, 0.14, JACKET_DARK, 'plushRound');
      b.capsule(sh, 0, 0, 0, 0, -BASE_PROPS.shinLen, 0, 0.095, BEAK_DEEP, 'plushRound');
      b.part(ft, 'plushRound', 0.12, 0.04, 0, 0.46, 0.14, 0.32, BEAK_GOLD);
    }

    // === WHITE GOOSE TAIL FAN ===
    b.featherFan('tail0', [0, 0, 0], 3, 0.36, 0.15, 0.09, 0.34, 0.10, PLUSH_WHITE, PLUSH_SHADE, { yaw: Math.PI, roll: 0.28 });
  },
};

registerBossModel(GOOSE_MODEL);
