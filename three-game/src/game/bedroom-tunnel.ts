/**
 * Decoration for the existing bedroom extraction zones. The game still owns
 * the radius, hold time and success. A hoop lives beyond the foot circle so
 * a player waiting inside stays readable from the normal overhead camera.
 */
export type PortalShape = 'originHoop' | 'originDisc' | 'plushBlock' | 'round' | 'ring' | 'crown';

type Stamp = (shape: PortalShape, x: number, y: number, z: number, w: number, h: number, d: number,
  color: string, angle?: number, alpha?: number, pitch?: number, roll?: number) => void;
type Glow = (shape: PortalShape, x: number, y: number, z: number, w: number, h: number, d: number,
  color: string, angle?: number, alpha?: number) => void;

const TAU = Math.PI * 2;
const themes = [
  { frame:'#1d6675', satin:'#3baeb4', light:'#affbf0', shade:'#25445e', thread:'#ffdd99', core:'#77eefc' },
  { frame:'#526180', satin:'#9385b4', light:'#e4ddff', shade:'#343951', thread:'#ffdb8a', core:'#adcaff' },
] as const;

export function stampBedroomTunnel(stamp: Stamp, glow: Glow, x: number, y: number, r: number,
  id: string, t: number, progress: number, returnHome = false) {
  // The same starlight thread comes back through a warmer royal frame.
  const c = returnHome
    ? { frame:'#684c53',satin:'#a97d56',light:'#fff0c2',shade:'#183c58',thread:'#ffd780',core:'#81dcff' }
    : themes[id === 'B' ? 1 : 0];
  const cy = y + 45, high = 65;
  const s = r / 59, phase = t * 1.6 + (id === 'B' ? .75 : 0);
  const vz = (v: number) => v * s;
  const yFront = cy + vz(4);
  const w = vz(127), h = vz(128);
  const engaged = Math.min(1, Math.max(0, progress));
  // Exact gameplay radius, without drawing an enormous beam in the room.
  stamp('ring', x, y, 1.5, r * 2, 6, r * 2, c.light);
  glow('round', x, y, 1.15, r * 1.65, 1, r * 1.65, c.core, 0, .17 + .25 * engaged);
  // Short cloth feet and a thin front lip make the glowing centre read as real depth.
  for (const side of [-1, 1]) {
    stamp('plushBlock', x + side * vz(46), cy - vz(4), vz(10), vz(28), vz(20), vz(33), c.shade);
    stamp('plushBlock', x + side * vz(46), cy - vz(7), vz(19), vz(25), vz(4), vz(29), c.thread);
  }
  stamp('originHoop', x, cy, vz(high), w, h, vz(55), c.frame);
  stamp('originHoop', x, yFront, vz(high), w * .94, h * .94, vz(29), c.satin);
  // The cap's gold star is the shared visual cue at both ends of the journey.
  const emblemZ = vz(high+64);
  stamp('crown', x, yFront+vz(5), emblemZ, vz(17), vz(17), vz(12), c.thread, .22);
  glow('round', x, yFront+vz(6), emblemZ, vz(8), vz(8), vz(4), c.light, 0, .25+.22*engaged);
  // A midnight aperture behind the ribbon. Do not stack white additive disks.
  stamp('originDisc', x, cy-vz(8), vz(high), w*.79, h*.79, vz(1.3), c.shade, 0, .875);
  for (let i = 0; i < 2; i++) {
    const lap = (phase * .21 + i / 2) % 1, taper = .78 - lap * .53;
    glow('originHoop', x, cy-vz(6), vz(high + 2 - lap * 7), w*taper, h*taper, vz(8), c.core, 0,
      (.22 + engaged * .22) * (1 - lap * .6));
  }
  for (let strip = 0; strip < 2; strip++) {
    for (let i = 1; i < 11; i++) {
      const p = i / 10, a = phase + p * 4.7 + strip * Math.PI;
      const rr = vz(9 + 34 * p), size = vz(2.3 + 2.2 * p);
      glow('round', x + Math.cos(a)*rr, cy-vz(4), vz(high) + Math.sin(a)*rr,
        size * 1.23, size, vz(2.8), strip ? c.core : c.light, a, .36 + .2*engaged);
    }
  }
  glow('round', x, cy-vz(5), vz(high), vz(14+6*engaged),vz(14+6*engaged),vz(2.7), c.light, 0, .34+.21*engaged);
  // Short lines following the seam, grouped into two yarn colours.
  for (let i = 0; i < 18; i++) {
    const a = i * TAU / 18;
    const px = x + Math.cos(a) * w * .43, pz = vz(high) + Math.sin(a) * h * .43;
    stamp('plushBlock', px, yFront + vz(4), pz, vz(9), vz(2.7), vz(3.5),
      i % 3 ? c.light : c.thread, 0, 1, 0, a + Math.PI / 2);
  }
  // A small set of visible stitching motes drifts into the tunnel as it opens.
  for (let i = 0; i < 8; i++) {
    const p = (phase * (.18 + engaged * .55) + i * .139) % 1;
    const a = i * 2.4 + p * 2.9, rr = vz((.75 - .5 * p) * (i % 2 ? 48 : 35));
    glow(i % 3 ? 'round' : 'crown', x + Math.cos(a) * rr, cy - vz(6 + 28*p),
      vz(high + 7) + Math.sin(a) * rr, vz(3.3), vz(4.8), vz(2.8),
      i % 2 ? c.light : c.thread, a, (.65 + .24 * engaged) * (1 - p * .5));
  }
}

