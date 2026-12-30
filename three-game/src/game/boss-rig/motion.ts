import type { Enemy } from '../game';
import type {
  BossActionPhase,
  BossActionState,
  BossRigInstance,
  BossSkillArchetype,
  BossSpeciesPreset,
} from './types';

const TAU = Math.PI * 2;
const sat = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const u = sat(x);
  return u * u * (3 - 2 * u);
};
const rebound = (age: number, dur: number, cycles: number) => {
  const u = sat(age / dur);
  return u >= 1 ? 0 : Math.sin(u * TAU * cycles) * (1 - u) * (1 - u);
};

interface SpeciesProfile {
  breathRate: number;
  breathAmp: number;
  strideLen: number;
  strideLift: number;
  swayAmp: number;
  leanAmp: number;
  bankAmp: number;
  wingSpread: number;
  wingFlapRate: number;
  armSwing: number;
  headLook: number;
  tailWave: number;
}

const SPECIES_PROFILES: Record<BossSpeciesPreset, SpeciesProfile> = {
  raptor: {
    breathRate: 3.1, breathAmp: 0.055, strideLen: 0.36, strideLift: 0.24,
    swayAmp: 0.14, leanAmp: 0.28, bankAmp: 0.22, wingSpread: 1.05, wingFlapRate: 7.4,
    armSwing: 0.42, headLook: 0.34, tailWave: 0.22,
  },
  waterfowl: {
    breathRate: 3.8, breathAmp: 0.048, strideLen: 0.38, strideLift: 0.26,
    swayAmp: 0.22, leanAmp: 0.22, bankAmp: 0.18, wingSpread: 0.78, wingFlapRate: 6.2,
    armSwing: 0.56, headLook: 0.24, tailWave: 0.18,
  },
  heavyBiped: {
    breathRate: 2.1, breathAmp: 0.042, strideLen: 0.28, strideLift: 0.18,
    swayAmp: 0.16, leanAmp: 0.16, bankAmp: 0.12, wingSpread: 0.42, wingFlapRate: 3.2,
    armSwing: 0.36, headLook: 0.16, tailWave: 0.1,
  },
  armored: {
    breathRate: 1.9, breathAmp: 0.036, strideLen: 0.26, strideLift: 0.16,
    swayAmp: 0.12, leanAmp: 0.14, bankAmp: 0.1, wingSpread: 0.35, wingFlapRate: 2.8,
    armSwing: 0.3, headLook: 0.14, tailWave: 0.08,
  },
  bear: {
    breathRate: 2.9, breathAmp: 0.062, strideLen: 0.36, strideLift: 0.22,
    swayAmp: 0.24, leanAmp: 0.24, bankAmp: 0.19, wingSpread: 0.3, wingFlapRate: 4.0,
    armSwing: 0.68, headLook: 0.26, tailWave: 0.16,
  },
  monarch: {
    breathRate: 2.4, breathAmp: 0.05, strideLen: 0.3, strideLift: 0.2,
    swayAmp: 0.15, leanAmp: 0.15, bankAmp: 0.14, wingSpread: 0.72, wingFlapRate: 4.5,
    armSwing: 0.44, headLook: 0.28, tailWave: 0.14,
  },
  aerial: {
    breathRate: 4.2, breathAmp: 0.055, strideLen: 0.38, strideLift: 0.28,
    swayAmp: 0.16, leanAmp: 0.3, bankAmp: 0.28, wingSpread: 0.92, wingFlapRate: 8.2,
    armSwing: 0.52, headLook: 0.28, tailWave: 0.2,
  },
  maritime: {
    breathRate: 2.7, breathAmp: 0.05, strideLen: 0.32, strideLift: 0.22,
    swayAmp: 0.2, leanAmp: 0.22, bankAmp: 0.16, wingSpread: 0.64, wingFlapRate: 4.8,
    armSwing: 0.48, headLook: 0.24, tailWave: 0.15,
  },
  scarecrow: {
    breathRate: 2.6, breathAmp: 0.055, strideLen: 0.34, strideLift: 0.24,
    swayAmp: 0.26, leanAmp: 0.24, bankAmp: 0.2, wingSpread: 0.68, wingFlapRate: 5.0,
    armSwing: 0.62, headLook: 0.32, tailWave: 0.24,
  },
};

export function classifySkill(skill: string): BossSkillArchetype {
  if (!skill) return 'none';
  if (/charge|surf|teddyPounce|scarab/i.test(skill)) return 'charge';
  if (/quake|slam|fissure|reap|dropAnchor|highTide|teddyParade|stomp/i.test(skill)) return 'slam';
  if (/sunScorch|royalBind|summon|spore|iceBox|pulse|heatWave|mark|honk/i.test(skill)) return 'channel';
  if (/barrage|scan|strafe|gunRun|anchorRing|slagRain|volley/i.test(skill)) return 'barrage';
  return 'channel';
}

interface MotionMemory {
  lastTime: number;
  lastAim: number;
  turnRate: number;
  moveSmooth: number;
  stopAt: number;
  windActive: boolean;
  lastSkill: string;
  lastWind: number;
  castAt: number;
  castCount: number;
  hitAt: number;
  lastFlash: number;
  lastPhase: number;
  enrageAt: number;
}

export interface MotionSampleInput {
  time: number;
  dt: number;
  yaw: number;
  walk: number;
  windupDuration: number;
  quiet: boolean;
  deathProgress?: number;
  deathDx?: number;
  deathDy?: number;
  custom?: Partial<BossActionState['custom']>;
}

/**
 * Presentation-only temporal state tracker & procedural bone solver for all articulated bosses.
 * Never mutates gameplay state, hitboxes, or combat cooldowns.
 */
export class BossMotionEngine {
  private readonly tracks = new WeakMap<Enemy, MotionMemory>();

  sample(e: Enemy, input: MotionSampleInput): BossActionState {
    const { time, dt, yaw, walk, windupDuration, quiet } = input;
    const step = Math.max(0, Math.min(0.08, dt));
    const speedRaw = Math.hypot(e.vx, e.vy);
    const moveTarget = sat(speedRaw / 130);
    const prev = this.tracks.get(e);
    const reset = !prev || time < prev.lastTime || time - prev.lastTime > 0.75;
    const memo: MotionMemory = reset
      ? {
          lastTime: time,
          lastAim: yaw,
          turnRate: 0,
          moveSmooth: moveTarget,
          stopAt: -10,
          windActive: false,
          lastSkill: e.castSkill ?? e.special ?? '',
          lastWind: 0,
          castAt: -10,
          castCount: e.castCount,
          hitAt: -10,
          lastFlash: e.flash,
          lastPhase: e.phase,
          enrageAt: -10,
        }
      : prev;

    const aimDiff = Math.atan2(Math.sin(yaw - memo.lastAim), Math.cos(yaw - memo.lastAim));
    const rawTurn = step > 1e-4 ? Math.max(-1, Math.min(1, aimDiff / (step * 7.5))) : 0;
    const blend = 1 - Math.exp(-step * 12);
    memo.turnRate += (rawTurn - memo.turnRate) * blend;
    if (memo.moveSmooth > 0.34 && moveTarget < 0.14) memo.stopAt = time;
    memo.moveSmooth += (moveTarget - memo.moveSmooth) * (1 - Math.exp(-step * 16));

    // Detect phase-2 transition & hit flinch spikes.
    if (e.phase > memo.lastPhase) memo.enrageAt = time;
    if (e.flash > memo.lastFlash + 0.002) memo.hitAt = time;

    // Detect 4-beat skill transitions: windup -> cast snap -> active hold -> recovery.
    const teddy = e.teddyPounce;
    const parade = e.teddyParade;
    const winding =
      (!!e.special?.endsWith('Wind') && e.specialT > 0) ||
      teddy?.stage === 'wind';
    const activeSpecial =
      e.special === 'charge' ||
      e.special === 'heatWave' ||
      teddy?.stage === 'air' ||
      !!parade;

    const currentSkill = teddy
      ? 'teddyPounce'
      : parade
        ? 'teddyParade'
        : (e.castSkill ?? e.special ?? memo.lastSkill);

    let windup = 0;
    if (teddy?.stage === 'wind') {
      windup = smooth(teddy.t / Math.max(0.01, teddy.duration));
    } else if (winding) {
      const denom = e.type === 'goose' && (e.echo ?? 0) > 0 ? 0.45 : Math.max(0.01, windupDuration);
      windup = smooth(1 - e.specialT / denom);
    }

    const castTriggered =
      !reset &&
      ((memo.windActive && !winding && memo.lastWind > 0.38 && e.stunT <= 0 && e.special !== 'stun') ||
        e.castCount > memo.castCount);
    if (castTriggered) memo.castAt = time;

    if (winding) {
      memo.lastWind = windup;
      memo.lastSkill = currentSkill;
    }

    memo.windActive = winding;
    memo.castCount = e.castCount;
    memo.lastTime = time;
    memo.lastAim = yaw;
    memo.lastFlash = e.flash;
    memo.lastPhase = e.phase;
    this.tracks.set(e, memo);

    const deathProgress = sat(input.deathProgress ?? 0);
    const stunned = e.stunT > 0 || e.special === 'stun';
    const castAge = time - memo.castAt;
    const castSnap = !winding && !stunned && castAge >= 0 && castAge < 0.22
      ? Math.sin((castAge / 0.22) * Math.PI)
      : 0;
    const recover = !winding && !activeSpecial && !stunned && castAge >= 0.14 && castAge < 0.56
      ? 1 - smooth((castAge - 0.14) / 0.42)
      : teddy?.stage === 'recover'
        ? 1 - smooth(teddy.t / Math.max(0.01, teddy.duration))
        : 0;
    const activeHold = teddy?.stage === 'air'
      ? sat(teddy.t / Math.max(0.01, teddy.duration))
      : activeSpecial
        ? 1
        : 0;
    const enrageAge = time - memo.enrageAt;
    const enrageBurst = enrageAge >= 0 && enrageAge < 0.72
      ? Math.sin((enrageAge / 0.72) * Math.PI) * (1 - enrageAge / 0.72)
      : 0;
    const hitAge = time - memo.hitAt;
    const hitFlinch = Math.max(sat(e.flash / 0.09), hitAge >= 0 && hitAge < 0.28 ? rebound(hitAge, 0.28, 1.15) : 0);
    const brakeAge = time - memo.stopAt;
    const brake = brakeAge >= 0 && brakeAge < 0.34 ? rebound(brakeAge, 0.34, 1.1) : 0;

    let phase: BossActionPhase = 'idle';
    let progress = 0;
    if (deathProgress > 0) {
      phase = 'death';
      progress = deathProgress;
    } else if (enrageBurst > 0.35) {
      phase = 'phase2';
      progress = sat(enrageAge / 0.72);
    } else if (stunned) {
      phase = 'stun';
      progress = sat(Math.max(e.stunT, e.special === 'stun' ? e.specialT : 0) / 1.2);
    } else if (winding) {
      phase = 'windup';
      progress = windup;
    } else if (castSnap > 0.2) {
      phase = 'cast';
      progress = sat(castAge / 0.22);
    } else if (activeSpecial) {
      phase = 'active';
      progress = activeHold;
    } else if (recover > 0.05) {
      phase = 'recover';
      progress = 1 - recover;
    } else if (memo.moveSmooth > 0.1) {
      phase = 'move';
      progress = memo.moveSmooth;
    }

    const moveHeading = speedRaw > 1 ? Math.atan2(e.vy, e.vx) - yaw : 0;
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const ddx = input.deathDx ?? -c;
    const ddy = input.deathDy ?? -s;
    const dLen = Math.hypot(ddx, ddy) || 1;
    // Express death knockback direction in rig-local (X=fwd, Z=right).
    const deathDirX = (ddx * c + ddy * s) / dLen;
    const deathDirZ = (-ddx * s + ddy * c) / dLen;

    const cIn = input.custom;
    return {
      phase,
      skill: currentSkill,
      archetype: classifySkill(currentSkill),
      progress,
      windup,
      castSnap,
      activeHold,
      recover,
      echo: e.echo ?? 0,
      moveSpeed: memo.moveSmooth,
      moveHeading,
      walkPhase: walk,
      turnRate: quiet ? memo.turnRate * 0.35 : memo.turnRate,
      brake: quiet ? brake * 0.35 : brake,
      hitFlinch: quiet ? hitFlinch * 0.4 : hitFlinch,
      hitDir: 0,
      kick: sat(e.kick / 7),
      phase2: e.phase > 0,
      enrageBurst: quiet ? enrageBurst * 0.4 : enrageBurst,
      deathProgress,
      deathDirX,
      deathDirZ,
      time,
      dt: step,
      quiet,
      custom: {
        eclipseSquint: cIn?.eclipseSquint ?? 0,
        foundryValve: cIn?.foundryValve ?? 0,
        ironShieldScale: cIn?.ironShieldScale ?? 1,
        nurseryCradle: cIn?.nurseryCradle ?? 0,
        parrotStartle: cIn?.parrotStartle ?? 0,
        frostBrace: cIn?.frostBrace ?? 0,
      },
    };
  }

  /**
   * Apply expressive procedural skeleton animation across all 40 bones.
   * Coordinates: +X forward, +Y up, +Z right.
   * Rotation signs in Three.js right-handed space:
   *   rotation.z > 0 pitches nose UP / leans BACK; rotation.z < 0 leans FORWARD.
   *   rotation.y > 0 turns LEFT (-Z); rotation.y < 0 turns RIGHT (+Z).
   *   rotation.x > 0 rolls RIGHT shoulder DOWN; rotation.x < 0 rolls LEFT shoulder DOWN.
   */
  applyPose(rig: BossRigInstance, state: BossActionState, species: BossSpeciesPreset): void {
    const prof = SPECIES_PROFILES[species];
    const b = rig.bones;
    const p = rig.proportions;
    const t = state.time;
    const p2Mul = state.phase2 ? 1.18 : 1;
    const qMul = state.quiet ? 0.38 : 1;

    // 1. DEATH COLLAPSE — articulated buckle -> crumple -> flop (not a rigid tipping statue!)
    if (state.deathProgress > 0.001) {
      const d = smooth(state.deathProgress);
      const kneeBuckle = smooth(state.deathProgress / 0.42);
      const drop = smooth((state.deathProgress - 0.12) / 0.65);
      const flop = smooth((state.deathProgress - 0.32) / 0.68);
      const fallSign = state.deathDirX >= 0 ? -1 : 1; // fall along knockback direction
      const rollDir = Math.max(-1, Math.min(1, state.deathDirZ));

      b.pelvis.position.y = Math.max(0.24, p.pelvisY * (1 - 0.72 * drop));
      b.pelvis.position.x = -fallSign * 0.45 * drop;
      b.pelvis.rotation.set(rollDir * 0.55 * drop, rollDir * 0.3 * d, fallSign * 1.18 * drop);
      b.spine.rotation.set(rollDir * 0.25 * flop, 0, fallSign * 0.38 * flop);
      b.torso.rotation.set(0, -rollDir * 0.2 * flop, fallSign * 0.32 * flop);
      b.neck.rotation.set(0.22 * flop, 0, -0.35 * flop);
      b.head.rotation.set(0.28 * flop * (rollDir || 1), 0.18 * flop, -0.42 * flop);
      b.jaw.rotation.z = -0.32 * flop;

      for (const s of [-1, 1] as const) {
        const sh = s < 0 ? b.shoulderL : b.shoulderR;
        const ua = s < 0 ? b.upperArmL : b.upperArmR;
        const fa = s < 0 ? b.forearmL : b.forearmR;
        const wr = s < 0 ? b.wingRootL : b.wingRootR;
        const wm = s < 0 ? b.wingMidL : b.wingMidR;
        sh.rotation.set(s * 0.65 * flop, s * 0.35 * d, 0.45 * flop);
        ua.rotation.set(s * 0.4 * flop, 0, -0.4 * flop);
        fa.rotation.set(0, 0, 0.5 * flop);
        wr.rotation.set(s * 0.45 * flop, -s * 0.4 * flop, -0.3 * flop);
        wm.rotation.set(s * 0.3 * flop, -s * 0.25 * flop, 0);

        const hipZ = s * Math.abs(p.hipOffset[2]);
        rig.solveLegIK(
          s,
          -fallSign * 0.25 * kneeBuckle + s * 0.08,
          0.06,
          hipZ * (1 + 0.38 * drop),
          0.35 * flop,
          s * 0.25 * drop,
        );
      }
      b.tail0.rotation.z = -0.35 * flop;
      b.cape.rotation.z = 0.4 * flop;
      return;
    }

    // 2. BASE IDLE BREATHING & WEIGHT-SHIFTED LOCOMOTION
    const move = state.moveSpeed;
    const idleW = (1 - move) * (1 - state.windup);
    const breath = Math.sin(t * prof.breathRate * p2Mul) * prof.breathAmp * qMul;
    const lookWave = Math.sin(t * prof.breathRate * 0.42) * prof.headLook * idleW * qMul;
    const stride = Math.sin(state.walkPhase) * move;
    const strideCos = Math.cos(state.walkPhase) * move;
    const doubleStep = Math.abs(stride);

    let pelvisY = p.pelvisY + breath * 0.55 + doubleStep * 0.085 - state.hitFlinch * 0.09;
    let pelvisX = 0;
    let pelvisZ = stride * prof.swayAmp * 0.45;
    let pelvisPitch = -prof.leanAmp * 0.35 * move - state.brake * 0.14;
    let pelvisRoll = stride * prof.swayAmp * 0.6 + state.turnRate * prof.bankAmp;
    let pelvisYaw = -stride * 0.14;

    let spinePitch = -prof.leanAmp * 0.45 * move + breath * 1.15;
    let spineYaw = stride * 0.18 - state.turnRate * 0.18;
    let torsoPitch = breath * 1.4 - prof.leanAmp * 0.3 * move + state.kick * 0.14 + state.hitFlinch * 0.22;
    let torsoYaw = stride * 0.14 + state.turnRate * 0.22;
    let torsoRoll = -stride * prof.swayAmp * 0.45 + state.turnRate * prof.bankAmp * 0.65;

    let neckPitch = -spinePitch * 0.45 + breath * 0.7 - state.hitFlinch * 0.28;
    let neckYaw = -state.turnRate * 0.36;
    let headPitch = breath * 0.55 - state.hitFlinch * 0.22 - state.kick * 0.12;
    let headYaw = lookWave - state.turnRate * 0.45;
    let headRoll = Math.sin(t * prof.breathRate * 0.31) * 0.07 * idleW * qMul + state.hitFlinch * 0.2;
    let jawOpen = Math.max(0, breath * 1.6) * (state.phase2 ? 1.5 : 0.6);

    let armLiftL = 0;
    let armLiftR = 0;
    let armFwdL = stride * prof.armSwing;
    let armFwdR = -stride * prof.armSwing;
    let armOutL = 0.16;
    let armOutR = 0.16;
    let elbowBendL = 0.34 + 0.18 * move;
    let elbowBendR = 0.34 + 0.18 * move;

    // Wing spread/flap defaults (for winged bosses like pharaohFalcon, flameAce, broodQueen, etc.).
    const flapCycle = Math.sin(t * prof.wingFlapRate) * (0.12 + 0.28 * move) * qMul;
    let wingSweep = 0.18 + 0.14 * move;
    let wingLift = 0.12 + flapCycle;
    let wingMidFold = 0.28 - 0.12 * move;
    let wingTipCurl = 0.22 + flapCycle * 0.45;

    // 3. FOUR-BEAT SKILL CHOREOGRAPHY (Wind-up -> Cast Snap -> Active Hold -> Recovery)
    const w = state.windup * p2Mul;
    const snap = state.castSnap * p2Mul;
    const hold = state.activeHold;
    const rec = state.recover;

    if (w > 0 || snap > 0 || hold > 0 || rec > 0) {
      if (state.archetype === 'charge') {
        // Deep crouched coil -> explosive lunge forward -> braking follow-through.
        pelvisY += -0.22 * w + 0.14 * hold - 0.08 * rec;
        pelvisX += -0.18 * w + 0.28 * snap + 0.24 * hold;
        spinePitch += -0.26 * w - 0.38 * snap - 0.34 * hold + 0.16 * rec;
        torsoPitch += -0.22 * w - 0.25 * hold + 0.18 * rec;
        headPitch += 0.36 * w + 0.28 * hold;
        armFwdL += -0.65 * w + 0.95 * snap + 0.85 * hold;
        armFwdR += -0.65 * w + 0.95 * snap + 0.85 * hold;
        armOutL += 0.22 * w + 0.42 * hold;
        armOutR += 0.22 * w + 0.42 * hold;
        wingSweep += -0.45 * w + 0.55 * hold;
        wingLift += 0.45 * w + 0.25 * snap;
        wingMidFold += 0.35 * w - 0.32 * hold;
        jawOpen = Math.max(jawOpen, 0.35 * w + 0.65 * snap + 0.45 * hold);
      } else if (state.archetype === 'slam') {
        // Dramatic rear-up & arm/wing raise -> violent downward slam -> ground bounce.
        pelvisY += 0.26 * w - 0.26 * snap - 0.12 * rec;
        spinePitch += 0.38 * w - 0.56 * snap - 0.2 * rec;
        torsoPitch += 0.28 * w - 0.42 * snap;
        torsoYaw += 0.35 * w - 0.45 * snap;
        headPitch += 0.22 * w - 0.32 * snap;
        armLiftL += 1.25 * w - 0.55 * snap;
        armLiftR += 1.25 * w - 0.55 * snap;
        armFwdL += -0.25 * w + 0.88 * snap;
        armFwdR += -0.25 * w + 0.88 * snap;
        armOutL += 0.48 * w + 0.22 * snap;
        armOutR += 0.48 * w + 0.22 * snap;
        wingLift += 0.85 * w - 0.55 * snap;
        wingSweep += 0.45 * w + 0.35 * snap;
        wingMidFold -= 0.45 * w;
        jawOpen = Math.max(jawOpen, 0.5 * w + 0.72 * snap);
      } else if (state.archetype === 'channel') {
        // Regal levitate / chest puff / full wide wing-spread -> radiant burst snap.
        pelvisY += 0.24 * w + 0.12 * snap + 0.08 * hold;
        spinePitch += 0.28 * w - 0.18 * snap;
        torsoPitch += 0.24 * w - 0.22 * snap;
        headPitch += 0.34 * w - 0.15 * snap;
        armLiftL += 0.92 * w + 0.35 * snap;
        armLiftR += 1.08 * w + 0.45 * snap;
        armOutL += 0.75 * w + 0.45 * snap;
        armOutR += 0.75 * w + 0.45 * snap;
        elbowBendL -= 0.25 * w;
        elbowBendR -= 0.25 * w;
        wingSweep += 0.75 * w + 0.4 * snap;
        wingLift += 0.68 * w + 0.25 * snap;
        wingMidFold = Math.max(-0.15, wingMidFold - 0.55 * w - 0.35 * snap);
        wingTipCurl -= 0.32 * w;
        jawOpen = Math.max(jawOpen, 0.48 * w + 0.65 * snap);
      } else if (state.archetype === 'barrage') {
        // Low braced firing stance -> locked aim -> heavy recoil pulse.
        pelvisY -= 0.14 * w + 0.06 * snap;
        spinePitch += -0.18 * w + 0.22 * snap;
        torsoYaw += -0.28 * w + 0.18 * snap;
        armFwdR += 0.85 * w + 0.65 * hold - 0.25 * snap;
        armLiftR += 0.45 * w + 0.35 * hold;
        armFwdL += 0.55 * w + 0.35 * hold;
        wingSweep += 0.35 * w;
        wingLift += 0.25 * w - 0.18 * snap;
        jawOpen = Math.max(jawOpen, 0.25 * w + 0.38 * snap);
      }
    }

    // 4. PHASE-2 ENRAGE ROAR BURST
    if (state.enrageBurst > 0.01) {
      const e = state.enrageBurst;
      pelvisY += 0.18 * e;
      spinePitch += 0.32 * e;
      torsoPitch += 0.26 * e;
      headPitch += 0.42 * e;
      armLiftL += 1.1 * e;
      armLiftR += 1.1 * e;
      armOutL += 0.72 * e;
      armOutR += 0.72 * e;
      wingSweep += 0.85 * e;
      wingLift += 0.75 * e;
      wingMidFold -= 0.45 * e;
      jawOpen = Math.max(jawOpen, 0.85 * e);
    }

    // 5. STUN / COUNTER-VULNERABLE SLUMP
    if (state.phase === 'stun') {
      const dizzy = Math.sin(t * 9.5) * 0.24 * qMul;
      pelvisY -= 0.18;
      spinePitch -= 0.36;
      torsoPitch -= 0.22;
      headPitch -= 0.38;
      headRoll += dizzy;
      headYaw += Math.cos(t * 6.5) * 0.28 * qMul;
      armLiftL -= 0.25;
      armLiftR -= 0.25;
      wingLift -= 0.42;
      wingMidFold += 0.38;
      jawOpen = 0.28;
    }

    // 6. APPLY TO SPINE CHAIN
    b.pelvis.position.set(pelvisX, Math.max(0.32, pelvisY), pelvisZ);
    b.pelvis.rotation.set(pelvisRoll, pelvisYaw, pelvisPitch);
    b.spine.rotation.set(-pelvisRoll * 0.35, spineYaw, spinePitch);
    b.torso.rotation.set(torsoRoll, torsoYaw, torsoPitch);
    b.neck.rotation.set(-torsoRoll * 0.4, neckYaw, neckPitch);
    b.head.rotation.set(headRoll, headYaw, headPitch);
    if (p.hasJaw !== false) {
      b.jaw.rotation.set(0, 0, -Math.min(0.75, jawOpen));
    }

    // 7. APPLY TO ARMS (default FK; boss poseHooks may override with solveArmIK)
    const kickBack = state.kick * 0.42;
    b.shoulderL.rotation.set(-armOutL, 0, armLiftL * 0.35);
    b.upperArmL.rotation.set(-armOutL * 0.5, 0, armFwdL + armLiftL * 0.65);
    b.forearmL.rotation.set(0, 0, Math.max(0.05, elbowBendL));
    b.handL.rotation.set(0, 0, 0.12 * Math.cos(state.walkPhase) * move);

    b.shoulderR.rotation.set(armOutR, 0, armLiftR * 0.35 - kickBack * 0.3);
    b.upperArmR.rotation.set(armOutR * 0.5, 0, armFwdR + armLiftR * 0.65 + kickBack * 0.6);
    b.forearmR.rotation.set(0, 0, Math.max(0.05, elbowBendR + kickBack * 0.35));
    b.handR.rotation.set(0, 0, -0.12 * Math.cos(state.walkPhase) * move - kickBack * 0.25);

    // 8. APPLY TO 3-SEGMENT AVIAN WINGS (symmetric mirrored around Z)
    if (p.hasWings) {
      const ws = wingSweep * prof.wingSpread;
      const wl = wingLift * prof.wingSpread;
      // Left wing extends along -Z: +rotation.x lifts tip UP, +rotation.y sweeps tip BACK (-X).
      b.wingRootL.rotation.set(wl, ws, 0.14 * move);
      b.wingMidL.rotation.set(-wl * 0.25, -wingMidFold, 0);
      b.wingTipL.rotation.set(wingTipCurl, -wingMidFold * 0.5, 0);
      // Right wing extends along +Z: -rotation.x lifts tip UP, -rotation.y sweeps tip BACK (-X).
      b.wingRootR.rotation.set(-wl, -ws, 0.14 * move);
      b.wingMidR.rotation.set(wl * 0.25, wingMidFold, 0);
      b.wingTipR.rotation.set(-wingTipCurl, wingMidFold * 0.5, 0);
    }

    // 9. SECONDARY MOTION: TAIL CHAIN & CAPE FLUTTER
    const tailBones = [b.tail0, b.tail1, b.tail2, b.tail3] as const;
    for (let i = 0; i < tailBones.length; i++) {
      const wave = Math.sin(t * (prof.breathRate * 1.2) - i * 0.62) * prof.tailWave * qMul;
      tailBones[i].rotation.set(
        0,
        wave + state.turnRate * (i === 0 ? 0.25 : 0.12),
        (i === 0 ? -0.12 : -0.06) + 0.15 * move + 0.2 * w - 0.12 * snap,
      );
    }
    const capeSway = Math.sin(t * 3.6 + state.walkPhase * 0.5) * (0.08 + 0.14 * move) * qMul;
    b.cape.rotation.set(0, state.turnRate * 0.28, 0.14 + 0.26 * move + 0.28 * w + capeSway);
    b.capeL.rotation.set(-0.18 - 0.24 * w - Math.abs(capeSway), 0.12 + 0.18 * move, capeSway);
    b.capeR.rotation.set(0.18 + 0.24 * w + Math.abs(capeSway), -0.12 - 0.18 * move, -capeSway);

    // 10. ANALYTIC 2-BONE LEG IK (Feet planted cleanly on ground >= 0.02, alternating stride arc)
    const cosH = Math.cos(state.moveHeading);
    const sinH = Math.sin(state.moveHeading);
    const stanceWiden = 1 + 0.18 * w + 0.14 * (state.archetype === 'barrage' ? w + hold : 0);
    for (const s of [-1, 1] as const) {
      const stepPhase = s * stride * prof.strideLen;
      const lift = Math.max(0, -s * strideCos) * prof.strideLift * move;
      const fx = p.hipOffset[0] + stepPhase * cosH + (state.archetype === 'slam' && w > 0 && s < 0 ? 0.16 * w : 0);
      const fz = s * Math.abs(p.hipOffset[2]) * stanceWiden + stepPhase * sinH * 0.72;
      const fy = 0.05 + lift + (state.archetype === 'slam' && w > 0 && s < 0 ? 0.28 * w : 0);
      rig.solveLegIK(s, fx, fy, fz, lift * 0.9, 0);
    }
  }
}
