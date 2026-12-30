import { registerBossModel } from '../registry';
import type { BossModelDef, BossPartBuilder, BossProportions } from '../types';

const PROPORTIONS: BossProportions = {
  pelvisY: 0.48,
  spineLen: 0.22,
  torsoLen: 0.36,
  torsoLength: 1.16,
  torsoHeight: 1.06,
  torsoWidth: 1.28,
  neckOffset: [0.08, 0.56, 0],
  headOffset: [0.05, 0.48, 0],
  jawOffset: [0.42, -0.15, 0],
  hatOffset: [0.00, 0.42, 0],
  shoulderOffset: [0.04, 0.32, 0.74],
  upperArmLen: 0.40,
  forearmLen: 0.36,
  handLen: 0.16,
  hipOffset: [0.02, -0.04, 0.38],
  thighLen: 0.26,
  shinLen: 0.24,
  backPropOffset: [-0.66, 0.10, 0],
  weaponHand: 'right',
  hasJaw: true,
  hasTail: false,
  hasWings: false,
  hasCape: false,
};

// Concept-art palette from plush-avatar-foundryBoss.webp (WARM RUSSET-BROWN DUCK — NOT pale grey!)
const RUSSET_FUR = '#8F512C';
const RUSSET_CHEEK = '#A8643A';
const RUSSET_DEEP = '#6C3B1E';
const BEAK_GOLD = '#F29A2B';
const BEAK_LOW = '#D87A1E';
const BEAK_TONGUE = '#D98C64';
const BROW_DARK = '#2E1A10';
const EYE_INK = '#19120E';

const BRONZE_DOME = '#8D502D';
const BRONZE_BRIGHT = '#B56E3D';
const BRONZE_RIM = '#6D3D24';
const COPPER_STACK = '#B86A38';
const COPPER_LIP = '#D68B54';
const FLUE_DARK = '#2D1C14';
const VISOR_IRON = '#8B7A6E';
const VISOR_DARK = '#594D46';
const VISOR_SLOT = '#261F1C';

const LEATHER_DARK = '#4E3A32';
const LEATHER_STRAP = '#3B2B24';
const LEATHER_STITCH = '#8E705B';
const GOLD_HAMMER = '#F0BC46';
const GOLD_TRIM = '#D8A242';
const IRON_BOILER = '#4A3F3B';
const VALVE_RED = '#C4382A';
const STEAM_COTTON = '#F4F0E8';
const MOLTEN_CORE = '#FF7A28';
const MOLTEN_HOT = '#FFD45E';

function buildFoundryHelmet(b: BossPartBuilder, time: number, valve: number, p2: boolean, quiet: boolean): void {
  // Riveted burnished bronze foundry dome cleanly perched on upper crown (eyes & brows 100% clear beneath!)
  b.part('hatSocket', 'plushCanopy', -0.02, 0.22, 0, 1.12, 0.64, 1.18, BRONZE_DOME);
  // Central bronze spine rib running front-to-back over crown
  b.part('hatSocket', 'plushPanel', -0.02, 0.44, 0, 0.86, 0.14, 0.16, BRONZE_BRIGHT);
  // Rolled riveted bronze helmet brim flaring cleanly around back & sides (raised at brow!)
  b.part('hatSocket', 'plushDrum', -0.02, 0.02, 0, 1.24, 0.14, 1.32, BRONZE_RIM);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.part('hatSocket', 'round', Math.cos(a) * 0.60, 0.06, Math.sin(a) * 0.64, 0.08, 0.08, 0.08, GOLD_TRIM);
  }

  // Raised slotted medieval iron welding visor pushed cleanly UP on forehead (NEVER covering eyes!)
  const visorDrop = Math.min(0.18, valve * 0.16);
  const vy = 0.25 - visorDrop * 0.25;
  const vRoll = 0.34 - visorDrop * 0.55;
  b.part('hatSocket', 'plushPanel', 0.48, vy, 0, 0.14, 0.34, 0.66, VISOR_IRON, { roll: vRoll });
  b.part('hatSocket', 'plushPanel', 0.46, vy, 0, 0.12, 0.38, 0.72, VISOR_DARK, { roll: vRoll });
  // 5 crisp dark vertical ventilation slots across the raised welding visor
  for (let k = -2; k <= 2; k++) {
    b.part('hatSocket', 'plushBlock', 0.55, vy + 0.02, k * 0.115, 0.04, 0.20, 0.048, VISOR_SLOT, { roll: vRoll });
  }
  // Brass side hinge bolts on visor
  for (const s of [-1, 1] as const) {
    b.part('hatSocket', 'round', 0.44, vy - 0.02, s * 0.37, 0.09, 0.09, 0.09, GOLD_HAMMER);
  }

  // Twin angled steaming copper exhaust chimneys symmetrically on helmet sides!
  const puffPhase = quiet ? 0 : time * (p2 ? 4.4 : 2.8);
  for (const s of [-1, 1] as const) {
    const tilt = -s * 0.28;
    b.part('hatSocket', 'plushDrum', -0.04, 0.56, s * 0.36, 0.24, 0.42, 0.24, COPPER_STACK, { pitch: tilt });
    // Flared copper chimney collar lip + dark inner flue
    b.part('hatSocket', 'plushDrum', -0.04, 0.74, s * 0.42, 0.30, 0.09, 0.30, COPPER_LIP, { pitch: tilt });
    b.part('hatSocket', 'plushDrum', -0.04, 0.78, s * 0.43, 0.18, 0.04, 0.18, FLUE_DARK, { pitch: tilt });
    // Fluffy white cotton-steam puffs rising cleanly from each copper chimney!
    const steamBoost = 1 + valve * 0.55 + (p2 ? 0.28 : 0);
    for (let k = 0; k < 2; k++) {
      const cycle = (puffPhase + k * 0.5 + (s > 0 ? 0.25 : 0)) % 1;
      const py = 0.88 + cycle * 0.38 * steamBoost;
      const pz = s * (0.45 + cycle * 0.20);
      const px = -0.06 - cycle * 0.14;
      const rad = (0.18 + Math.sin(cycle * Math.PI) * 0.14) * steamBoost;
      b.part('hatSocket', 'plushRound', px, py, pz, rad, rad * 0.9, rad, STEAM_COTTON, undefined, { alpha: 0.88 - cycle * 0.45 });
    }
  }
}

function buildMoltenFurnaceBackpack(b: BossPartBuilder, valve: number, heat: number, p2: boolean): void {
  // Compact riveted iron & bronze furnace boiler drum squarely on backProp
  b.part('backProp', 'plushDrum', -0.14, 0.04, 0, 0.58, 0.78, 0.76, IRON_BOILER);
  // Top & bottom bronze reinforcing hoops
  b.part('backProp', 'plushDrum', -0.14, 0.36, 0, 0.62, 0.10, 0.80, BRONZE_BRIGHT);
  b.part('backProp', 'plushDrum', -0.14, -0.28, 0, 0.62, 0.10, 0.80, BRONZE_RIM);
  // Domed copper boiler cap
  b.part('backProp', 'plushRound', -0.14, 0.44, 0, 0.52, 0.24, 0.66, BRONZE_DOME);

  // Flush-seated molten furnace grate window recessed inside boiler wall (zero protruding neon bar!)
  const emberAlpha = Math.min(0.45, 0.24 + heat * 0.18 + valve * 0.14 + (p2 ? 0.08 : 0));
  b.part('backProp', 'plushPanel', -0.35, 0.04, 0, 0.10, 0.38, 0.42, '#ff6a1a', undefined, { noTint: true });
  b.glow('backProp', 'round', -0.36, 0.04, 0, 0.08, 0.24, 0.28, MOLTEN_CORE, emberAlpha);
  // Horizontal cast-iron furnace grate bars flush over molten core
  for (const gy of [-0.10, 0.04, 0.18]) {
    b.part('backProp', 'plushBlock', -0.41, gy, 0, 0.04, 0.042, 0.46, IRON_BOILER);
  }

  // Interactive vent valve wheel mounted cleanly on boiler right flank (+Z) turning with custom.foundryValve!
  const wheelSpin = valve * Math.PI * 1.4;
  b.capsule('backProp', -0.14, 0.16, 0.36, -0.14, 0.16, 0.50, 0.04, BRONZE_BRIGHT);
  b.part('backProp', 'ring', -0.14, 0.16, 0.52, 0.26, 0.05, 0.26, VALVE_RED, { pitch: Math.PI * 0.5, yaw: wheelSpin });
  b.capsule('backProp', -0.14, 0.16 - 0.11 * Math.cos(wheelSpin), 0.52, -0.14, 0.16 + 0.11 * Math.cos(wheelSpin), 0.52, 0.022, VALVE_RED);
  if (valve > 0.15 || heat > 0.2) {
    b.glow('backProp', 'round', -0.14, 0.52, 0, 0.24, 0.18, 0.24, MOLTEN_HOT, 0.55 + valve * 0.4);
  }
}

function buildFoundryHammer(b: BossPartBuilder, hot: boolean): void {
  // Heavy iron blacksmith forge hammer gripped in off-hand (handL) — zero overlap with heavy rifle on weaponSocketR!
  b.capsule('handL', 0.06, -0.22, 0, 0.18, 0.42, -0.04, 0.044, BRONZE_RIM);
  b.part('handL', 'plushBlock', 0.20, 0.44, -0.05, 0.44, 0.24, 0.26, IRON_BOILER, { roll: -0.18 });
  b.part('handL', 'plushPanel', 0.20, 0.44, -0.05, 0.48, 0.12, 0.28, BRONZE_BRIGHT, { roll: -0.18 });
  if (hot) {
    b.glow('handL', 'plushPanel', 0.41, 0.41, -0.05, 0.08, 0.22, 0.24, MOLTEN_CORE, 0.85, { roll: -0.18 });
  }
}

export const FOUNDRY_BOSS_MODEL: BossModelDef = {
  id: 'foundryBoss',
  species: 'heavyBiped',
  proportions: PROPORTIONS,
  // Heavy foundry rifle cleanly on weaponSocketR
  weaponMount: {
    bone: 'weaponSocketR',
    offset: [0.08, 0.02, 0],
    scale: 0.58,
    hideDuringSkills: ['pulse', 'heatWave'],
  },
  poseHook(rig, state) {
    if (state.deathProgress > 0.01) return;
    const b = rig.bones;
    const heatSkill = /pulse|heatWave|slag/i.test(state.skill);
    const w = state.windup;
    const snap = state.castSnap;
    const hold = state.activeHold;
    const valve = state.custom.foundryValve;

    // Boiler shudder & pressure build during heat wave or valve vent
    const shudder = (w > 0.1 || valve > 0.2) && !state.quiet
      ? Math.sin(state.time * 28) * 0.04 * Math.max(w, valve)
      : 0;
    b.backProp.rotation.x = shudder;
    b.backProp.rotation.z = -0.08 * valve - 0.12 * w;

    if (heatSkill && (w > 0 || snap > 0 || hold > 0)) {
      // Brace wide, roar to the sky while venting furnace core, then slam forge hammer & blast molten wave!
      b.torso.rotation.z += 0.24 * w - 0.34 * snap;
      b.head.rotation.z += 0.28 * w - 0.16 * snap;
      b.jaw.rotation.z = -Math.min(0.74, 0.65 * Math.max(w, snap, hold * 0.6));
      b.shoulderL.rotation.set(-0.52 * w - 0.18 * snap, 0, 0.85 * w - 0.65 * snap);
      b.upperArmL.rotation.set(-0.22 * w, 0, 0.95 * w - 0.55 * snap);
      b.forearmL.rotation.z = 0.28 + 0.35 * w;
      b.shoulderR.rotation.set(0.42 * w + 0.22 * snap, 0, 0.55 * w - 0.35 * snap);
    } else {
      // Heavy braced rifle stance on right, forge hammer poised on left
      b.upperArmR.rotation.z += 0.44 + state.kick * 0.36;
      b.forearmR.rotation.z += 0.48;
      b.shoulderL.rotation.x -= 0.16;
      b.upperArmL.rotation.z += 0.26;
      b.forearmL.rotation.z += 0.52;
    }
  },
  build(b, state) {
    const p2 = state.phase2;
    const valve = state.custom.foundryValve;
    const heat = /pulse|heatWave|slag/i.test(state.skill)
      ? Math.max(state.windup, state.castSnap, state.activeHold)
      : 0;

    // === PELVIS & HEAVY LEATHER BLACKSMITH APRON SKIRT ===
    b.part('pelvis', 'plushRound', 0, 0.04, 0, 1.08, 0.58, 1.18, LEATHER_DARK);
    // Heavy tool belt with brass rivets & front buckle
    b.part('pelvis', 'plushDrum', 0, 0.18, 0, 1.12, 0.13, 1.22, LEATHER_STRAP);
    b.part('pelvis', 'plushPanel', 0.56, 0.18, 0, 0.08, 0.16, 0.24, GOLD_TRIM);

    // === SPINE & TORSO (Warm Russet Body + Heavy Leather Overalls CLEANLY BELOW neck.y - 0.08!) ===
    b.part('spine', 'plushRound', 0, 0.04, 0, 1.10, 0.50, 1.22, LEATHER_DARK);
    // Broad warm russet-brown upper torso visible cleanly above overalls bib
    b.part('torso', 'plushCanopy', 0, 0.04, 0, 1.14, 1.02, 1.26, RUSSET_FUR);
    // Heavy leather blacksmith overalls lower wrap & front bib — top edge STRICTLY at ly = 0.36 (neck.y = 0.56 -> 0.20 clearance! ZERO beak clipping!)
    b.part('torso', 'plushRound', 0.02, -0.10, 0, 1.16, 0.74, 1.28, LEATHER_DARK);
    b.part('torso', 'plushPanel', 0.48, 0.04, 0, 0.22, 0.58, 0.78, LEATHER_DARK);
    // Brass-stitched upper bib hem at ly = 0.34 (well clear of chin & beak!)
    b.stitch('torso', 0.58, 0.33, -0.36, 0.58, 0.33, 0.36, 0.026, GOLD_TRIM);
    b.stitch('torso', 0.57, 0.26, -0.34, 0.57, -0.22, -0.34, 0.022, LEATHER_STITCH);
    b.stitch('torso', 0.57, 0.26, 0.34, 0.57, -0.22, 0.34, 0.022, LEATHER_STITCH);

    // Thick riveted leather shoulder straps + brass buckle studs
    for (const s of [-1, 1] as const) {
      b.capsule('torso', 0.46, 0.26, s * 0.30, 0.14, 0.44, s * 0.42, 0.072, LEATHER_STRAP);
      b.capsule('torso', 0.14, 0.44, s * 0.42, -0.36, 0.26, s * 0.38, 0.068, LEATHER_STRAP);
      b.part('torso', 'round', 0.59, 0.27, s * 0.30, 0.12, 0.12, 0.08, GOLD_HAMMER);
    }

    // Iconic Crossed Golden Hammers Emblem boldly centered on the chest overalls bib!
    for (const s of [-1, 1] as const) {
      b.capsule('torso', 0.60, -0.06, -s * 0.12, 0.60, 0.18, s * 0.12, 0.024, GOLD_TRIM);
      b.part('torso', 'plushBlock', 0.61, 0.16, s * 0.10, 0.06, 0.09, 0.16, GOLD_HAMMER, { pitch: s * 0.78 });
    }

    // Molten Furnace Boiler Backpack mounted squarely on backProp
    buildMoltenFurnaceBackpack(b, valve, heat, p2);

    // === NECK & WARM RUSSET-BROWN PLUSH DUCK HEAD (#8F512C!) ===
    b.part('neck', 'plushRound', 0, 0.14, 0, 0.68, 0.44, 0.74, RUSSET_FUR);
    b.part('head', 'heroFur', 0, 0.02, 0, 1.06, 0.96, 1.14, RUSSET_FUR);
    for (const s of [-1, 1] as const) {
      // Fluffy warm russet cheek puffs
      b.part('head', 'cheekFur', 0.10, -0.14, s * 0.46, 0.48, 0.40, 0.38, RUSSET_CHEEK);
      // Glossy button eyes (clearly visible beneath raised welding visor!) + fierce dark angry brows
      b.eye('head', 0.47, 0.07, s * 0.25, 0.105, EYE_INK, '#fff6dc', p2, '#ff7426');
      b.part(
        'head',
        'plushPanel',
        0.49,
        0.21,
        s * 0.25,
        0.10,
        0.09,
        0.31,
        BROW_DARK,
        { yaw: -s * 0.24, pitch: -s * 0.34 },
      );
    }

    // Wide shouting golden-orange duck beak (upper on head, articulated lower on jaw)
    b.part('head', 'plushRound', 0.56, -0.07, 0, 0.48, 0.18, 0.48, BEAK_GOLD);
    b.part('head', 'round', 0.64, -0.02, -0.08, 0.036, 0.03, 0.03, BROW_DARK);
    b.part('head', 'round', 0.64, -0.02, 0.08, 0.036, 0.03, 0.03, BROW_DARK);
    b.part('jaw', 'plushRound', 0.14, -0.03, 0, 0.40, 0.14, 0.40, BEAK_LOW);
    b.part('jaw', 'plushRound', 0.12, 0.03, 0, 0.26, 0.07, 0.24, BEAK_TONGUE);

    // Domed bronze foundry helmet with raised slotted iron visor & twin steaming copper chimneys on hatSocket
    buildFoundryHelmet(b, state.time, valve, p2, state.quiet);

    // === ARMS (Riveted Bronze Pauldrons + Sturdy Russet Arms + Leather Bracers) ===
    for (const s of [-1, 1] as const) {
      const sh = s < 0 ? 'shoulderL' : 'shoulderR';
      const ua = s < 0 ? 'upperArmL' : 'upperArmR';
      const fa = s < 0 ? 'forearmL' : 'forearmR';
      const hd = s < 0 ? 'handL' : 'handR';

      b.part(sh, 'plushRound', 0, 0, 0, 0.40, 0.40, 0.40, RUSSET_DEEP);
      // Heavy riveted bronze shoulder pauldron with gold border trim
      b.part(sh, 'plushPanel', 0, 0.16, s * 0.05, 0.44, 0.18, 0.42, BRONZE_DOME, { pitch: s * 0.32 });
      b.part(sh, 'plushPanel', 0, 0.12, s * 0.07, 0.48, 0.06, 0.46, GOLD_TRIM, { pitch: s * 0.32 });
      b.part(sh, 'round', 0.12, 0.21, s * 0.08, 0.07, 0.07, 0.07, GOLD_HAMMER);
      b.part(sh, 'round', -0.12, 0.21, s * 0.08, 0.07, 0.07, 0.07, GOLD_HAMMER);

      b.capsule(ua, 0, -0.02, 0, 0, -PROPORTIONS.upperArmLen, 0, 0.18, RUSSET_FUR, 'plushRound');
      b.capsule(fa, 0, 0, 0, 0, -PROPORTIONS.forearmLen, 0, 0.165, LEATHER_DARK, 'plushRound');
      // Bronze bracer cuff band
      b.part(fa, 'plushDrum', 0, -PROPORTIONS.forearmLen + 0.08, 0, 0.35, 0.07, 0.35, BRONZE_BRIGHT);
      b.part(hd, 'plushRound', 0.08, -0.02, 0, 0.28, 0.22, 0.24, LEATHER_STRAP);
    }

    // Forge hammer in left gauntlet (heavy foundry rifle sits cleanly on weaponSocketR!)
    buildFoundryHammer(b, p2 || heat > 0.25);

    // === HEAVY WORK BOOTS & LEGS ===
    for (const s of [-1, 1] as const) {
      const th = s < 0 ? 'thighL' : 'thighR';
      const sh = s < 0 ? 'shinL' : 'shinR';
      const ft = s < 0 ? 'footL' : 'footR';
      b.capsule(th, 0, 0, 0, 0, -PROPORTIONS.thighLen, 0, 0.16, LEATHER_DARK, 'plushRound');
      b.capsule(sh, 0, 0, 0, 0, -PROPORTIONS.shinLen, 0, 0.13, IRON_BOILER, 'plushRound');
      b.part(ft, 'plushRound', 0.12, 0.05, 0, 0.48, 0.17, 0.34, LEATHER_STRAP);
      // Steel toe-cap guard
      b.part(ft, 'plushRound', 0.28, 0.05, 0, 0.20, 0.14, 0.28, BRONZE_RIM);
    }
  },
};

registerBossModel(FOUNDRY_BOSS_MODEL);
