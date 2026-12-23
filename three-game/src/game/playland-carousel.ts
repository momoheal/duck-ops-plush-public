/**
 * Playland carousel: original ellipse anchors and angular velocity, with a
 * tangent-facing local frame for both the 3D ponies and the Canvas fallback.
 */
export const CAROUSEL_SPEED = .24;
export const CAROUSEL_SEATS = 6;
export const CAROUSEL_RX = 42;
export const CAROUSEL_RY = 34;

export const CAROUSEL_DECK_WIDTH = 126;
// The drum is the widest silhouette. No camera yaw: world x is screen x.
// Allow one unit for wool fringe and a conservative 20-unit avatar envelope,
// including equipment. Only rule out clearly separate side silhouettes; all
// uncertain or truly overlapping depths keep the established cutaway.
export function carouselCanCoverX(dx: number, scale: number, radius: number) {
  return Math.abs(dx) <= (CAROUSEL_DECK_WIDTH / 2 + 1) * scale + Math.max(20,radius + 5);
}


export function carouselHorsePose(time: number, seat: number) {
  const a = seat * Math.PI / 3 + time * CAROUSEL_SPEED;
  const c = Math.cos(a), s = Math.sin(a);
  const vx = -CAROUSEL_RX * s, vy = CAROUSEL_RY * c;
  const distance = Math.hypot(vx, vy);
  return {x: CAROUSEL_RX * c, y: CAROUSEL_RY * s, yaw: Math.atan2(vy, vx),
    forwardX: vx / distance, forwardY: vy / distance,
    bob: 2.4 * Math.sin(time * 1.17 + seat * Math.PI * 2 / CAROUSEL_SEATS)};
}

export const CAROUSEL_PALETTES = [
  {coat:'#e5bb85', muzzle:'#f3d8ad', mane:'#8a5241', hoof:'#624542', pad:'#548d86', saddle:'#376464'},
  {coat:'#be8164', muzzle:'#e9b994', mane:'#694a55', hoof:'#5b434c', pad:'#c09abb', saddle:'#825882'},
  {coat:'#f0d2a4', muzzle:'#ffebc7', mane:'#a86d4e', hoof:'#6d4b3e', pad:'#d88999', saddle:'#ac536f'},
  {coat:'#a5b8a9', muzzle:'#dbd8b2', mane:'#607b7b', hoof:'#526268', pad:'#efbd73', saddle:'#ad7852'},
  {coat:'#d29b7e', muzzle:'#f0c7a6', mane:'#88534e', hoof:'#6d4a51', pad:'#83a5c1', saddle:'#526f90'},
  {coat:'#e3b976', muzzle:'#f9ddac', mane:'#a36d51', hoof:'#754c41', pad:'#afc3a0', saddle:'#66876e'},
] as const;

type Shape = 'drum' | 'pine' | 'plushPanel' | 'plushRound' | 'distantRound' | 'round';
type Part = (shape: Shape, x: number, y: number, z: number, w: number, h: number, d: number,
  color: string, pitch?: number, opacity?: number, roll?: number, yaw?: number) => void;

const CREAM = '#ffe8bd', GOLD = '#d8a260', DARK = '#48373c';

export function drawPlaylandCarousel(stamp: Part, shadow: (w: number, d: number) => void,
  time: number, detail: boolean) {
  // Same platform, mast, canopy profile and saddle positions. Sewn edge and
  // alternating felt scallops keep the small landmark readable under lights.
  shadow(CAROUSEL_DECK_WIDTH, 98);
  stamp('drum', 0, 0, 5, CAROUSEL_DECK_WIDTH, 10, 98, '#ad7487');
  stamp('drum', 0, 0, 10.8, 120, 3, 92, '#d69b88');
  stamp('drum', 0, 0, 12.1, 117, 1.8, 89, '#e9bf92');
  stamp('drum', 0, 0, 39, 11, 65, 11, GOLD);
  for (const z of [16, 43, 62]) stamp('drum', 0, 0, z, 15, 5, 15, CREAM);
  stamp('pine', 0, 0, 80, 110, 39, 92, '#cf7e88');
  stamp('drum', 0, 0, 65.2, 112, 3.2, 93, '#ac6277');
  stamp('plushRound', 0, 0, 102, 17, 17, 17, GOLD);
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, x = 51 * Math.cos(a), y = 42 * Math.sin(a);
    stamp('distantRound', x, y, 63, 22, 12, 17, i % 2 ? '#edcaa8' : '#db8e9a',
      0, 1, 0, a + Math.PI / 2);
    if (detail) stamp('distantRound', x * 1.08, y * 1.08, 63.8, 3.2, 3.2, 3.2, CREAM);
  }

  for (let i = 0; i < CAROUSEL_SEATS; i++) {
    const {x, y, yaw, forwardX: u, forwardY: v, bob} = carouselHorsePose(time, i);
    const {coat, muzzle, mane, hoof, pad, saddle} = CAROUSEL_PALETTES[i];
    // Only the horse rises/falls. Its brass spindle bridges the same floor and
    // canopy positions at every bob phase, as on a real carousel.
    stamp('drum', x, y, 36.2, 3.5, 48, 3.5, GOLD);
    stamp('drum', x, y, 57.8, 5.8, 6.2, 5.8, CREAM);
    const p = (shape: Shape, fore: number, side: number, z: number, w: number, h: number,
      d: number, color: string, roll = 0) =>
      stamp(shape, x + fore * u - side * v, y + fore * v + side * u, z + bob, w, h, d, color, 0, 1, roll, yaw);
    const line = (x0: number, z0: number, x1: number, z1: number, side: number, h: number, d: number, color: string) =>
      p('distantRound', (x0 + x1) / 2, side, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) + h * .7,
        h, d, color, Math.atan2(z1 - z0, x1 - x0));

    // +X is forward in local space. The long muzzle and broad chest make the
    // direction legible before the eye can resolve stitching or bridle details.
    p('plushRound', -1.4, 0, 28, 25, 16, 14, coat);
    p('distantRound', 6.4, 0, 34, 21, 9.6, 10.2, coat, 1.03);
    p('distantRound', 5, 0, 39, 18, 6.6, 8.6, mane, 1.05);
    p('distantRound', 12.8, 0, 43.2, 13.8, 11.4, 9.6, coat, -.26);
    p('distantRound', 18.2, 0, 41.1, 9.8, 7.9, 8.9, muzzle, -.23);
    p('distantRound', 12.9, 0, 47.5, 8, 3.8, 8, mane, -.25);
    p('distantRound', -13.3, 0, 27.5, 16, 5.4, 6.3, mane, .48);
    p('distantRound', -18.6, 0, 23.5, 8, 5.1, 5.8, mane, .32);
    p('distantRound', -3, 0, 34.8, 15.3, 6.2, 16.6, pad);
    p('distantRound', -3.8, 0, 37.5, 11.5, 5.1, 11.2, saddle);
    const lift = i % 2 === 0 ? 1 : -1;
    for (const side of [-1, 1]) {
      p('distantRound', 10.7, side * 2.5, 49, 4.6, 8, 3.1, coat, -.22);
      p('distantRound', 14.1, side * 4.76, 44.4, 3.0, 3.5, 1.55, DARK);
      p('distantRound', 20.35, side * 3.25, 42.0, 2.7, 2.1, 1.55, mane, -.25);
      // Distinct raised lead knee and planted diagonals, not four pipes.
      const up = side === lift ? 2.4 : 0;
      line(7.3, 25.9, 10.9 + up * .6, 17.1 + up, side * 4.7, 4.8, 4.5, coat);
      p('distantRound', 11.7 + up * .55, side * 4.7, 15.9 + up, 6.8, 5.1, 5.0, hoof, -.14);
      line(-7.7, 25.7, -10.8 - up * .29, 17.35 + (2.4 - up), side * 4.7, 5.9, 5.3, coat);
      p('distantRound', -11.5 - up * .19, side * 4.7, 15.7 + (2.4 - up), 6.0, 4.9, 5.3, hoof, .17);
      // Saddle contrast, bridle and toy eye sparkle survive the play camera.
      p('distantRound', -3.3, side * 7.2, 34.4, 11.5, 2.7, 2.2, CREAM, .04);
      if (detail) {
        p('distantRound', 14.25, side * 5.55, 45.1, 1.12, 1.15, 1.1, '#fff6df');
        p('distantRound', 10.75, side * 3.84, 49.45, 1.6, 4.4, 1.2, '#e3a89f', -.22);
        line(12.1, 40.8, 17.1, 39.2, side * 4.58, 1.32, 1.05, saddle);
        p('distantRound', 16.8, side * 4.98, 39.9, 2.1, 2.1, 1.2, GOLD);
        line(-4.5, 34.75, -4, 26.6, side * 6.55, 1.87, 1.36, saddle);
        p('distantRound', -3.8, side * 7.45, 27.2, 3.1, 2.9, 1.2, CREAM);
        for (const x of [-6.7, -2.6, 1.5])
          p('distantRound', x, side * 8.1, 34.7, 1.65, 1.05, 1.05, '#a96d54');
      }
    }
  }
}
