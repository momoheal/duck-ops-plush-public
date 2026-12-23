import { Color, SRGBColorSpace } from 'three';
import type { Tree } from './map';
import { PLUSH_TREE } from './style-plush';

type TreeStamp = (shape: 'treeBark' | 'distantCanopy',
  x: number, y: number, z: number, w: number, h: number, d: number,
  color: string, yaw?: number, alpha?: number) => void;

// Prepare tint pairs once. Canvas/gameplay never consults these display-only colors.
function tone(color: string, change: number) {
  const c = new Color().setStyle(color, SRGBColorSpace);
  c.multiplyScalar(change);
  return '#' + c.getHexString(SRGBColorSpace);
}
const palettes = Object.fromEntries(Object.entries(PLUSH_TREE).map(([key, p]) => [key, {
  lower: tone(p.canopy, .83),
  alternate: tone(p.canopy, .94),
  upper: p.canopyLight,
  shoulder: tone(p.canopyLight, .84),
  trunk: p.trunk,
}]));

/** A broad shaded pad under a smaller light-catching cap. Three separate rounded
 * sewn cushions only at useful screen sizes; all share the existing canopy batch. */
export function stampLayeredTree(draw: TreeStamp, { x, y, r, v }: Tree, biome: string, hidden: boolean, zoom: number) {
  const p = palettes[biome] ?? palettes.island;
  draw('treeBark', x, y, r * .86, r * .62, r * 1.72, r * .62, p.trunk, v, hidden ? .18 : 1);
  if (hidden) return;
  const a = v * 1.74 + x * .021 + y * .013;
  const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
  draw('distantCanopy', x - dx*.05, y - dy*.05, r*1.94, r*2.29, r*1.81, r*2.20,
    v % 2 > 1 ? p.alternate : p.lower, a);
  draw('distantCanopy', x + dx*.20, y + dy*.20, r*2.79, r*1.76, r*1.78, r*1.63, p.upper, a+.31);
  if (r * zoom > 30) {
    draw('distantCanopy', x - dx*.59, y - dy*.59, r*2.30, r*1.26, r*1.42, r*1.16, p.shoulder, a-.42);
  }
}
