/**
 * R12 — low-profile felt extraction markers. A real scene-only layer: only
 * active exits already supplied by Game may be decorated, no reward or match
 * state is changed, and the existing gameplay radius rings/pulse/HUD remain.
 */
type Shape = 'ring' | 'plushPanel' | 'round';
type Stamp = (shape: Shape, x: number, y: number, z: number,
  w: number, h: number, d: number, color: string, angle?: number, alpha?: number) => void;
type Weave = readonly [cloth: string, braid: string, accent: string];

const swatches: Readonly<Record<string, Weave>> = {
  bedroom:    ['#453b68', '#bcaad6', '#8de5e1'], // night toy-room / wool stars
  mausoleum:  ['#493a59', '#dcc393', '#9cbde2'], // royal return-home hoop
  island:     ['#416050', '#d8c69a', '#8ec6ae'], // market canvas
  harbor:     ['#344f54', '#d0bd90', '#8cc8c3'], // sail bag
  foundry:    ['#544540', '#d8b48d', '#c0a982'], // leather apron
  hatchery:   ['#4b435a', '#d2b9c0', '#89bb9e'], // violet + rose thread
  outpost:    ['#4b6375', '#dddde0', '#a3ceeb'], // ice-blue snowsuit
  airbase:    ['#3d5553', '#c4cbb1', '#88b8b0'], // canvas cover
  desert:     ['#785745', '#e8c593', '#83c1ae'], // ochre tapestry
  skerries:   ['#315b65', '#e5cda2', '#98cbba'], // coast rope
  spool:      ['#5a5f43', '#e1c999', '#a8bd86'], // field cushion
  playland:   ['#654a71', '#e7c8b8', '#e1b3cc'], // carnival felt
};
const fallback = swatches.island;
const mint = '#a6e8c0';
const activatedCloth = '#365f55';

// Unit tangent stitches on the semicircles, leaving top and bottom clear
// where the map name and small homeward patch need visual hierarchy.
const stitchAngles = [-2.72, -2.19, -1.00, -.41, .45, 1.02, 2.12, 2.70].map(
  t => ({u: Math.cos(t), v: Math.sin(t), turn: t + Math.PI * .5}),
);
const clampProgress = (n: number) => !Number.isFinite(n) ? 0 : Math.min(1, Math.max(0, n));

export function stampExtractionR12(stamp: Stamp, mapId: string, x: number, y: number, r: number,
  active: boolean, progress: number, threadgate: boolean, onHelipad = false) {
  if (r <= 0 || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(r)) return;
  const [base, thread, accent] = Object.prototype.hasOwnProperty.call(swatches, mapId) ? swatches[mapId] : fallback;
  const live = active ? clampProgress(progress) : 0;
  const cloth = active ? activatedCloth : base;
  const hem = active ? mint : thread;
  if (threadgate) {
    // Original narrative portal continues to own the centre, frame, glows,
    // foot circle, and animation. Add two small stitched floor cartouches.
    for (const side of [-1, 1]) {
      const px = x + side * r * .59, py = y + r * .16;
      stamp('plushPanel', px, py, .32, r*.27, .55, r*.19, cloth);
      stamp('plushPanel', px, py, .65, r*.14, .16, r*.046, hem);
      stamp('round', px, py, .82, r*.069, .20, r*.069, live > .66 ? mint : accent);
    }
    return;
  }
  // Stitching stays inside, and below, the exact bright gameplay boundary.
  // A circle of highlights is deliberately avoided so decoration can't be
  // confused with the moving success meter/projection.
  for (const {u,v,turn} of stitchAngles) {
    stamp('plushPanel', x+u*r*.82, y+v*r*.82, .60, r*.105, .28, r*.024, hem, turn);
  }
  // On helipad extraction zones, leave the painted "H" marking completely unobstructed.
  if (onHelipad) return;
  const py = y + r * .37;
  stamp('plushPanel', x, py, .37, r*.53, .62, r*.224, cloth);
  stamp('plushPanel', x, py, .68, r*.476, .16, r*.176, thread);
  stamp('plushPanel', x, py, .80, r*.435, .13, r*.139, cloth);
  // A simple stitched "homeward" chevron; not a movement arrow or objective
  // text. Points stay in the small hem and do not pulse independently.
  for (const side of [-1, 1]) {
    stamp('plushPanel', x + side*r*.067, py+r*.006, .94, r*.162, .15, r*.033,
      live > .66 ? mint : accent, side * .34);
  }
  stamp('round', x, py-r*.026, .96, r*.05, .15, r*.05, hem);
}
