import type { CharacterId } from './data';
import type { FootPose, HeroPose } from './hero-actor-motion';

const clamp = (p: number) => Math.max(0, Math.min(1, p));
const ease = (p: number) => {
  p = clamp(p);
  return p * p * (3 - 2 * p);
};
const rise = (p: number, a: number, b: number) => ease((p - a) / (b - a));
const hold = (p: number, a: number, b: number, c: number, d: number) => rise(p, a, b) * (1 - rise(p, c, d));
const bounce = (p: number, a: number, b: number) => {
  const t = (p - a) / (b - a);
  return t > 0 && t < 1 ? 4 * t * (1 - t) : 0;
};
const wing = (forward = 0, inwards = 0, lift = 0, pitch = 0, yaw = 0) => ({ forward, inwards, lift, pitch, yaw });
const foot = (fwd = 0, lift = 0, splay = 0): FootPose => ({ fwd, lift, splay });

function baseExtractPose(): HeroPose {
  return {
    gesture: 'extract',
    lean: 0,
    squash: 0,
    headYaw: 0,
    headDip: 0,
    handDip: 0,
    handBack: 0,
    left: wing(),
    right: wing(),
    bodyPitch: 0,
    bodyRoll: 0,
    headRoll: 0,
    footL: foot(),
    footR: foot(),
    tailWag: 0,
    tailLift: 0,
  };
}

/**
 * Extraction zone countdown animation (holding in evac zone):
 * Expressive multi-part duck signaling with ZERO vertical squash-and-stretch:
 * - Free left wing raised high & waving wide to signal evac
 * - Alert left-right head scan + cute tilt toward the evac sky
 * - Happy impatient alternating webbed-foot tap + gentle 3D body sway
 * - Perky wagging duck tail
 */
export function sampleHeroExtractCountdown(
  id: CharacterId,
  time: number,
  progress: number,
): HeroPose {
  const pose = baseExtractPose();
  const urgency = 1 + clamp(progress) * 0.45;
  const wave = Math.sin(time * 7.2 * urgency);
  const scan = Math.sin(time * 2.4);
  const tap = Math.sin(time * 6.4 * urgency);
  const tail = Math.sin(time * 10.5 * urgency);

  // Left wing raised high & outward past the plush head silhouette, waving to signal evac.
  pose.left = wing(
    0.26 + 0.16 * wave,
    -0.58 - 0.08 * wave,
    0.72 + 0.16 * wave,
    0.96 + 0.34 * wave,
    -0.52 - 0.24 * wave,
  );
  // Right wing stays relaxed/ready on the weapon side with a subtle counter-rhythm.
  pose.right = wing(
    0.10,
    -0.14,
    0.12 - 0.05 * wave,
    0.18 - 0.10 * wave,
    0.12,
  );

  // Real 3D body roll sway (NO vertical squash/scale).
  pose.bodyRoll = 0.09 * Math.sin(time * 3.6 * urgency);
  pose.bodyPitch = -0.06 - 0.03 * Math.max(0, wave);

  // Alert perimeter scan + slight chin-up sky check.
  const scanAmp = id === 'scout' ? 0.56 : id === 'pilot' ? 0.38 : 0.44;
  pose.headYaw = scanAmp * scan;
  pose.headRoll = 0.14 * scan;
  pose.headDip = id === 'pilot' ? -0.10 : -0.05;

  // Happy alternating webbed-foot tap.
  pose.footL = foot(0.14 + 0.10 * Math.max(0, tap), Math.max(0, tap) * 0.24, 0.04);
  pose.footR = foot(0.14 + 0.10 * Math.max(0, -tap), Math.max(0, -tap) * 0.20, 0.04);

  // Perky wagging duck tail.
  pose.tailWag = 0.42 * tail;
  pose.tailLift = 0.14 + 0.05 * Math.abs(tail);

  return pose;
}

/**
 * Multi-beat 3D extraction victory choreography for all 8 operators.
 * Zero vertical squash-and-stretch (`squash` is always 0); uses real limb/wing/head/body/feet/tail
 * rotation, airborne hop arcs, kicking webbed feet, and wagging tails.
 */
export function sampleHeroCelebration(
  id: CharacterId,
  time: number,
  duration: number,
): { pose: HeroPose; yaw: number; hop: number } {
  const p = clamp(time / Math.max(0.001, duration));
  const pose = baseExtractPose();
  let yaw = 0;
  let hop = 0;

  switch (id) {
    case 'duck': {
      // 3-beat victory choreography:
      // Beat 1 (0–38%): Joyful V-cheer airborne jump + wide flapping wings + kicking webbed feet
      // Beat 2 (38–72%): Celebratory 360° victory twirl + outstretched airplane wings + pedaling feet
      // Beat 3 (72–100%): Crisp heroic right-wing salute + proud tilt + stepped-forward foot + tail wag
      const b1 = bounce(p, 0.05, 0.40);
      const b2 = bounce(p, 0.38, 0.72);
      const b3 = hold(p, 0.70, 0.80, 0.96, 1.0);
      const flap1 = Math.sin(p * Math.PI * 10);
      const pedal = Math.sin(p * Math.PI * 14);
      const spin = rise(p, 0.36, 0.72);

      hop = 0.78 * b1 + 0.46 * b2;
      yaw = Math.PI * 2 * spin;

      pose.bodyPitch = -0.20 * b1 - 0.10 * b2 - 0.10 * b3;
      pose.bodyRoll = 0.16 * b1 * Math.cos(p * Math.PI * 5) + 0.18 * b2 - 0.12 * b3;

      pose.headYaw = 0.18 * b1 - 0.22 * b2 + 0.26 * b3;
      pose.headRoll = -0.18 * b1 + 0.14 * b2 + 0.20 * b3;
      pose.headDip = -0.09 * b1 - 0.05 * b2 - 0.04 * b3;

      pose.left = wing(
        0.24 * b1 - 0.16 * b2 - 0.08 * b3,
        -0.60 * b1 - 0.64 * b2 - 0.44 * b3,
        (0.84 + 0.14 * flap1) * b1 + 0.56 * b2 + 0.24 * b3,
        (1.05 + 0.28 * flap1) * b1 + 0.45 * b2 + 0.26 * b3,
        -0.62 * b1 - 0.78 * b2 - 0.34 * b3,
      );
      pose.right = wing(
        0.24 * b1 - 0.16 * b2 + 0.44 * b3,
        -0.60 * b1 - 0.64 * b2 - 0.34 * b3,
        (0.84 - 0.14 * flap1) * b1 + 0.56 * b2 + 0.82 * b3,
        (1.05 - 0.28 * flap1) * b1 - 0.38 * b2 + 1.12 * b3,
        0.62 * b1 + 0.78 * b2 - 0.22 * b3,
      );

      // Mid-air kicking webbed feet during Beats 1 & 2, proud forward step on Beat 3.
      const air = Math.max(b1, b2);
      pose.footL = foot(
        0.26 * air * pedal - 0.08 * b3,
        0.34 * air * Math.max(0, pedal) + 0.10 * air,
        0.10 * air,
      );
      pose.footR = foot(
        -0.26 * air * pedal + 0.30 * b3,
        0.34 * air * Math.max(0, -pedal) + 0.10 * air + 0.16 * b3,
        0.10 * air + 0.06 * b3,
      );

      pose.tailWag = 0.55 * Math.sin(p * Math.PI * 16);
      pose.tailLift = 0.22 * (b1 + b2 + b3);
      break;
    }

    case 'pilot': {
      // Banking airplane victory glide + soaring hop + wingtip salute.
      const a = hold(p, 0.04, 0.20, 0.76, 0.96);
      const bank = a * Math.cos((p - 0.22) * Math.PI * 3.2);
      hop = 0.64 * bounce(p, 0.14, 0.78);
      yaw = 0.68 * bank;
      pose.bodyRoll = 0.28 * bank;
      pose.bodyPitch = -0.16 * a;
      pose.left = wing(-0.18 * a, -0.62 * a, 0.52 * a + 0.26 * bank, 0.45 * a + 0.85 * bank, -0.82 * a);
      pose.right = wing(-0.18 * a, -0.62 * a, 0.52 * a - 0.26 * bank, 0.45 * a - 0.85 * bank, 0.82 * a);
      pose.headYaw = 0.36 * bank;
      pose.headRoll = 0.20 * bank;
      pose.footL = foot(-0.22 * hop, 0.28 * hop, 0.08 * hop);
      pose.footR = foot(-0.14 * hop, 0.34 * hop, 0.08 * hop);
      pose.tailWag = 0.45 * bank;
      pose.tailLift = 0.18 * a;
      break;
    }

    case 'tank': {
      // Heavy heroic hop-stomp + double-wing power flex (NO squash!).
      const jump = bounce(p, 0.08, 0.42);
      const flex = hold(p, 0.38, 0.50, 0.82, 0.98);
      hop = 0.52 * jump;
      pose.bodyPitch = -0.18 * jump - 0.16 * flex;
      pose.bodyRoll = 0.12 * Math.sin(p * Math.PI * 6) * flex;
      pose.headDip = -0.10 * flex;
      pose.headRoll = 0.12 * flex;
      pose.left = wing(0.20 * flex, -0.52 * (jump + flex * 0.9), 0.68 * jump + 0.72 * flex, 0.95 * (jump + flex), -0.65 * flex);
      pose.right = wing(0.20 * flex, -0.52 * (jump + flex * 0.9), 0.68 * jump + 0.72 * flex, 0.95 * (jump + flex), 0.65 * flex);
      pose.footL = foot(0.24 * jump, 0.34 * jump, 0.14 * flex);
      pose.footR = foot(-0.16 * jump + 0.18 * flex, 0.24 * jump, 0.14 * flex);
      pose.tailWag = 0.36 * Math.sin(p * Math.PI * 10);
      pose.tailLift = 0.16 * flex;
      break;
    }

    case 'scout': {
      // Agile spin-hop + crisp victory wing signal + cool sidelong glance (NO squash!).
      const spin = rise(p, 0.06, 0.44);
      const sig = hold(p, 0.42, 0.54, 0.84, 0.98);
      hop = 0.56 * bounce(p, 0.06, 0.44);
      yaw = Math.PI * 2 * spin + 0.38 * sig;
      pose.bodyPitch = -0.14 * hop - 0.08 * sig;
      pose.bodyRoll = -0.16 * sig;
      pose.left = wing(0.36 * sig, -0.48 * (hop + sig), 0.62 * hop + 0.78 * sig, 1.06 * sig + 0.6 * hop, 0.28 * sig);
      pose.right = wing(-0.26 * sig, -0.34 * (hop + sig), 0.42 * hop + 0.12 * sig, -0.32 * sig, 0.45 * hop);
      pose.headYaw = -0.46 * sig;
      pose.headRoll = 0.16 * sig;
      pose.footL = foot(0.28 * hop, 0.36 * hop, 0.08 * hop);
      pose.footR = foot(-0.22 * hop + 0.22 * sig, 0.26 * hop, 0.08 * sig);
      pose.tailWag = 0.48 * Math.sin(p * Math.PI * 14);
      pose.tailLift = 0.18 * (hop + sig);
      break;
    }

    case 'hamster': {
      // Happy double-hop + joyful double-cheek clap & wide celebration wave (NO squash!).
      const first = bounce(p, 0.08, 0.42);
      const second = bounce(p, 0.46, 0.82);
      const clap = first + second;
      hop = 0.48 * first + 0.56 * second;
      pose.bodyRoll = 0.18 * (first - second);
      pose.bodyPitch = -0.12 * clap;
      pose.left = wing(0.42 * first, -0.52 * second + 0.15 * first, 0.54 * first + 0.76 * second, 0.85 * clap, -0.48 * second);
      pose.right = wing(0.42 * first, -0.52 * second + 0.15 * first, 0.54 * first + 0.76 * second, 0.85 * clap, 0.48 * second);
      pose.headYaw = 0.22 * (first - second);
      pose.headRoll = -0.18 * (first - second);
      pose.footL = foot(0.22 * first, 0.30 * clap, 0.10 * clap);
      pose.footR = foot(0.22 * second, 0.30 * clap, 0.10 * clap);
      pose.tailWag = 0.52 * Math.sin(p * Math.PI * 16);
      break;
    }

    case 'rabbit': {
      // Two huge springy joyful hops with kicking feet & wide flapping ears/arms (NO squash!).
      const one = bounce(p, 0.08, 0.42);
      const two = bounce(p, 0.46, 0.86);
      hop = 0.58 * one + 0.84 * two;
      yaw = 0.32 * (one - two);
      pose.bodyPitch = -0.18 * one - 0.22 * two;
      pose.bodyRoll = 0.18 * (one - two);
      pose.headRoll = -0.16 * (one - two);
      pose.headDip = -0.08 * (one + two);
      pose.left = wing(0.18 * two, -0.56 * (one + two), 0.72 * one + 0.88 * two, 1.04 * (one + two), -0.58 * two);
      pose.right = wing(0.18 * one, -0.56 * (one + two), 0.88 * one + 0.72 * two, 1.04 * (one + two), 0.58 * one);
      pose.footL = foot(0.26 * one - 0.22 * two, 0.38 * (one + two), 0.12 * two);
      pose.footR = foot(-0.22 * one + 0.26 * two, 0.38 * (one + two), 0.12 * one);
      pose.tailWag = 0.56 * Math.sin(p * Math.PI * 16);
      pose.tailLift = 0.20 * (one + two);
      break;
    }

    case 'gull': {
      // Grand soaring wing-fan hop followed by a courtly tilted bow (NO squash!).
      const soar = bounce(p, 0.06, 0.44);
      const bow = hold(p, 0.44, 0.62, 0.82, 0.98);
      hop = 0.52 * soar;
      pose.bodyPitch = -0.16 * soar + 0.30 * bow;
      pose.headDip = -0.08 * soar + 0.24 * bow;
      pose.headRoll = 0.14 * bow;
      pose.left = wing(-0.20 * (soar + bow), -0.68 * (soar + bow), 0.74 * soar + 0.22 * bow, 0.72 * soar - 0.28 * bow, -0.84 * (soar + bow));
      pose.right = wing(-0.20 * (soar + bow), -0.68 * (soar + bow), 0.74 * soar + 0.22 * bow, 0.72 * soar - 0.28 * bow, 0.84 * (soar + bow));
      pose.footL = foot(-0.18 * soar, 0.30 * soar, 0.08 * soar);
      pose.footR = foot(0.22 * bow - 0.18 * soar, 0.30 * soar, 0.08 * bow);
      pose.tailWag = 0.40 * Math.sin(p * Math.PI * 12);
      pose.tailLift = 0.24 * (soar + bow);
      break;
    }

    case 'chick': {
      // Energetic 360° windmill twirl-hop + flapping wings + kicking feet!
      const a = hold(p, 0.05, 0.18, 0.78, 0.96);
      const wobble = a * Math.cos(p * Math.PI * 10);
      yaw = Math.PI * 2 * rise(p, 0.14, 0.78);
      hop = 0.62 * bounce(p, 0.14, 0.72);
      pose.bodyPitch = -0.16 * hop;
      pose.bodyRoll = 0.20 * wobble;
      pose.headYaw = 0.28 * wobble;
      pose.headRoll = 0.18 * wobble;
      pose.left = wing(0.26 * wobble, -0.58 * a, 0.64 * a + 0.22 * wobble, 0.78 * a + 0.38 * wobble, -0.64 * a);
      pose.right = wing(-0.26 * wobble, -0.58 * a, 0.64 * a - 0.22 * wobble, 0.78 * a - 0.38 * wobble, 0.64 * a);
      pose.footL = foot(0.24 * wobble, 0.34 * hop * Math.max(0, wobble), 0.10 * hop);
      pose.footR = foot(-0.24 * wobble, 0.34 * hop * Math.max(0, -wobble), 0.10 * hop);
      pose.tailWag = 0.60 * wobble;
      pose.tailLift = 0.22 * a;
      break;
    }
  }

  return { pose, yaw, hop };
}
