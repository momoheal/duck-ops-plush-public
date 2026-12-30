import { Bone, Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { EnemyType } from '../data';
import type {
  BossActionState,
  BossBoneName,
  BossClearances,
  BossPartBuilder,
  BossProportions,
  BossRigInstance,
  BossSocketMap,
  BossSocketPose,
  BossStampSink,
  LocalRot,
} from './types';

const DOWN = new Vector3(0, -1, 0);
const X_AXIS = new Vector3(1, 0, 0);
const UP = new Vector3(0, 1, 0);
const GROUND_Y = 0.02;

function makeBone(name: BossBoneName, parent: Bone | null, x: number, y: number, z: number): Bone {
  const b = new Bone();
  b.name = name;
  b.position.set(x, y, z);
  if (parent) parent.add(b);
  return b;
}

function emptySocket(): BossSocketPose {
  return { pos: { x: 0, y: 0, z: 0 }, dir: { x: 1, y: 0, z: 0 } };
}

/**
 * Full 40-bone hierarchical THREE.Bone rig for articulated plush bosses.
 * Rest coordinate system (matching Renderer3D / StampTransform):
 *   +X = forward (nose/beak), +Y = vertical UP (ground = 0), +Z = right (-Z = left).
 * Zero scene nodes added; transforms feed directly into Renderer3D's instanced felt batches.
 */
export class BossRig implements BossRigInstance {
  readonly bones: Record<BossBoneName, Bone>;
  readonly worldQuats: Record<BossBoneName, Quaternion>;
  readonly restPositions: Record<BossBoneName, Vector3>;
  readonly clearances: BossClearances;

  private readonly boneList: BossBoneName[];
  private readonly sockets: BossSocketMap;

  // Scratch math objects (zero per-frame heap allocations).
  private readonly v0 = new Vector3();
  private readonly v1 = new Vector3();
  private readonly v2 = new Vector3();
  private readonly v3 = new Vector3();
  private readonly v4 = new Vector3();
  private readonly q0 = new Quaternion();
  private readonly q1 = new Quaternion();
  private readonly q2 = new Quaternion();
  private readonly qInv = new Quaternion();
  private readonly euler = new Euler(0, 0, 0, 'XYZ');
  private readonly matInv = new Matrix4();

  constructor(readonly type: EnemyType, readonly proportions: BossProportions) {
    const p = proportions;
    const torsoHalfX = p.torsoLength * 0.5;
    const torsoHalfY = p.torsoHeight * 0.5;
    const torsoHalfZ = p.torsoWidth * 0.5;
    const shoulderClearZ = Math.max(Math.abs(p.shoulderOffset[2]), torsoHalfZ + 0.05);
    const collarClearY = torsoHalfY + 0.04;

    this.clearances = {
      torsoHalfX,
      torsoHalfY,
      torsoHalfZ,
      shoulderClearZ,
      collarClearY,
      groundY: GROUND_Y,
    };

    const jawOff = p.jawOffset ?? [0.42, -0.14, 0];
    const hatOff = p.hatOffset ?? [0, 0.56, 0];
    const wingRoot = p.wingRootOffset ?? [p.shoulderOffset[0] - 0.14, p.shoulderOffset[1] + 0.06, shoulderClearZ];
    const wingMidLen = p.wingMidLen ?? Math.max(0.55, p.upperArmLen * 1.15);
    const wingTipLen = p.wingTipLen ?? Math.max(0.5, p.forearmLen * 1.1);
    const tailOff = p.tailOffset ?? [-torsoHalfX * 0.85, -0.05, 0];
    const tailSeg = p.tailSegLen ?? 0.28;
    const capeOff = p.capeOffset ?? [-torsoHalfX * 0.72, torsoHalfY * 0.62, 0];
    const backOff = p.backPropOffset ?? [-torsoHalfX - 0.12, 0.08, 0];

    const root = makeBone('root', null, 0, 0, 0);
    const pelvis = makeBone('pelvis', root, 0, p.pelvisY, 0);
    const spine = makeBone('spine', pelvis, 0, p.spineLen, 0);
    const torso = makeBone('torso', spine, 0, p.torsoLen, 0);
    const neck = makeBone('neck', torso, p.neckOffset[0], p.neckOffset[1], p.neckOffset[2]);
    const head = makeBone('head', neck, p.headOffset[0], p.headOffset[1], p.headOffset[2]);
    const jaw = makeBone('jaw', head, jawOff[0], jawOff[1], jawOff[2]);
    const hatSocket = makeBone('hatSocket', head, hatOff[0], hatOff[1], hatOff[2]);

    // Left arm (-Z) & Right arm (+Z), guaranteed outside torso half-width.
    const shZ = shoulderClearZ;
    const shoulderL = makeBone('shoulderL', torso, p.shoulderOffset[0], p.shoulderOffset[1], -shZ);
    const upperArmL = makeBone('upperArmL', shoulderL, 0, 0, 0);
    const forearmL = makeBone('forearmL', upperArmL, 0, -p.upperArmLen, 0);
    const handL = makeBone('handL', forearmL, 0, -p.forearmLen, 0);
    const weaponSocketL = makeBone('weaponSocketL', handL, p.handLen, 0, 0);

    const shoulderR = makeBone('shoulderR', torso, p.shoulderOffset[0], p.shoulderOffset[1], shZ);
    const upperArmR = makeBone('upperArmR', shoulderR, 0, 0, 0);
    const forearmR = makeBone('forearmR', upperArmR, 0, -p.upperArmLen, 0);
    const handR = makeBone('handR', forearmR, 0, -p.forearmLen, 0);
    const weaponSocketR = makeBone('weaponSocketR', handR, p.handLen, 0, 0);

    // Dedicated 3-segment avian wings (extend laterally along +/-Z from wingRoot).
    const wingRootL = makeBone('wingRootL', torso, wingRoot[0], wingRoot[1], -Math.abs(wingRoot[2]));
    const wingMidL = makeBone('wingMidL', wingRootL, 0, 0, -wingMidLen);
    const wingTipL = makeBone('wingTipL', wingMidL, 0, 0, -wingTipLen);

    const wingRootR = makeBone('wingRootR', torso, wingRoot[0], wingRoot[1], Math.abs(wingRoot[2]));
    const wingMidR = makeBone('wingMidR', wingRootR, 0, 0, wingMidLen);
    const wingTipR = makeBone('wingTipR', wingMidR, 0, 0, wingTipLen);

    // Legs (2-bone IK + foot).
    const hipL = makeBone('hipL', pelvis, p.hipOffset[0], p.hipOffset[1], -Math.abs(p.hipOffset[2]));
    const thighL = makeBone('thighL', hipL, 0, 0, 0);
    const shinL = makeBone('shinL', thighL, 0, -p.thighLen, 0);
    const footL = makeBone('footL', shinL, 0, -p.shinLen, 0);

    const hipR = makeBone('hipR', pelvis, p.hipOffset[0], p.hipOffset[1], Math.abs(p.hipOffset[2]));
    const thighR = makeBone('thighR', hipR, 0, 0, 0);
    const shinR = makeBone('shinR', thighR, 0, -p.thighLen, 0);
    const footR = makeBone('footR', shinR, 0, -p.shinLen, 0);

    // Tail chain (4 bones extending backward along -X).
    const tail0 = makeBone('tail0', pelvis, tailOff[0], tailOff[1], tailOff[2]);
    const tail1 = makeBone('tail1', tail0, -tailSeg, 0, 0);
    const tail2 = makeBone('tail2', tail1, -tailSeg, 0, 0);
    const tail3 = makeBone('tail3', tail2, -tailSeg, 0, 0);

    // Cape (center + left/right drape flaps) and backProp (furnace/jetpack/radar/basket).
    const cape = makeBone('cape', torso, capeOff[0], capeOff[1], capeOff[2]);
    const capeL = makeBone('capeL', cape, 0, 0, -torsoHalfZ * 0.72);
    const capeR = makeBone('capeR', cape, 0, 0, torsoHalfZ * 0.72);
    const backProp = makeBone('backProp', torso, backOff[0], backOff[1], backOff[2]);

    this.bones = {
      root, pelvis, spine, torso, neck, head, jaw, hatSocket,
      shoulderL, upperArmL, forearmL, handL, weaponSocketL,
      shoulderR, upperArmR, forearmR, handR, weaponSocketR,
      wingRootL, wingMidL, wingTipL, wingRootR, wingMidR, wingTipR,
      hipL, thighL, shinL, footL, hipR, thighR, shinR, footR,
      tail0, tail1, tail2, tail3, cape, capeL, capeR, backProp,
    };

    this.boneList = Object.keys(this.bones) as BossBoneName[];
    this.worldQuats = {} as Record<BossBoneName, Quaternion>;
    this.restPositions = {} as Record<BossBoneName, Vector3>;
    for (const name of this.boneList) {
      this.worldQuats[name] = new Quaternion();
      this.restPositions[name] = this.bones[name].position.clone();
    }

    this.sockets = {
      root: emptySocket(),
      chest: emptySocket(),
      head: emptySocket(),
      beak: emptySocket(),
      crown: emptySocket(),
      weapon: emptySocket(),
      offhand: emptySocket(),
      handL: emptySocket(),
      handR: emptySocket(),
      wingTipL: emptySocket(),
      wingTipR: emptySocket(),
      backProp: emptySocket(),
      tailTip: emptySocket(),
      footL: emptySocket(),
      footR: emptySocket(),
      scale: 1,
      yaw: 0,
    };
  }

  /** Reset every bone to its rest position and identity rotation before posing. */
  resetToRest(): void {
    for (let i = 0; i < this.boneList.length; i++) {
      const name = this.boneList[i];
      const b = this.bones[name];
      b.position.copy(this.restPositions[name]);
      b.quaternion.identity();
      b.scale.set(1, 1, 1);
    }
  }

  /**
   * Analytic 2-bone leg IK in rig-root space (+X forward, +Y up, +Z right).
   * Knees bend forward (+X) with slight outward splay; foot target is ground-clamped >= GROUND_Y.
   */
  solveLegIK(side: -1 | 1, tx: number, ty: number, tz: number, footPitch = 0, footRoll = 0): void {
    const hip = side < 0 ? this.bones.hipL : this.bones.hipR;
    const thigh = side < 0 ? this.bones.thighL : this.bones.thighR;
    const shin = side < 0 ? this.bones.shinL : this.bones.shinR;
    const foot = side < 0 ? this.bones.footL : this.bones.footR;
    const L1 = this.proportions.thighLen;
    const L2 = this.proportions.shinLen;

    // Update pelvis -> hip world transform in rig-root space (root stays identity during IK).
    this.bones.root.updateMatrixWorld(true);
    const hipWorld = this.v0.set(0, 0, 0).applyMatrix4(hip.matrixWorld);
    const target = this.v1.set(tx, Math.max(GROUND_Y, ty), tz);
    const delta = this.v2.subVectors(target, hipWorld);
    const maxLen = Math.max(0.01, L1 + L2 - 0.002);
    const minLen = Math.abs(L1 - L2) + 0.002;
    const dist = Math.min(maxLen, Math.max(minLen, delta.length()));
    const axis = delta.lengthSq() > 1e-8 ? delta.normalize() : delta.copy(DOWN);

    // Law of cosines for upper/lower link bend.
    const cosA = Math.min(1, Math.max(-1, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)));
    const proj = L1 * cosA;
    const perpLen = Math.sqrt(Math.max(0, L1 * L1 - proj * proj));

    // Knee pole vector: forward (+X) and slightly outward (+side*Z).
    const pole = this.v3.set(0.94, 0, side * 0.34);
    pole.addScaledVector(axis, -pole.dot(axis));
    if (pole.lengthSq() < 1e-6) pole.set(1, 0, 0);
    pole.normalize();

    const kneePos = this.v4.copy(axis).multiplyScalar(proj).addScaledVector(pole, perpLen);
    const upperDir = this.v3.copy(kneePos).normalize();
    const lowerDir = this.v0.copy(axis).multiplyScalar(dist).sub(kneePos).normalize();

    // Parent (hip) world rotation.
    this.qInv.setFromRotationMatrix(hip.matrixWorld).invert();
    const qUpperWorld = this.q0.setFromUnitVectors(DOWN, upperDir);
    const qLowerWorld = this.q1.setFromUnitVectors(DOWN, lowerDir);

    thigh.quaternion.multiplyQuaternions(this.qInv, qUpperWorld);
    shin.quaternion.copy(qUpperWorld).invert().multiply(qLowerWorld);
    // Keep foot level with ground plus optional pitch/roll.
    const qFootWorld = this.q2.setFromEuler(this.euler.set(footRoll, 0, footPitch));
    foot.quaternion.copy(qLowerWorld).invert().multiply(qFootWorld);
  }

  /**
   * Analytic 2-bone arm IK in rig-root space (+X forward, +Y up, +Z right).
   * Useful for aiming guns, holding scepters, swinging hooks, or bracing shields.
   */
  solveArmIK(side: -1 | 1, tx: number, ty: number, tz: number, elbowOutBias = 0.85, handRot?: LocalRot): void {
    const shoulder = side < 0 ? this.bones.shoulderL : this.bones.shoulderR;
    const upper = side < 0 ? this.bones.upperArmL : this.bones.upperArmR;
    const fore = side < 0 ? this.bones.forearmL : this.bones.forearmR;
    const hand = side < 0 ? this.bones.handL : this.bones.handR;
    const L1 = this.proportions.upperArmLen;
    const L2 = this.proportions.forearmLen;

    this.bones.root.updateMatrixWorld(true);
    const shWorld = this.v0.set(0, 0, 0).applyMatrix4(shoulder.matrixWorld);
    const target = this.v1.set(tx, ty, tz);
    const delta = this.v2.subVectors(target, shWorld);
    const maxLen = Math.max(0.01, L1 + L2 - 0.002);
    const minLen = Math.abs(L1 - L2) + 0.002;
    const dist = Math.min(maxLen, Math.max(minLen, delta.length()));
    const axis = delta.lengthSq() > 1e-8 ? delta.normalize() : delta.copy(DOWN);

    const cosA = Math.min(1, Math.max(-1, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)));
    const proj = L1 * cosA;
    const perpLen = Math.sqrt(Math.max(0, L1 * L1 - proj * proj));

    // Elbow pole vector: outward (+side*Z) and slightly back/down so arms never clip torso!
    const pole = this.v3.set(-0.45, -0.3, side * elbowOutBias);
    pole.addScaledVector(axis, -pole.dot(axis));
    if (pole.lengthSq() < 1e-6) pole.set(0, 0, side);
    pole.normalize();

    const elbowPos = this.v4.copy(axis).multiplyScalar(proj).addScaledVector(pole, perpLen);
    const upperDir = this.v3.copy(elbowPos).normalize();
    const lowerDir = this.v0.copy(axis).multiplyScalar(dist).sub(elbowPos).normalize();

    this.qInv.setFromRotationMatrix(shoulder.matrixWorld).invert();
    const qUpperWorld = this.q0.setFromUnitVectors(DOWN, upperDir);
    const qLowerWorld = this.q1.setFromUnitVectors(DOWN, lowerDir);

    upper.quaternion.multiplyQuaternions(this.qInv, qUpperWorld);
    fore.quaternion.copy(qUpperWorld).invert().multiply(qLowerWorld);
    if (handRot) {
      const qHandWorld = this.q2.setFromEuler(this.euler.set(handRot.pitch ?? 0, handRot.yaw ?? 0, handRot.roll ?? 0));
      hand.quaternion.copy(qLowerWorld).invert().multiply(qHandWorld);
    }
  }

  /** Rotate root to facing yaw, recompute all bone world matrices & cached world quaternions. */
  updateWorld(yaw: number): void {
    this.bones.root.rotation.set(0, -yaw, 0);
    this.bones.root.updateMatrixWorld(true);
    for (let i = 0; i < this.boneList.length; i++) {
      const name = this.boneList[i];
      this.worldQuats[name].setFromRotationMatrix(this.bones[name].matrixWorld);
    }
  }

  private fillSocket(
    target: BossSocketPose,
    boneName: BossBoneName,
    lx: number,
    ly: number,
    lz: number,
    originX: number,
    originY: number,
    originZ: number,
    scale: number,
  ): void {
    const b = this.bones[boneName];
    const p = this.v0.set(lx, ly, lz).applyMatrix4(b.matrixWorld);
    target.pos.x = originX + p.x * scale;
    target.pos.y = originY + p.z * scale;
    target.pos.z = Math.max(0, originZ + p.y * scale);
    const d = this.v1.copy(X_AXIS).applyQuaternion(this.worldQuats[boneName]).normalize();
    target.dir.x = d.x;
    target.dir.y = d.z;
    target.dir.z = d.y;
  }

  /** Extract game-world sockets (x=mapX, y=mapY, z=heightUP) for VFX & muzzle alignment. */
  extractSockets(originX: number, originY: number, originZ: number, scale: number, yaw: number): BossSocketMap {
    const s = this.sockets;
    const rightPrimary = this.proportions.weaponHand !== 'left';
    const hasWings = !!this.proportions.hasWings;
    this.fillSocket(s.root, 'root', 0, 0, 0, originX, originY, originZ, scale);
    this.fillSocket(s.chest, 'torso', this.clearances.torsoHalfX, 0, 0, originX, originY, originZ, scale);
    this.fillSocket(s.head, 'head', 0, 0, 0, originX, originY, originZ, scale);
    this.fillSocket(s.beak, 'head', 0.65, -0.06, 0, originX, originY, originZ, scale);
    this.fillSocket(s.crown, 'hatSocket', 0, 0.25, 0, originX, originY, originZ, scale);
    this.fillSocket(s.handL, 'handL', 0, 0, 0, originX, originY, originZ, scale);
    this.fillSocket(s.handR, 'handR', 0, 0, 0, originX, originY, originZ, scale);
    this.fillSocket(s.weapon, rightPrimary ? 'weaponSocketR' : 'weaponSocketL', 0.2, 0, 0, originX, originY, originZ, scale);
    this.fillSocket(s.offhand, rightPrimary ? 'weaponSocketL' : 'weaponSocketR', 0.2, 0, 0, originX, originY, originZ, scale);
    this.fillSocket(s.wingTipL, hasWings ? 'wingTipL' : 'handL', 0, 0, hasWings ? -0.35 : 0, originX, originY, originZ, scale);
    this.fillSocket(s.wingTipR, hasWings ? 'wingTipR' : 'handR', 0, 0, hasWings ? 0.35 : 0, originX, originY, originZ, scale);
    this.fillSocket(s.backProp, 'backProp', -0.25, 0.2, 0, originX, originY, originZ, scale);
    this.fillSocket(s.tailTip, 'tail3', -0.2, 0, 0, originX, originY, originZ, scale);
    this.fillSocket(s.footL, 'footL', 0.1, 0, 0, originX, originY, originZ, scale);
    this.fillSocket(s.footR, 'footR', 0.1, 0, 0, originX, originY, originZ, scale);
    s.scale = scale;
    s.yaw = yaw;
    return s;
  }

  /**
   * Create a bone-local BossPartBuilder bound to this posed rig and Renderer3D sink.
   * Every emitted part inherits its bone's exact matrixWorld + Quaternion with zero drift.
   */
  createBuilder(
    sink: BossStampSink,
    state: BossActionState,
    originX: number,
    originY: number,
    originZ: number,
    scale: number,
    baseAlpha: number,
  ): BossPartBuilder {
    const bones = this.bones;
    const worldQuats = this.worldQuats;
    const v0 = this.v0;
    const v1 = this.v1;
    const q0 = this.q0;
    const q1 = this.q1;
    const euler = this.euler;
    const dying = state.deathProgress > 0.01;
    const clearances = this.clearances;
    const proportions = this.proportions;

    const toWorld = (bone: BossBoneName, lx: number, ly: number, lz: number) => {
      v0.set(lx, ly, lz).applyMatrix4(bones[bone].matrixWorld).multiplyScalar(scale);
      const wx = originX + v0.x;
      const wy = originY + v0.z;
      const wz = dying ? Math.max(0.05, originZ + v0.y) : Math.max(0.2, originZ + v0.y);
      return { wx, wy, wz };
    };

    const part: BossPartBuilder['part'] = (bone, shape, lx, ly, lz, w, h, d, color, rot, opts) => {
      const { wx, wy, wz } = toWorld(bone, lx, ly, lz);
      const col = opts?.noTint ? color : sink.tint(color);
      const alpha = (opts?.alpha ?? 1) * baseAlpha;
      const yaw = rot?.yaw ?? 0;
      const pitch = rot?.pitch ?? 0;
      const roll = rot?.roll ?? 0;
      if (opts?.glow) {
        sink.stampGlow(shape, wx, wy, wz, w * scale, h * scale, d * scale, col, -yaw, alpha, pitch, roll, worldQuats[bone]);
      } else {
        sink.stamp(shape, wx, wy, wz, w * scale, h * scale, d * scale, col, -yaw, alpha, pitch, roll, worldQuats[bone], opts?.renderOrder ?? 0);
      }
    };

    const glow: BossPartBuilder['glow'] = (bone, shape, lx, ly, lz, w, h, d, color, alpha = 0.85, rot) => {
      const { wx, wy, wz } = toWorld(bone, lx, ly, lz);
      const yaw = rot?.yaw ?? 0;
      const pitch = rot?.pitch ?? 0;
      const roll = rot?.roll ?? 0;
      sink.stampGlow(shape, wx, wy, wz, w * scale, h * scale, d * scale, color, -yaw, alpha * baseAlpha, pitch, roll, worldQuats[bone]);
    };

    const capsule: BossPartBuilder['capsule'] = (
      bone, x0, y0, z0, x1, y1, z1, radius, color, shape = 'smooth', opts,
    ) => {
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5;
      const mz = (z0 + z1) * 0.5;
      const dx = x1 - x0;
      const dy = y1 - y0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dy, dz);
      const diam = radius * 2;
      if (len < 1e-5) {
        part(bone, shape, mx, my, mz, diam, diam, diam, color, undefined, opts);
        return;
      }
      v1.set(dx / len, dy / len, dz / len);
      q0.setFromUnitVectors(X_AXIS, v1);
      q1.multiplyQuaternions(worldQuats[bone], q0);
      const { wx, wy, wz } = toWorld(bone, mx, my, mz);
      const col = opts?.noTint ? color : sink.tint(color);
      const alpha = (opts?.alpha ?? 1) * baseAlpha;
      const fullLen = len + diam * 0.72;
      if (opts?.glow) {
        sink.stampGlow(shape, wx, wy, wz, fullLen * scale, diam * scale, diam * scale, col, 0, alpha, 0, 0, q1);
      } else {
        sink.stamp(shape, wx, wy, wz, fullLen * scale, diam * scale, diam * scale, col, 0, alpha, 0, 0, q1, opts?.renderOrder ?? 0);
      }
    };

    const stitch: BossPartBuilder['stitch'] = (bone, x0, y0, z0, x1, y1, z1, thickness, color) => {
      capsule(bone, x0, y0, z0, x1, y1, z1, thickness * 0.5, color, 'smooth');
    };

    const featherFan: BossPartBuilder['featherFan'] = (
      bone, origin, count, length, width, thickness, spreadYaw, spreadRoll, colorPrimary, colorAlt, baseRot,
    ) => {
      const n = Math.max(1, count);
      const by = baseRot?.yaw ?? 0;
      const bp = baseRot?.pitch ?? 0;
      const br = baseRot?.roll ?? 0;
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1; // -1..+1
        const fy = by + u * spreadYaw;
        const fr = br + u * spreadRoll;
        const featherLen = length * (1 - 0.14 * Math.abs(u));
        const col = i % 2 === 0 ? colorPrimary : colorAlt;
        // Offset each feather outward along its local forward axis so roots converge cleanly.
        const cY = Math.cos(fy);
        const sY = Math.sin(fy);
        const half = featherLen * 0.44;
        part(
          bone,
          'smooth',
          origin[0] + cY * half,
          origin[1] + Math.sin(fr) * half,
          origin[2] - sY * half,
          featherLen,
          thickness,
          width,
          col,
          { yaw: fy, pitch: bp, roll: fr },
        );
      }
    };

    const eye: BossPartBuilder['eye'] = (
      bone, lx, ly, lz, radius, pupilColor, glintColor = '#fff7e1', rage = false, rageColor = '#ff3b3f',
    ) => {
      const diam = radius * 2;
      if (rage) {
        part(bone, 'round', lx, ly, lz, diam * 0.9, diam * 1.12, diam * 1.12, rageColor, undefined, { noTint: true });
        glow(bone, 'round', lx + radius * 0.45, ly, lz, diam * 0.95, diam * 1.25, diam * 1.25, rageColor, 0.9);
      } else {
        part(bone, 'round', lx, ly, lz, diam * 0.86, diam, diam, pupilColor, undefined, { noTint: true });
        part(
          bone,
          'round',
          lx + radius * 0.56,
          ly + radius * 0.34,
          lz - Math.sign(lz || 1) * radius * 0.18,
          diam * 0.28,
          diam * 0.28,
          diam * 0.28,
          glintColor,
          undefined,
          { noTint: true },
        );
      }
    };

    const facingYaw = this.sockets.yaw;
    const weapon: BossPartBuilder['weapon'] = (
      weaponId,
      bone = proportions.weaponHand === 'left' ? 'weaponSocketL' : 'weaponSocketR',
      offset = [0.05, 0, 0],
      rot,
      scaleMul = 0.5,
      muzzleGlow = 0,
    ) => {
      const { wx, wy, wz } = toWorld(bone, offset[0], offset[1], offset[2]);
      const q = q0.copy(worldQuats[bone]);
      if (rot && (rot.yaw || rot.pitch || rot.roll)) {
        q1.setFromEuler(euler.set(rot.pitch ?? 0, rot.yaw ?? 0, rot.roll ?? 0));
        q.multiply(q1);
      }
      // Extract forward direction in Three.js world space to derive gun yaw & pitch elevation.
      v1.copy(X_AXIS).applyQuaternion(q).normalize();
      let gunYaw = Math.atan2(v1.z, v1.x);
      let gunElev = Math.asin(Math.max(-0.95, Math.min(0.95, v1.y)));
      if (state.deathProgress < 0.05) {
        // Keep firearms aiming forward-ready while still tracking subtle hand sway/recoil.
        const horiz = Math.hypot(v1.x, v1.z);
        if (horiz < 0.25) {
          gunYaw = facingYaw;
        } else {
          const diff = Math.atan2(Math.sin(gunYaw - facingYaw), Math.cos(gunYaw - facingYaw));
          gunYaw = facingYaw + Math.max(-0.42, Math.min(0.42, diff * 0.55));
        }
        gunElev = Math.max(-0.22, Math.min(0.38, gunElev * 0.45));
      }
      sink.stampGun(weaponId, wx, wy, wz, gunYaw, scale * scaleMul, gunElev, muzzleGlow);
    };

    return { clearances, proportions, part, glow, capsule, stitch, featherFan, eye, weapon };
  }

  /** Helper: transform a world vector into rig-root local space (for custom IK in poseHooks). */
  worldToRig(wx: number, wy: number, wz: number, out: Vector3): Vector3 {
    this.matInv.copy(this.bones.root.matrixWorld).invert();
    return out.set(wx, wz, wy).applyMatrix4(this.matInv);
  }
}

export { UP };
