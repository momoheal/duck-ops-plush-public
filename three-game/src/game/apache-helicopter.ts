import * as THREE from 'three';
import type { Vehicle } from './vehicles';

/**
 * Dynamic AH-64 Apache flight attitude controller:
 * - Pitches nose DOWN when moving/accelerating forward (头部下倾前进)
 * - Flares nose UP when braking/decelerating
 * - Banks/rolls smoothly into turns and lateral strafe
 * - Critically damped spring physics + gentle hover breathing when airborne
 */
export class ApacheAttitude {
  private previous: Vehicle | undefined;
  private px = 0;
  private py = 0;
  private prevVx = 0;
  private prevVy = 0;
  private prevAim = 0;
  private age = 0;

  // Spring state for local pitch (negative = nose down) and roll (positive = right wing down)
  pitch = 0;
  roll = 0;
  private pitchVel = 0;
  private rollVel = 0;

  readonly tilt = new THREE.Quaternion();
  readonly point = new THREE.Vector3();
  readonly offset = new THREE.Vector3();

  private readonly forwardAxis = new THREE.Vector3();
  private readonly rightAxis = new THREE.Vector3();
  private readonly qPitch = new THREE.Quaternion();
  private readonly qRoll = new THREE.Quaternion();

  constructor(private readonly preference?: MediaQueryList) {}

  update(v: Vehicle | null, dt: number): this | undefined {
    if (!v || v.kind !== 'gunshipHelicopter' || v.wreck || v.altitude <= 1 || this.preference?.matches) {
      this.previous = undefined;
      this.pitch = 0;
      this.roll = 0;
      this.pitchVel = 0;
      this.rollVel = 0;
      return undefined;
    }

    if (this.previous !== v || Math.hypot(v.x - this.px, v.y - this.py) > 120) {
      this.previous = v;
      this.px = v.x;
      this.py = v.y;
      this.prevVx = 0;
      this.prevVy = 0;
      this.prevAim = v.aim;
      this.pitch = 0;
      this.roll = 0;
      this.pitchVel = 0;
      this.rollVel = 0;
      this.age = 0;
    }

    const facing = v.aim;
    const fx = Math.cos(facing);
    const fy = Math.sin(facing);
    // Right-hand perpendicular vector in map XZ (matches Three.js F x UP = (-sin, 0, cos))
    const rx = -fy;
    const ry = fx;

    let targetPitch = 0;
    let targetRoll = 0;

    if (dt > 1e-4) {
      const vx = (v.x - this.px) / dt;
      const vy = (v.y - this.py) / dt;
      const ax = (vx - this.prevVx) / dt;
      const ay = (vy - this.prevVy) / dt;
      const yawDiff = Math.atan2(Math.sin(facing - this.prevAim), Math.cos(facing - this.prevAim));
      const yawRate = Math.max(-4, Math.min(4, yawDiff / dt));

      this.px = v.x;
      this.py = v.y;
      this.prevVx = vx;
      this.prevVy = vy;
      this.prevAim = facing;
      this.age += dt;

      // Decompose velocity & acceleration into helicopter-local forward and right axes.
      const vFwd = vx * fx + vy * fy;
      const vRight = vx * rx + vy * ry;
      const aFwd = ax * fx + ay * fy;
      const aRight = ax * rx + ay * ry;

      // Forward speed pitches nose DOWN (negative angle around rightAxis).
      // Braking/deceleration (aFwd < 0) flares nose UP cleanly.
      const speedPitch = -0.34 * Math.tanh(vFwd / 230);
      const accelPitch = -0.10 * Math.tanh(aFwd / 520);
      targetPitch = Math.max(-0.42, Math.min(0.26, speedPitch + accelPitch));

      // Lateral velocity + turn rate bank the helicopter into the turn/strafe.
      const strafeRoll = 0.28 * Math.tanh(vRight / 210);
      const turnRoll = 0.16 * Math.tanh((yawRate * Math.max(0.35, Math.abs(vFwd) / 240)) / 2.2);
      const accelRoll = 0.06 * Math.tanh(aRight / 520);
      targetRoll = Math.max(-0.36, Math.min(0.36, strafeRoll + turnRoll + accelRoll));

      // Critically damped spring integration (frame-rate independent).
      const omega = 10.5;
      const decay = Math.exp(-omega * dt);

      const ep = this.pitch - targetPitch;
      const bp = this.pitchVel + omega * ep;
      this.pitch = targetPitch + (ep + bp * dt) * decay;
      this.pitchVel = (this.pitchVel - bp * omega * dt) * decay;

      const er = this.roll - targetRoll;
      const br = this.rollVel + omega * er;
      this.roll = targetRoll + (er + br * dt) * decay;
      this.rollVel = (this.rollVel - br * omega * dt) * decay;
    }

    // Smoothly ramp attitude in as the helicopter lifts off the pad.
    const u = Math.max(0, Math.min(1, (v.altitude - 2) / 36));
    const fade = u * u * (3 - 2 * u);
    const t = this.age;
    const hoverPitch = 0.016 * Math.sin(t * 2.1);
    const hoverRoll = 0.018 * Math.sin(t * 1.7 + 0.8);

    const finalPitch = (this.pitch + hoverPitch) * fade;
    const finalRoll = (this.roll + hoverRoll) * fade;

    // Build exact world-space attitude quaternion: pitch around local Right, roll around local Forward.
    this.rightAxis.set(rx, 0, ry);
    this.forwardAxis.set(fx, 0, fy);
    this.qPitch.setFromAxisAngle(this.rightAxis, finalPitch);
    this.qRoll.setFromAxisAngle(this.forwardAxis, finalRoll);
    this.tilt.multiplyQuaternions(this.qPitch, this.qRoll);

    // Subtle vertical hover bob + slight forward lean shift.
    const bob = (2.8 * Math.sin(t * 2.9) + 0.65 * Math.sin(t * 5.4)) * fade;
    const fwdShift = -finalPitch * 6.5;
    this.offset.set(fx * fwdShift, bob, fy * fwdShift);
    return this;
  }
}

export interface ApacheTargetCandidate {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export interface ApacheAimSolution {
  tx: number;
  ty: number;
  locked: boolean;
}

/**
 * Computes a reliable ground impact point for Apache rockets & chin chain gun:
 * - Soft-locks onto the best enemy/vehicle inside a generous forward cone of `aim`, with velocity lead
 * - Falls back to cursor world point (or 340 units ahead along aim) when no enemy is in cone
 */
export function resolveApacheAimTarget(
  vx: number,
  vy: number,
  aim: number,
  projectileSpeed: number,
  cursorPoint: { x: number; y: number } | null,
  candidates: readonly ApacheTargetCandidate[],
): ApacheAimSolution {
  const fx = Math.cos(aim);
  const fy = Math.sin(aim);
  let best: ApacheTargetCandidate | null = null;
  let bestScore = Infinity;

  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    const dx = c.x - vx;
    const dy = c.y - vy;
    const dist = Math.hypot(dx, dy);
    if (dist < 45 || dist > 780) continue;
    const angleDiff = Math.abs(Math.atan2(dx * fy - dy * fx, dx * fx + dy * fy));
    if (angleDiff > 0.34) continue;
    // Prefer targets closest to the aim line, with a gentle preference for closer threats.
    const score = angleDiff * 520 + dist * 0.28;
    if (score < bestScore) {
      bestScore = score;
      best = c;
    }
  }

  if (best) {
    const dist = Math.hypot(best.x - vx, best.y - vy);
    const tFlight = Math.min(0.85, dist / Math.max(200, projectileSpeed));
    return {
      tx: best.x + best.vx * tFlight * 0.72,
      ty: best.y + best.vy * tFlight * 0.72,
      locked: true,
    };
  }

  if (cursorPoint) {
    const dist = Math.hypot(cursorPoint.x - vx, cursorPoint.y - vy);
    if (dist >= 60 && dist <= 780) {
      return { tx: cursorPoint.x, ty: cursorPoint.y, locked: false };
    }
    const clamped = Math.max(120, Math.min(620, dist || 340));
    return { tx: vx + fx * clamped, ty: vy + fy * clamped, locked: false };
  }

  return { tx: vx + fx * 340, ty: vy + fy * 340, locked: false };
}

export type ApachePartFn = (
  shape: any,
  dx: number,
  dy: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
  pitch?: number,
  opacity?: number,
  roll?: number,
  yaw?: number,
) => void;

export type ApacheGlowFn = (
  dx: number,
  dy: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
  alpha?: number,
) => void;

/**
 * Renders the AH-64 Apache attack helicopter in local prop space:
 *   -dy = nose (forward), +dy = tail (rear), +dx = right wing, -dx = left wing, +z = up.
 */
export function drawApacheHelicopter(
  part: ApachePartFn,
  glow: ApacheGlowFn,
  contactShadow: (w: number, d: number) => void,
  paint: string | undefined,
  altitude: number,
  spin: number,
  turning: boolean,
  wreck: boolean,
) {
  if (altitude < 8) contactShadow(106, 142);

  const hull = wreck ? '#4a4640' : (paint ?? '#556352');
  const dark = wreck ? '#34322e' : '#333b34';
  const armor = wreck ? '#57524b' : '#6b7966';
  const glass = wreck ? '#363b3e' : '#365463';
  const glint = '#8ab5c4';
  const metal = '#262b2b';
  const tipGold = '#e6b84c';
  const warhead = '#d98a3b';

  // === 1. ANGULAR ARMORED FUSELAGE & LOWER BELLY ===
  part('smooth', 0, -6, 24, 34, 23, 84, hull);
  // Wide angular EFAB side avionics cheek bays (iconic Apache silhouette!)
  for (const side of [-1, 1]) {
    part('block', side * 16, -15, 20, 11, 13, 44, armor, 0, 1, side * 0.14);
    part('block', side * 19, -22, 18, 5, 8, 22, dark);
  }
  // Armored nose cone tapering forward to TADS turret
  part('smooth', 0, -40, 23, 22, 15, 24, hull);

  // === 2. STEPPED TANDEM COCKPIT CANOPY (Front Gunner + Higher Rear Pilot) ===
  // Front gunner armored canopy (lower)
  part('block', 0, -31, 33, 21, 13, 24, glass, 0.22);
  part('block', 0, -34, 38, 19, 3, 20, dark, 0.22);
  // Rear pilot armored canopy (stepped HIGHER — signature Apache step!)
  part('block', 0, -13, 40, 23, 15, 26, glass, -0.06);
  part('block', 0, -13, 48, 21, 3.5, 22, armor);
  // Canopy structural frame struts & specular glass glints
  part('block', 0, -23, 41, 22, 12, 3.5, dark);
  if (!wreck) {
    part('block', -4, -32, 39, 5, 2, 12, glint, 0.22, 0.72);
    part('block', -4, -14, 46, 5, 2, 14, glint, -0.06, 0.72);
  }

  // === 3. NOSE TADS / PNVS SENSOR TURRET ===
  part('round', 0, -51, 24, 15, 11, 14, dark);
  part('round', 0, -49, 31, 11, 8, 10, armor);
  part('round', 3.5, -57, 24, 5, 5, 4, metal);
  part('round', -3.5, -57, 24, 4.5, 4.5, 4, metal);
  if (!wreck) {
    glow(3.5, -58.5, 24, 3.6, 3.6, 2.5, '#ffbe55', 0.85);
    glow(-3.5, -58.5, 24, 3.2, 3.2, 2.5, '#6ce5ff', 0.8);
  }

  // === 4. CHIN-MOUNTED M230 30mm CHAIN GUN ===
  part('block', 0, -34, 13, 10, 9, 18, metal);
  part('drum', 0, -36, 9, 8, 6, 8, dark);
  part('block', 0, -52, 11, 4.2, 4.2, 28, metal);
  part('block', 0, -66, 11, 5.4, 5.4, 4.5, armor);

  // === 5. TWIN T700 ENGINE NACELLES & BLACK-HOLE IR EXHAUSTS ===
  for (const side of [-1, 1]) {
    part('smooth', side * 18, 4, 35, 16, 15, 40, hull);
    part('drum', side * 18, -14, 35, 12, 7, 12, dark, Math.PI / 2);
    part('block', side * 22, 16, 36, 11, 9, 14, metal, 0, 1, side * 0.25);
  }

  // === 6. SWEPT STUB WINGS + HYDRA-70 ROCKET PODS + AGM-114 HELLFIRE RACKS ===
  part('block', 0, -3, 27, 104, 5.5, 18, hull);
  for (const side of [-1, 1]) {
    // Wingtip fairing & red (left) / green (right) navigation strobe
    part('block', side * 52, -2, 25, 6, 9, 17, armor, 0, 1, side * 0.22);
    if (!wreck) {
      glow(side * 54, -4, 26, 4.5, 4.5, 4.5, side < 0 ? '#ff5544' : '#58f088', 0.9);
    }
    // Inboard pylon + Hydra-70 19-tube rocket pod
    part('block', side * 30, -5, 23, 5, 9, 12, armor);
    part('drum', side * 30, -7, 17, 14, 26, 14, dark, Math.PI / 2);
    for (const ox of [-3, 3]) for (const oz of [-2.8, 2.8]) {
      part('round', side * 30 + ox, -20.5, 17 + oz, 3.6, 3.6, 3.2, warhead);
    }
    // Outboard pylon + quad AGM-114 Hellfire missile rack
    part('block', side * 44, -4, 23, 5, 8, 12, armor);
    part('block', side * 44, -6, 18, 12, 6, 14, metal);
    for (const ox of [-3.5, 3.5]) for (const oz of [-2.6, 2.6]) {
      part('block', side * 44 + ox, -9, 16 + oz, 3.2, 3.2, 24, metal);
      part('round', side * 44 + ox, -21.5, 16 + oz, 3.2, 3.2, 4, tipGold);
    }
  }

  // === 7. TAPERED TAIL BOOM + STABILATOR + SWEPT FIN + X-TAIL ROTOR ===
  part('smooth', 0, 40, 28, 16, 14, 62, hull, 0.06);
  part('smooth', 0, 62, 31, 10, 11, 24, hull, 0.08);
  // Horizontal stabilator
  part('block', 0, 64, 28, 44, 4, 14, armor);
  // Swept vertical tail fin
  part('block', 0, 68, 43, 8, 30, 18, hull, -0.26);
  part('block', 0, 71, 56, 9, 5, 12, armor);
  // Elevated 4-blade X-tail rotor (classic Apache scissors rotor!)
  part('round', 6, 69, 45, 7, 7, 7, armor);
  const tailSpin = spin * 2.1;
  for (const a of [tailSpin, tailSpin + 1.05, tailSpin + Math.PI, tailSpin + Math.PI + 1.05]) {
    part('block', 8.5, 69, 45, 2.5, 3.6, 30, metal, a, turning ? 0.72 : 1);
  }

  // === 8. FIXED MAIN LANDING GEAR + TAILWHEEL ===
  for (const side of [-1, 1]) {
    part('block', side * 14, -18, 12, 4.5, 12, 5, dark, 0, 1, side * 0.35);
    part('drum', side * 18, -18, 6.5, 11, 6, 11, '#242928', 0, 1, Math.PI / 2);
  }
  part('block', 0, 65, 14, 3.5, 12, 4, dark);
  part('drum', 0, 66, 7.5, 8, 4.5, 8, '#242928', 0, 1, Math.PI / 2);

  // === 9. ROTOR MAST + LONGBOW RADAR DOME + 4-BLADE MAIN ROTOR ===
  part('drum', 0, -2, 49, 10, 14, 10, metal);
  part('round', 0, -2, 56, 16, 7, 16, armor);
  // Iconic AH-64D Longbow mast-mounted radar dome (distinctive from top-down!)
  part('drum', 0, -2, 62, 17, 7.5, 17, hull);
  part('round', 0, -2, 65.5, 13, 3.5, 13, armor);

  if (turning && !wreck) {
    // Soft translucent circular rotor-wash blur disc
    part('drum', 0, -2, 57, 162, 1.2, 162, '#2d3430', 0, 0.14);
  }
  // 4 wide main rotor blades with yellow safety tips
  for (const angle of [spin, spin + Math.PI / 2]) {
    part('plushBlock', 0, -2, 57.5, 166, 2.8, 7.2, metal, 0, turning ? 0.68 : 1, 0, angle);
    if (!wreck) {
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      for (const end of [-79, 79]) {
        part('block', end * ca, -2 + end * sa, 57.8, 8, 3, 7.4, tipGold, 0, turning ? 0.65 : 1, 0, angle);
      }
    }
  }
}
