/** Cloudfelt Playland: hand-sewn landmarks rendered with the standard scenery stamps.
 * World anchors, swing axes and speeds remain authored in map.ts / the previous ride rig.
 */
import { drawPlaylandCarousel } from './playland-carousel';

type RideShape = 'pine' | 'distantRound' | 'block' | 'drum' | 'horizontalDrum' | 'plushPanel' | 'plushRound' | 'round' | 'smooth' | 'originHoop';
type RidePart = (shape: RideShape, dx: number, dy: number, z: number,
  w: number, h: number, d: number, color: string, pitch?: number, opacity?: number, roll?: number, yaw?: number) => void;
type RideShadow = (w: number, d: number) => void;

const CREAM = '#f6d9aa', GOLD = '#e6b35f', BERRY = '#b75678', CORAL = '#d88989';
const DENIM = '#537791', TEAL = '#78aba4', PLUM = '#775a84', DEEP = '#4d475c';
const WOOD = '#956552', MAPLE = '#c4946e';
const TAU = Math.PI * 2;
const SEAT_COLORS = ['#d98c9d', '#85b8ac', '#edbd74', '#a897c0'] as const;

function seam(p: RidePart, z: number, half: number, y: number, count: number, color = CREAM) {
  for (let i = 0; i < count; i++)
    p('round', -half + 2 * half * i / (count - 1), y, z, 5.6, 2.5, 2.7, color, 0, 1, -.12);
}

function strap(p: RidePart, x1: number, z1: number, x2: number, z2: number, y: number,
  h: number, d: number, col: string) {
  p('plushPanel', (x1 + x2) / 2, y, (z1 + z2) / 2, Math.hypot(x2 - x1, z2 - z1),
    h, d, col, 0, 1, Math.atan2(z2 - z1, x2 - x1));
}

function tower(p: RidePart, shadow: RideShadow) {
  shadow(150, 150);
  p('drum', 0, 0, 7, 140, 14, 140, PLUM);
  p('drum', 0, 0, 16, 127, 8, 127, CREAM);
  p('drum', 0, 0, 94, 34, 160, 34, DENIM);
  p('plushRound', 0, 0, 42, 44, 66, 44, TEAL);
  // Thick ribbons read as seams on the cloth mast without adding thin/noisy marks.
  for (let i = 0; i < 5; i++) p('drum', 0, 0, 42 + 26 * i, 38 + (i < 2 ? 4 : 0), 7, 38 + (i < 2 ? 4 : 0), CREAM);
  p('drum', 0, 0, 181, 58, 19, 58, PLUM);
  p('drum', 0, 0, 194, 143, 16, 143, BERRY);
  p('drum', 0, 0, 203, 131, 8, 131, GOLD);
  p('drum', 0, 0, 224, 119, 37, 119, DEEP);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8, x = Math.cos(a), y = Math.sin(a);
    p('plushRound', 57 * x, 57 * y, 224, 15, 26, 15, i % 2 ? '#759eaa' : '#8bb9be');
    p('round', 66 * x, 66 * y, 199, 8, 8, 8, CREAM);
    p('plushRound', 43 * x, 43 * y, 247, 53, 25, 53, i % 2 ? CORAL : CREAM);
  }
  p('plushRound', 0, 0, 254, 103, 32, 103, BERRY);
  p('plushRound', 0, 0, 268, 51, 19, 51, CORAL);
  p('drum', 0, 0, 284, 7, 28, 7, CREAM);
  p('plushPanel', 12, 0, 297, 30, 17, 8, GOLD, 0, 1, -.12);
  p('round', 0, 0, 308, 8, 8, 8, CREAM);
}

function swingingRide(p: RidePart, shadow: RideShadow, ship: boolean, time: number) {
  const width = ship ? 296 : 186, frame = ship ? DENIM : PLUM;
  shadow(width, 122);
  p('plushPanel', 0, 0, 8, width, 16, 120, frame);
  p('plushPanel', 0, 0, 17, width - 10, 6, 110, CREAM);
  seam(p, 20.2, width / 2 - 22, 41, ship ? 15 : 10, '#b57a59');
  for (const side of [-1, 1]) {
    strap(p, side * 77, 20, 0, 202, -36, 17, 17, frame);
    p('plushRound', side * 77, -36, 24, 36, 23, 36, GOLD);
    p('drum', side * 77, -36, 16, 39, 8, 34, frame);
  }
  p('horizontalDrum', 0, 0, 202, 31, 31, 112, frame);
  p('round', 0, 57, 202, 30, 30, 14, GOLD);
  p('round', 0, 63, 202, 10, 10, 6, CREAM);
  // Keep the original fixed pivot, authored tilt axis, period and phase.
  const a = ship ? .22 * Math.sin(time * TAU / 6.6 + 1.15) : .54 * Math.sin(time * TAU / 5.2 + .45);
  const c = Math.cos(a), s = Math.sin(a);
  const moving: RidePart = (shape, x, y, z, w, h, d, color, pitch = 0, opacity = 1, roll = 0) => {
    const dz = z - 202;
    p(shape, x * c - dz * s, y, 202 + x * s + dz * c, w, h, d, color, pitch, opacity, roll + a);
  };
  if (ship) {
    for (const side of [-1, 1]) {
      strap(moving, 0, 202, side * 102, 92, -10, 9, 9, GOLD);
      strap(moving, side * 70, 62, side * 131, 95, 10, 34, 34, WOOD);
      strap(moving, side * 70, 78, side * 136, 113, 10, 9, 33, GOLD);
      moving('plushRound', side * 134, 10, 113, 26, 26, 52, GOLD);
    }
    moving('plushRound', 0, 10, 60, 245, 68, 85, WOOD);
    moving('plushRound', 0, 12, 54, 216, 39, 85, '#ab775e');
    moving('plushPanel', 0, 10, 80, 166, 11, 80, MAPLE);
    moving('plushPanel', 0, 44, 70, 171, 12, 15, CREAM);
    for (let i = -3; i <= 3; i++) {
      moving('horizontalDrum', i * 23, 46, 58, 16, 16, 13, GOLD);
      moving('horizontalDrum', i * 23, 54, 58, 10, 10, 4, DENIM);
    }
    moving('drum', 0, 13, 140, 8, 120, 8, WOOD);
    moving('plushPanel', 0, 19, 133, 82, 62, 10, DEEP);
    // Appliqué duck silhouette, sized to be legible at the actual raid camera.
    moving('plushRound', -7, 26, 126, 31, 17, 9, CREAM);
    moving('plushRound', 8, 26, 139, 20, 20, 9, CREAM);
    moving('plushRound', 19, 27, 134, 13, 6, 7, GOLD);
    moving('round', 11, 32, 141, 4, 4, 3, DEEP);
    moving('plushPanel', 22, 13, 184, 44, 18, 8, BERRY, 0, 1, -.12);
  } else {
    strap(moving, 0, 202, 0, 101, 0, 20, 20, BERRY);
    strap(moving, 0, 202, 0, 101, 12, 6, 6, CREAM);
    moving('horizontalDrum', 0, 0, 101, 78, 78, 34, PLUM);
    const spin = time * .56;
    for (let i = 0; i < 10; i++) {
      const k = i * TAU / 10 + spin;
      moving('plushPanel', 37 * Math.cos(k), 0, 101 + 37 * Math.sin(k),
        16, 17, 33, SEAT_COLORS[i % SEAT_COLORS.length], 0, 1, k);
    }
    for (const side of [-1, 1]) {
      moving('horizontalDrum', 0, side * 21, 101, 50, 50, 11, CREAM);
      moving('plushRound', 0, side * 28, 101, 33, 33, 13, GOLD);
      moving('plushPanel', 0, side * 35, 101, 22, 5, 3, BERRY);
      moving('plushPanel', 0, side * 35, 101, 22, 5, 3, BERRY, 0, 1, Math.PI / 2);
    }
  }
}

function ferris(p: RidePart, shadow: RideShadow, time: number) {
  const radius = 88, center = 110;
  shadow(184, 42);
  p('plushPanel', 0, 0, 7, 184, 13, 42, PLUM);
  p('plushPanel', 0, 0, 14, 170, 7, 38, CREAM);
  seam(p, 17.8, 70, 13.5, 11, '#b57a59');
  for (const side of [-1, 1]) {
    strap(p, side * 55, 12, 0, center, -9, 13, 12, MAPLE);
    p('plushRound', side * 53, -9, 17, 24, 21, 17, GOLD);
  }
  // Continuous round wool welt replaces the row of separate rim beads.
  p('originHoop', 0, 0, center, 184, 184, 87, CREAM);
  const motion = time * .19;
  for (let seat = 0; seat < 8; seat++) {
    const a = motion + seat * Math.PI / 4, u = Math.cos(a), v = Math.sin(a);
    const dx = u * radius, z = center + v * radius;
    strap(p, u * 8, center + v * 8, u * (radius - 4), center + v * (radius - 4), 0, 5, 6, CORAL);
    p('round', dx, 4, z, 11, 11, 6, GOLD);
    p('block', dx, 0, z - 5, 4, 11, 4, MAPLE);
    p('plushPanel', dx, 0, z - 15, 24, 14, 19, SEAT_COLORS[seat % 4]);
    p('plushPanel', dx, 0, z - 9, 24, 5, 19, CREAM);
    p('plushRound', dx, 10, z - 14, 8, 7, 3, GOLD);
  }
  p('horizontalDrum', 0, 1, center, 26, 26, 18, BERRY);
  p('plushRound', 0, 13, center, 16, 16, 10, GOLD);
  p('round', 0, 19, center, 7, 7, 4, CREAM);
}

export function drawPlaylandRideArt(kind: string, p: RidePart, shadow: RideShadow, time: number, carouselDetail = true) {
  if (kind === 'plush_carousel') drawPlaylandCarousel(p, shadow, time, carouselDetail);
  else if (kind === 'park_sky_tower') tower(p, shadow);
  else if (kind === 'park_pendulum' || kind === 'park_pirate_ship') swingingRide(p, shadow, kind === 'park_pirate_ship', time);
  else if (kind === 'plush_ferris') ferris(p, shadow, time);
  else return false;
  return true;
}

