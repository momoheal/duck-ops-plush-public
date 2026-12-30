import type { EnemyType } from '../data';
import type { Enemy } from '../game';
import { BossMotionEngine, type MotionSampleInput } from './motion';
import { BossRig } from './skeleton';
import type { BossModelDef, BossSocketMap, BossStampSink } from './types';

const MODELS = new Map<EnemyType, BossModelDef>();

/** Register an articulated boss model definition. */
export function registerBossModel(def: BossModelDef): void {
  MODELS.set(def.id, def);
}

export function getBossModel(type: EnemyType): BossModelDef | undefined {
  return MODELS.get(type);
}

export function hasArticulatedBoss(type: EnemyType): boolean {
  return MODELS.has(type);
}

export interface RenderBossParams {
  enemy: Enemy;
  x: number;
  y: number;
  z?: number;
  yaw: number;
  scale: number;
  walk: number;
  alpha: number;
  time: number;
  dt: number;
  windupDuration: number;
  quiet: boolean;
  armed: boolean;
  weaponId?: string;
  deathProgress?: number;
  deathDx?: number;
  deathDy?: number;
  custom?: MotionSampleInput['custom'];
  sink: BossStampSink;
}

/**
 * Per-Renderer3D manager that owns articulated BossRig instances, motion memory,
 * and the per-frame world socket map consumed by BossVfxSystem.
 */
export class BossRigManager {
  private readonly rigs = new WeakMap<Enemy, BossRig>();
  private readonly motion = new BossMotionEngine();
  /** Live world-space sockets for all bosses rendered in the current frame. */
  readonly frameSockets = new Map<Enemy, BossSocketMap>();

  beginFrame(): void {
    this.frameSockets.clear();
  }

  /**
   * Render an articulated boss if its BossModelDef is registered.
   * Returns `true` when rendered (caller skips legacy boss geometry); `false` falls back to legacy.
   */
  render(params: RenderBossParams): boolean {
    const { enemy } = params;
    const def = MODELS.get(enemy.type);
    if (!def) return false;

    let rig = this.rigs.get(enemy);
    if (!rig || rig.type !== enemy.type) {
      rig = new BossRig(enemy.type, def.proportions);
      this.rigs.set(enemy, rig);
    }

    const state = this.motion.sample(enemy, {
      time: params.time,
      dt: params.dt,
      yaw: params.yaw,
      walk: params.walk,
      windupDuration: params.windupDuration,
      quiet: params.quiet,
      deathProgress: params.deathProgress,
      deathDx: params.deathDx,
      deathDy: params.deathDy,
      custom: params.custom,
    });

    rig.resetToRest();
    this.motion.applyPose(rig, state, def.species);
    if (def.poseHook) {
      def.poseHook(rig, state, enemy);
    }
    rig.updateWorld(params.yaw);

    const originZ = params.z ?? 0;
    const sockets = rig.extractSockets(params.x, params.y, originZ, params.scale, params.yaw);
    this.frameSockets.set(enemy, sockets);

    const builder = rig.createBuilder(
      params.sink,
      state,
      params.x,
      params.y,
      originZ,
      params.scale,
      params.alpha,
    );
    def.build(builder, state, enemy);

    // Mount primary firearm strictly onto the boss's weapon socket bone if armed & not hidden.
    const hideList = def.weaponMount?.hideDuringSkills;
    const hiddenBySkill = !!hideList && state.phase !== 'idle' && state.phase !== 'move' && hideList.includes(state.skill);
    if (params.armed && params.weaponId && def.proportions.weaponHand !== 'none' && !hiddenBySkill && state.deathProgress < 0.85) {
      const mount = def.weaponMount;
      const muzzleGlow = state.kick > 0.2 ? 0.55 + 0.4 * state.kick : 0;
      builder.weapon(
        params.weaponId,
        mount?.bone,
        mount?.offset,
        mount?.rot,
        mount?.scale ?? 0.5,
        muzzleGlow,
      );
    }

    return true;
  }

  /** Record a custom socket map (e.g., for CookieCatRig) so BossVfxSystem sees all 14 bosses uniformly. */
  recordExternalSockets(enemy: Enemy, sockets: BossSocketMap): void {
    this.frameSockets.set(enemy, sockets);
  }
}

/**
 * Wave 2B boss model registrations will be imported here once model files land:
 *   import './models/pharaoh-falcon';
 *   import './models/duck-king';
 *   import './models/teddy-bear';
 *   import './models/brood-queen';
 *   import './models/frost-marshal';
 *   import './models/iron-guard';
 *   import './models/flame-ace';
 *   import './models/radar-warden';
 *   import './models/harvest';
 *   import './models/goose';
 *   import './models/harbor-boss';
 *   import './models/foundry-boss';
 *   import './models/black-sail';
 */
/**
 * Leaf registry store (zero imports from `./models/*` to prevent circular ESM TDZ).
 * Import `ensureBossModelsRegistered` from `./all-models` at the renderer entry point.
 */
