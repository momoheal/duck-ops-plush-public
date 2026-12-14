import type { EnemyType } from './data';

type CuePart = (shape: 'block' | 'smooth' | 'crown' | 'drum', x: number, y: number, z: number, w: number, h: number, d: number, color: string, yaw: number, alpha: number) => void;
type Stitch = readonly [Parameters<CuePart>[0], number, number, number, number, number, string, string];
const SEAM: Partial<Record<EnemyType, Stitch>> = {
  frostMarshal: ['crown', 16, 9, 8, 7, 1.10, '#a6e5f4', '#e9feff'],
  duckKing: ['drum', 16, 9, 4, 9, 0, '#c78c45', '#ffe3a5'],
  foundryBoss: ['smooth', 14, 12, 5, 5, .45, '#e35632', '#ffc175'],
  broodQueen: ['smooth', 12, 15, 4, 9, .55, '#8cad65', '#d7ec9c'],
  harborBoss: ['block', 14, 13, 3, 4, .32, '#7ea2ad', '#caf2ef'],
  blackSail: ['smooth', 16, 12, 5, 5, .62, '#48b0c8', '#acf1ef'],
  ironGuard: ['block', 12, 12, 3, 7, 0, '#cb7649', '#fbb495'],
  harvest: ['crown', 14, 9, 6, 9, .8, '#cea858', '#ffdda1'],
  goose: ['block', 12, 13, 4, 5, .36, '#a6a376', '#e5dbab'],
  teddyBear: ['smooth', 12, 13, 4, 8, .58, '#d37c88', '#ffc9ca'],
  flameAce: ['crown', 14, 9, 7, 7, .75, '#f26e48', '#ffbf79'],
  radarWarden: ['block', 16, 15, 3, 3, .22, '#66aecb', '#bbf2f6'],
  pharaohFalcon: ['block', 12, 11, 4, 8, .85, '#ca965a', '#ffdea6'],
};
const FALLBACK: Stitch = ['smooth', 12, 12, 4, 6, .48, '#afadc1', '#e1d9e8'];

/** Decorative stitches inside the exact, separately rendered danger boundary. */
export function stampWarningSeam(
  stamp: CuePart, type: EnemyType, x: number, y: number, radius: number,
  progress: number, alpha: number, variation = 0,
): void {
  if (!(radius > 0 && alpha > 0)) return;
  const [shape, n, w, h, d, slant, mid, tip] = SEAM[type] ?? FALLBACK;
  const capScale = Math.min(1, radius / 74);
  const r = radius - Math.min(radius*.14, 10);
  for (let i = 0; i < n; i++) {
    const a = i * 2 * Math.PI / n;
    const emphasis = i % 4 === (variation % 4);
    const local = Math.max(0, Math.min(1, progress));
    stamp(shape, x+Math.cos(a)*r, y+Math.sin(a)*r, 4+h*capScale*.5,
      w*capScale*(emphasis ? 1.14 : 1), h*capScale, d*capScale,
      emphasis ? tip : mid, a+Math.PI/2 + (i%2 ? -slant : slant),
      alpha*(emphasis ? .76+.22*local : .48+.28*local));
  }
}
