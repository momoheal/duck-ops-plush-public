import type { Floor } from './map';
import { winterRoof } from './winter-assets';

type Shape = 'block' | 'round' | 'distantRound' | 'distantCanopy' | 'distantBlock' | 'plushPanel'
  | 'drum' | 'hangarRoof' | 'pine' | 'smooth';
type Stamp = (shape: Shape, x: number, y: number, z: number, w: number, h: number, d: number,
  color: string, yaw?: number, alpha?: number, pitch?: number, roll?: number) => void;
type Part = (shape: Shape, x: number, y: number, z: number, w: number, h: number, d: number,
  color: string, pitch?: number, alpha?: number, roll?: number) => void;

const firTones = ['#3f6c79', '#467b88', '#538796'] as const;
const cedarTones = ['#234d59', '#2d6371', '#387381'] as const;
const batting = ['#bdd8e4', '#d5e9ee', '#e9f3f5'] as const;
const thread = ['#a1c2d4', '#aac9d5', '#bdd6dd'] as const;

/** The same three canopy tiers stay inside the authored silhouette and keep the original
 * reveal gate. Every tier has a contrasting felt backing, lofty batting, and a fold. */
export function stampOutpostFir(draw: Stamp, x: number, y: number, r: number, v: number,
  clear: boolean, cedar: boolean) {
  const tall = cedar ? 1 + v * .063 : .87;
  const colors = cedar ? cedarTones : firTones;
  draw('distantRound', x, y, 1, r * 1.83, 3, r * 1.54, '#9eb8d0');
  draw('drum', x, y, r * .47, r * .38, r * .94, r * .38, '#795448', 0, clear ? .18 : 1);
  if (clear) return;
  for (let i = 0; i < 3; i++) {
    const z = r * (.93 + i * .65) * tall, width = r * (1.95 - i * .43);
    const offset = (i - 1) * r * .06 * (v - 1), yaw = v + .43 * i;
    const side = (i + v) % 2 === 0 ? -1 : 1;
    draw('distantCanopy', x + offset, y, z, width, r * 1.05 * tall, width * .98, colors[i], yaw);
    draw('distantCanopy', x + offset - side * width * .034, y - width * .02,
      z + r * (i === 2 ? .33 : .29) * tall, width * .92,
      r * (i === 2 ? 1.11 : .83) * tall, width * .91, batting[i], yaw);
    // A small snow fold, not a full white belt hiding the tree's green layer.
    draw('distantRound', x + offset + side * width * .25, y + width * .28,
      z + r * .14 * tall, width * .34, r * .19, width * .30, thread[i], yaw);
  }
}

/** Outpost roofs alone get softer stitched snow appliqués. The baseline roof, fade,
 * roof aperture and door geometry are all still supplied by render3d. */
export function stampOutpostRoof(draw: Stamp, floor: Floor, w: number, d: number,
  eaves: number, rise: number) {
  if (floor.roofStyle === 'rounded') {
    // Continuous batting at each end of the hangar. The curve shares the roof profile.
    // Its warmer binding sits between, rather than cutting, the snow and teal canvas.
    const loft = '#e6f0ef', piping = '#adcbd6', seam = '#cfad7d';
    for (const side of [-1, 1]) {
      const y = side * d * .372;
      draw('hangarRoof', 0, y, eaves + rise / 2 + 8, w + 3, rise + 2, d * .231, loft);
      draw('hangarRoof', 0, side * d * .257, eaves + rise / 2 + 6, w + 4, rise + 2, 8, piping);
      for (let i = -4; i <= 4; i++) {
        const u = i * .103, z = eaves + rise * Math.cos(u * Math.PI);
        const tilt = -Math.atan(Math.PI * rise / w * Math.sin(u * Math.PI));
        const reach = 25 + 7 * Math.cos(i * 2.7 + side);
        draw('distantRound', u * w, side * (d * .254 + reach * .10), z + 7,
          w * .119, 14, reach, loft, 0, 1, 0, tilt);
        if (i % 2 !== 0) draw('smooth', u * w - 2, side * d * .238, z + 8,
          10, 2.3, 3, seam, side * .24, 1, 0, tilt);
      }
    }
    // Winged badge: large contrasting backing, soft fabric straps, raised duck face.
    // Keep the pilot visually distinct from the map's interactive markers.
    const z = eaves + rise + 6;
    for (const s of [-1, 1]) {
      draw('plushPanel', s * 80, 0, z - 4, 73, 7, 31, '#c49267', -s * .11);
      draw('plushPanel', s * 81, 0, z - 1, 61, 4, 19, '#ead4a7', -s * .11);
    }
    draw('drum', 0, 0, z, 124, 10, 124, '#b78260');
    draw('drum', 0, 0, z + 5, 115, 9, 115, '#ecd0a0');
    draw('drum', 0, 0, z + 9, 104, 7, 104, '#2c536b');
    draw('distantRound', 0, 3, z + 16, 71, 24, 68, '#edc471');
    draw('distantRound', 0, -19, z + 18, 72, 24, 42, '#a75143');
    draw('distantRound', 0, -39, z + 24, 20, 19, 20, '#e9ebe1');
    draw('plushPanel', 0, -5, z + 27, 75, 5, 10, '#784339');
    for (const s of [-1, 1]) {
      draw('distantRound', s * 17, 5, z + 25, 33, 9, 31, '#edd9af');
      draw('distantRound', s * 17, 5, z + 29, 26, 9, 24, '#284153');
      draw('distantRound', s * 17 - 3, 2, z + 33, 8, 3, 6, '#d6e9e4');
    }
    draw('distantRound', 0, 25, z + 23, 33, 10, 17, '#dd8c49');
    return;
  }

  if (floor.roofStyle === 'flat') {
    // Keep the intact flat-roof identification badge and perimeter caps. Two low
    // snow pockets on the corners break the straight perimeter without concealing it.
    winterRoof(draw, floor, w, d, eaves, rise);
    for (const s of [-1, 1]) {
      draw('distantRound', s * w * .38, s * d * .38, eaves + 19,
        w * .19, 16, d * .21, '#e4f0f1', s * .3);
    }
    return;
  }

  // The roof keeps the radar/chimney props, but its icy blanket now has a padded
  // edging and a visible binding instead of an abrupt solid-white edge.
  const span = w / 2, top = eaves + rise;
  const angle = Math.atan2(rise, span), length = Math.hypot(span, rise);
  for (const side of [-1, 1]) {
    const tilt = -side * angle;
    draw('plushPanel', side * span * .79, 0, top - rise * .79 + 11,
      Math.min(24, length * .15), 7, d * .93, '#8fbdcc', 0, 1, 0, tilt);
    draw('plushPanel', side * span * .80, 0, top - rise * .80 + 14,
      7, 4, d * .94, '#d1e5e9', 0, 1, 0, tilt);
  }
  winterRoof((shape, x, y, z, width, h, depth, color, yaw, alpha, pitch, roll) => {
    // Warm cotton on top; use a quieter, cooler shade for binding and caps.
    const winterWhite = color === '#c9e9ff' ? '#e0edef'
      : color === '#dbf2ff' ? '#ecf4ef'
      : color === '#a1cfeb' ? '#abcbd7' : color;
    draw(shape, x, y, z, width, h, depth, winterWhite, yaw, alpha, pitch, roll);
  }, floor, w, d, eaves, rise);
}

export function stampOutpostProp(kind: string, part: Part, shadow: (w: number, d: number) => void) {
  if (kind === 'ice_beacon') {
    // Navigation and marker behavior are untouched. The non-emissive amber
    // felt window doesn't flash or compete with live combat telegraphs.
    part('drum', 0, 0, 4, 23, 7, 23, '#385f75');
    part('distantRound', 0, 0, 5, 23, 7, 23, '#a8cbdc');
    part('drum', 0, 0, 16, 15, 27, 15, '#719dad');
    part('plushPanel', 0, 0, 37, 22, 23, 22, '#38647a');
    part('plushPanel', 0, 1, 38, 17, 15, 20, '#e7b479');
    part('distantRound', 0, 0, 50, 24, 9, 24, '#87b5c7');
    part('distantRound', 0, -1, 54, 19, 6, 19, '#deeff0');
    return true;
  }
  if (kind !== 'plush_snowman') return false;
  const coal = '#39464e', red = '#aa5149', border = '#d49479';
  shadow(88, 72);
  part('distantRound', 0, 0, 5, 84, 12, 68, '#bdd3e0');
  part('distantRound', 0, 0, 34, 58, 58, 58, '#dae8ec');
  part('distantRound', 0, -1, 70, 43, 42, 42, '#e6eff0');
  part('distantRound', 0, 0, 101, 32, 31, 31, '#edf3f0');
  part('drum', 0, 0, 87, 38, 10, 38, red);
  part('drum', 0, 0, 92, 35, 3, 35, border);
  part('plushPanel', 11, 18, 77, 11, 24, 7, red, 0, 1, -.24);
  part('plushPanel', 14, 19, 66, 11, 4, 6, border, 0, 1, -.24);
  part('distantRound', 17, 17, 84, 10, 10, 9, '#bf6d5b');
  part('drum', 0, 0, 115, 35, 6, 35, '#274858');
  part('drum', 0, -1, 124, 24, 15, 24, '#406270');
  part('drum', 0, -1, 119, 25, 4, 25, '#cd936d');
  part('distantRound', -2, -1, 133, 14, 10, 14, '#afcbd5');
  part('distantRound', 0, 16, 100, 11, 7, 14, '#d99b67');
  for (const side of [-1, 1]) {
    part('distantRound', side * 7, 13, 106, 5, 5, 5, coal);
    part('distantRound', side * 10, 13, 99, 8, 4, 5, '#dbab9e');
    part('smooth', side * 29, 0, 76, 25, 5, 5, '#795c4b', 0, 1, side * .43);
    part('smooth', side * 36, 0, 85, 11, 4, 4, '#8f6f55', 0, 1, side * 1.1);
  }
  for (const z of [65, 76]) {
    part('distantRound', 0, 21, z, 7, 6, 6, '#4c6069');
    part('smooth', 0, 24, z, 3, 2, 1, '#d6c0a3', 0, 1, -.4);
  }
  return true;
}

