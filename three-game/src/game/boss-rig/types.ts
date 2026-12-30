import type { Bone, Quaternion } from 'three';
import type { EnemyType } from '../data';
import type { Enemy } from '../game';

/** Shapes supported by Renderer3D.stamp() and stampGlow(). */
export type BossShape =
  | 'plushRound'
  | 'plushBlock'
  | 'plushPanel'
  | 'plushDrum'
  | 'plushHorizontalDrum'
  | 'plushCanopy'
  | 'plushCone'
  | 'heroFur'
  | 'cheekFur'
  | 'smooth'
  | 'round'
  | 'block'
  | 'drum'
  | 'crown'
  | 'pine'
  | 'ring'
  | 'disc'
  | 'dish'
  | 'flame'
  | 'spindle'
  | 'bud'
  | 'squarePyramid';

/** Complete hierarchical bone roster for all articulated bosses. */
export type BossBoneName =
  | 'root'
  | 'pelvis'
  | 'spine'
  | 'torso'
  | 'neck'
  | 'head'
  | 'jaw'
  | 'hatSocket'
  | 'shoulderL'
  | 'upperArmL'
  | 'forearmL'
  | 'handL'
  | 'weaponSocketL'
  | 'shoulderR'
  | 'upperArmR'
  | 'forearmR'
  | 'handR'
  | 'weaponSocketR'
  | 'wingRootL'
  | 'wingMidL'
  | 'wingTipL'
  | 'wingRootR'
  | 'wingMidR'
  | 'wingTipR'
  | 'hipL'
  | 'thighL'
  | 'shinL'
  | 'footL'
  | 'hipR'
  | 'thighR'
  | 'shinR'
  | 'footR'
  | 'tail0'
  | 'tail1'
  | 'tail2'
  | 'tail3'
  | 'cape'
  | 'capeL'
  | 'capeR'
  | 'backProp';

export type BossSpeciesPreset =
  | 'raptor'
  | 'waterfowl'
  | 'heavyBiped'
  | 'bear'
  | 'monarch'
  | 'aerial'
  | 'armored'
  | 'maritime'
  | 'scarecrow';

export type Vec3Tuple = readonly [number, number, number];

/**
 * Parametric rest-pose skeleton dimensions in normalized boss radius units
 * (1.0 = e.r * ACTOR_VISUAL_SCALE_BOSS).
 * Rig axes: +X = forward (nose/beak), +Y = up (vertical), +Z = right (-Z = left).
 */
export interface BossProportions {
  /** Height of pelvis above ground (ground = 0). Must satisfy pelvisY >= thighLen + shinLen * 0.72. */
  pelvisY: number;
  /** Spine segment vertical rise from pelvis -> spine. */
  spineLen: number;
  /** Torso segment vertical rise from spine -> torso center. */
  torsoLen: number;
  /** Torso half-extents used for automatic shoulder/collar anti-clipping clearances. */
  torsoLength: number; // X (front-back full size)
  torsoHeight: number; // Y (vertical full size)
  torsoWidth: number;  // Z (left-right full size)
  /** Neck base relative to torso center [x, y, z]. */
  neckOffset: Vec3Tuple;
  /** Head pivot relative to neck base [x, y, z]. */
  headOffset: Vec3Tuple;
  /** Jaw / lower beak pivot relative to head [x, y, z]. */
  jawOffset?: Vec3Tuple;
  /** Crown / hat socket relative to head [x, y, z]. */
  hatOffset?: Vec3Tuple;
  /** Right shoulder socket relative to torso [x, y, +z]; left is mirrored in Z. */
  shoulderOffset: Vec3Tuple;
  upperArmLen: number;
  forearmLen: number;
  handLen: number;
  /** Optional dedicated 3-segment wing root relative to torso [x, y, +z]; left mirrored in Z. */
  wingRootOffset?: Vec3Tuple;
  wingMidLen?: number;
  wingTipLen?: number;
  /** Right hip socket relative to pelvis [x, y, +z]; left mirrored in Z. */
  hipOffset: Vec3Tuple;
  thighLen: number;
  shinLen: number;
  /** Tail root relative to pelvis [x, y, z] and length per tail segment (4 segments). */
  tailOffset?: Vec3Tuple;
  tailSegLen?: number;
  /** Cape anchor relative to torso [x, y, z]. */
  capeOffset?: Vec3Tuple;
  /** Back prop (jetpack, furnace, basket, radar, parrot perch) relative to torso [x, y, z]. */
  backPropOffset?: Vec3Tuple;
  /** Weapon hand default socket. */
  weaponHand?: 'right' | 'left' | 'both' | 'none';
  hasWings?: boolean;
  hasTail?: boolean;
  hasCape?: boolean;
  hasJaw?: boolean;
}

/** Game world coordinate point / direction: x = map X, y = map Y, z = vertical height UP. */
export interface WorldVec3 {
  x: number;
  y: number;
  z: number;
}

export interface BossSocketPose {
  pos: WorldVec3;
  /** Unit forward direction in game world coords (x = map X, y = map Y, z = up). */
  dir: WorldVec3;
}

/**
 * World-space socket snapshot extracted every frame from the posed THREE.Bone hierarchy.
 * Consumed by BossVfxSystem so beams, projectiles, shockwaves, and auras emit directly
 * from the boss's actual weapon, beak, wingtips, crown, hands, and feet.
 */
export interface BossSocketMap {
  root: BossSocketPose;
  chest: BossSocketPose;
  head: BossSocketPose;
  beak: BossSocketPose;
  crown: BossSocketPose;
  weapon: BossSocketPose;
  offhand: BossSocketPose;
  handL: BossSocketPose;
  handR: BossSocketPose;
  wingTipL: BossSocketPose;
  wingTipR: BossSocketPose;
  backProp: BossSocketPose;
  tailTip: BossSocketPose;
  footL: BossSocketPose;
  footR: BossSocketPose;
  /** Boss visual radius scale (e.r * ACTOR_VISUAL_SCALE_BOSS). */
  scale: number;
  /** Current body facing yaw in radians. */
  yaw: number;
}

export type BossActionPhase =
  | 'idle'
  | 'move'
  | 'windup'
  | 'cast'
  | 'active'
  | 'recover'
  | 'stun'
  | 'phase2'
  | 'death';

export type BossSkillArchetype =
  | 'none'
  | 'charge'   // charge, surf, teddyPounce, scarabRush
  | 'slam'     // quake, slam, fissure, reap, dropAnchor, highTide, teddyParade
  | 'channel'  // sunScorch, royalBind, summon, sporeSplit, iceBox, pulse, heatWave
  | 'barrage'; // ironBarrage, scan, strafe, gunRun, anchorRing, slagRain

export interface BossActionState {
  phase: BossActionPhase;
  skill: string;
  archetype: BossSkillArchetype;
  /** 0..1 progress within the active phase (windup/cast/active/recover/death). */
  progress: number;
  windup: number;
  castSnap: number;
  activeHold: number;
  recover: number;
  echo: number;
  /** Normalized movement speed 0..1. */
  moveSpeed: number;
  /** Movement heading relative to body yaw (radians). */
  moveHeading: number;
  walkPhase: number;
  /** Smoothed angular velocity in [-1, 1] for turn banking & head look-ahead. */
  turnRate: number;
  /** Braking momentum 0..1 after stopping. */
  brake: number;
  /** Hit flinch impulse 0..1 and local hit direction angle. */
  hitFlinch: number;
  hitDir: number;
  /** Weapon fire kick 0..1. */
  kick: number;
  /** True when HP crossed phase2 threshold. */
  phase2: boolean;
  /** 0..1 burst envelope right after entering phase 2. */
  enrageBurst: number;
  /** 0..1 collapse progress when dead/ghosting. */
  deathProgress: number;
  /** Knockback direction in local space during death collapse. */
  deathDirX: number;
  deathDirZ: number;
  time: number;
  dt: number;
  quiet: boolean;
  /** Boss-specific optional channels (eclipseSquint, foundryValve, ironShieldScale, etc.). */
  custom: {
    eclipseSquint: number;
    foundryValve: number;
    ironShieldScale: number;
    nurseryCradle: number;
    parrotStartle: number;
    frostBrace: number;
  };
}

export interface LocalRot {
  /** Rotation around bone-local +Y (up), radians. */
  yaw?: number;
  /** Rotation around bone-local +X (forward/roll-tilt), radians. */
  pitch?: number;
  /** Rotation around bone-local +Z (right/pitch-nod), radians. */
  roll?: number;
}

export interface PartOpts {
  alpha?: number;
  glow?: boolean;
  /** Skip phase2 darken / hit flash tinting (e.g. bright gems or catchlights). */
  noTint?: boolean;
  renderOrder?: number;
}

/** Computed anti-clipping safety metrics for the active boss proportions. */
export interface BossClearances {
  readonly torsoHalfX: number;
  readonly torsoHalfY: number;
  readonly torsoHalfZ: number;
  /** Minimum lateral |z| from torso center so shoulder/arm pieces clear torso sides. */
  readonly shoulderClearZ: number;
  /** Minimum local Y above torso center for collar/neck clearance. */
  readonly collarClearY: number;
  /** Minimum ground clearance Y (0.02 normalized). */
  readonly groundY: number;
}

/**
 * Bone-local plush geometry emitter passed into each boss's `build()` function.
 * All coordinates (lx, ly, lz) are LOCAL to the named bone:
 *   +lx = forward along bone, +ly = up along bone, +lz = right along bone.
 * Zero heuristic bounding-box guessing; every part strictly follows its parent bone!
 */
export interface BossPartBuilder {
  readonly clearances: BossClearances;
  readonly proportions: BossProportions;

  /** Stamp a plush primitive strictly in `bone`'s local space. */
  part(
    bone: BossBoneName,
    shape: BossShape,
    lx: number,
    ly: number,
    lz: number,
    w: number,
    h: number,
    d: number,
    color: string,
    rot?: LocalRot,
    opts?: PartOpts,
  ): void;

  /** Stamp an emissive/glow primitive strictly in `bone`'s local space. */
  glow(
    bone: BossBoneName,
    shape: BossShape,
    lx: number,
    ly: number,
    lz: number,
    w: number,
    h: number,
    d: number,
    color: string,
    alpha?: number,
    rot?: LocalRot,
  ): void;

  /**
   * Stamp a smooth plush segment connecting two points in `bone`'s local space.
   * Ideal for limbs, straps, talons, beaks, weapon handles, piping, and cables
   * with zero gaps or corner penetration.
   */
  capsule(
    bone: BossBoneName,
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    radius: number,
    color: string,
    shape?: BossShape,
    opts?: PartOpts,
  ): void;

  /** Stamp a raised embroidered felt stitch line between two bone-local points. */
  stitch(
    bone: BossBoneName,
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    thickness: number,
    color: string,
  ): void;

  /** Stamp a fanned array of layered feathers/plumes anchored at `origin` in `bone` space. */
  featherFan(
    bone: BossBoneName,
    origin: Vec3Tuple,
    count: number,
    length: number,
    width: number,
    thickness: number,
    spreadYaw: number,
    spreadRoll: number,
    colorPrimary: string,
    colorAlt: string,
    baseRot?: LocalRot,
  ): void;

  /** Stamp a plush button eye (or glowing rage eye in phase 2) on `bone` (usually 'head'). */
  eye(
    bone: BossBoneName,
    lx: number,
    ly: number,
    lz: number,
    radius: number,
    pupilColor: string,
    glintColor?: string,
    rage?: boolean,
    rageColor?: string,
  ): void;

  /** Stamp a 3D gun model attached directly to a bone socket (usually 'weaponSocketR'). */
  weapon(
    weaponId: string,
    bone?: BossBoneName,
    offset?: Vec3Tuple,
    rot?: LocalRot,
    scaleMul?: number,
    muzzleGlow?: number,
  ): void;
}

/** Exposed rig interface passed to `poseHook` and `BossMotionEngine`. */
export interface BossRigInstance {
  readonly type: EnemyType;
  readonly proportions: BossProportions;
  readonly clearances: BossClearances;
  readonly bones: Record<BossBoneName, Bone>;
  readonly worldQuats: Record<BossBoneName, Quaternion>;
  /** Solve analytic 2-bone leg IK in rig-root space (target in normalized rig coords: X=fwd, Y=up, Z=right). */
  solveLegIK(side: -1 | 1, tx: number, ty: number, tz: number, footPitch?: number, footRoll?: number): void;
  /** Solve analytic 2-bone arm IK in rig-root space (target in normalized rig coords). */
  solveArmIK(side: -1 | 1, tx: number, ty: number, tz: number, elbowOutBias?: number, handRot?: LocalRot): void;
  /** Recompute matrixWorld & cached world quaternions for all bones. */
  updateWorld(yaw: number): void;
  /** Extract game-world sockets after posing. */
  extractSockets(originX: number, originY: number, originZ: number, scale: number, yaw: number): BossSocketMap;
}

/** Definition exported by each boss model file under `src/game/boss-rig/models/`. */
export interface BossModelDef {
  readonly id: EnemyType;
  readonly species: BossSpeciesPreset;
  readonly proportions: BossProportions;
  /** Optional custom gun mounting config; if omitted, uses enemy's default weapon on `weaponSocketR`. */
  readonly weaponMount?: {
    bone: BossBoneName;
    offset: Vec3Tuple;
    rot?: LocalRot;
    scale?: number;
    hideDuringSkills?: readonly string[];
  };
  /** Optional boss-specific bone pose adjustments executed AFTER base procedural motion and BEFORE matrix update. */
  readonly poseHook?: (rig: BossRigInstance, state: BossActionState, e: Enemy) => void;
  /** Pure bone-local plush geometry builder. Zero world-space guessing. */
  readonly build: (b: BossPartBuilder, state: BossActionState, e: Enemy) => void;
}

/** Low-level stamp callbacks bridged from Renderer3D into BossRig. */
export interface BossStampSink {
  stamp(
    shape: BossShape,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    angle: number,
    alpha: number,
    pitch: number,
    roll: number,
    parentRotation?: Quaternion,
    renderOrder?: number,
  ): void;
  stampGlow(
    shape: BossShape,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    angle: number,
    alpha: number,
    pitch?: number,
    roll?: number,
    parentRotation?: Quaternion,
  ): void;
  stampGun(
    weaponId: string,
    x: number,
    y: number,
    z: number,
    yaw: number,
    scale: number,
    elevation: number,
    muzzleGlow: number,
  ): void;
  tint(color: string): string;
}
