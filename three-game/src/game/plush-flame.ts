import type { FireZone } from './game';

// A quilt of overlapping flame ribbons. Both renderers sample the same baked, seamlessly
// looping artwork; no per-frame canvas uploads, light sources, or simulation particles.
export const tile = 192, columns = 5, hearth = columns * columns - 1;
const half = tile / 2, rim = 84, turn = Math.PI * 2;
const reduced = typeof window === 'undefined' ? undefined : window.matchMedia?.('(prefers-reduced-motion: reduce)');
type Ink = CanvasRenderingContext2D;
type Brush = (frame: number, x: number, y: number, w: number, h: number, alpha: number, mirror: boolean) => void;
let sheet: HTMLCanvasElement | undefined;

function paintHearth(c: Ink) {
  // The thin honey-coloured piping, not the diffuse bloom, lies exactly on the gameplay radius.
  c.translate(half, half);
  const bed = c.createRadialGradient(0, 0, 0, 0, 0, half);
  bed.addColorStop(0, '#ffb43bed');
  bed.addColorStop(.50, '#fe6826cf');
  bed.addColorStop(.75, '#c7401da9');
  bed.addColorStop(.865, '#8c3119b2');
  bed.addColorStop(.883, '#ff762857');
  bed.addColorStop(.99, '#ff8d1400');
  c.fillStyle = bed;
  c.fillRect(-half, -half, tile, tile);
  c.beginPath(); c.arc(0, 0, rim, 0, turn);
  c.lineWidth = 3.5; c.strokeStyle = '#d75124df'; c.stroke();
  c.lineWidth = 1.35; c.strokeStyle = '#ffdc7d'; c.stroke();
  c.beginPath(); c.arc(0, 0, rim - 4, 0, turn);
  c.setLineDash([3.8, 4.5]); c.lineCap = 'round';
  c.strokeStyle = '#ffb459bc'; c.stroke();
}

function paintRibbon(c: Ink, phase: number) {
  const wave = Math.sin(phase), gust = Math.sin(phase + 1.6);
  const curl = Math.sin(phase * 2 + .9), roll = Math.cos(phase * 2 - .3);
  const crownX = 106 + 18 * gust + 6 * curl, crownY = 33 + 12 * wave + 6 * roll;
  const bend = 12 * Math.sin(phase - .6);
  const left = 83 + 17 * gust, right = 87 - 13 * wave + 6 * curl;

  const halo = c.createRadialGradient(96, 110, 20, 96, 110, 91);
  halo.addColorStop(0, '#ff9424b0'); halo.addColorStop(.68, '#ff782346'); halo.addColorStop(1, '#ff792100');
  c.fillStyle = halo; c.fillRect(0, 0, tile, tile);

  // Joined lobes, a shoulder that rolls back into the flame and an off-axis folded crest.
  c.beginPath();
  c.moveTo(18, 138);
  c.bezierCurveTo(9, 117, 38 + bend, left + 24, 30 + bend, left + 5);
  c.bezierCurveTo(26 + bend, left - 4, 48 + bend, left + 5, 57, 114);
  c.bezierCurveTo(66, 123, 63, 102, 61 + bend, 91);
  c.bezierCurveTo(56 + bend, 64, crownX - 25, crownY + 8, crownX + 1, crownY);
  c.bezierCurveTo(crownX + 13, crownY - 4, crownX - 12, crownY + 15, crownX + 3, crownY + 36);
  c.bezierCurveTo(crownX + 24, crownY + 58, 125, 101, 125 + bend, 108);
  c.bezierCurveTo(134 + bend, 116, 151, right + 11, 147 - bend, right - 1);
  c.bezierCurveTo(146 - bend, right - 11, 177, 103, 173, 131);
  c.bezierCurveTo(169, 161, 134, 168, 99, 170);
  c.bezierCurveTo(56, 169, 29, 164, 18, 138);
  const skin = c.createLinearGradient(0, 17, 0, 172);
  skin.addColorStop(0, '#ff8a3568'); skin.addColorStop(.32, '#ff5223cf');
  skin.addColorStop(.65, '#ff5421f5'); skin.addColorStop(.85, '#ff932dc9'); skin.addColorStop(1, '#ff802600');
  c.fillStyle = skin; c.fill();

  c.beginPath(); c.moveTo(33, 137);
  c.bezierCurveTo(27, 128, 50 + bend, 123, 42 + bend, 109);
  c.bezierCurveTo(57 + bend, 113, 57, 140, 74, 119);
  c.bezierCurveTo(86, 98, 58 + bend, 86, crownX - 8, crownY + 20);
  c.bezierCurveTo(crownX - 21, crownY + 55, 129 + bend, 85, 116, 119);
  c.bezierCurveTo(110, 136, 145, 123, 151, 101 + roll * 9);
  c.bezierCurveTo(175, 146, 126, 163, 94, 165);
  c.bezierCurveTo(70, 166, 42, 161, 33, 137);
  const honey = c.createLinearGradient(0, 43, 0, 166);
  honey.addColorStop(0, '#ffb63198'); honey.addColorStop(.68, '#ffb425ff');
  honey.addColorStop(.9, '#ffde50ee'); honey.addColorStop(1, '#ffc73900');
  c.fillStyle = honey; c.fill();

  c.beginPath(); c.moveTo(54, 143);
  c.bezierCurveTo(55, 126, 73, 145, 88 + bend * .5, 118 + 8 * gust);
  c.bezierCurveTo(94 + bend * .5, 107, 84 + bend, 102, 90 + bend, 88 + 14 * wave);
  c.bezierCurveTo(116, 110, 99, 143, 127, 132);
  c.bezierCurveTo(147, 122, 139, 153, 108, 159);
  c.bezierCurveTo(91, 163, 58, 158, 54, 143);
  const core = c.createLinearGradient(0, 86, 0, 163);
  core.addColorStop(0, '#ffec8380'); core.addColorStop(.55, '#fff3a6');
  core.addColorStop(.82, '#fffbd9'); core.addColorStop(1, '#fff4ac00');
  c.fillStyle = core; c.fill();

  for (let j = 0; j < 7; j++) {
    const rise = (phase / turn + j * .618) % 1;
    const x = 23 + (j * 43) % 143 + 10 * Math.sin(phase + j);
    const y = 130 - rise * (112 - j % 3 * 12);
    c.globalAlpha = Math.sin(Math.PI * rise);
    c.fillStyle = j % 2 ? '#fff5ae' : '#ffc037';
    c.beginPath(); c.ellipse(x, y, 1.6 + j % 2, 4.8 - rise, .4 * Math.sin(phase + j), 0, turn); c.fill();
  }
}

export function flameSheet() {
  if (sheet) return sheet;
  sheet = document.createElement('canvas');
  sheet.width = sheet.height = tile * columns;
  const c = sheet.getContext('2d')!;
  for (let i = 0; i <= hearth; i++) {
    c.save();
    c.translate((i % columns) * tile, Math.floor(i / columns) * tile);
    c.beginPath(); c.rect(0, 0, tile, tile); c.clip();
    if (i === hearth) paintHearth(c);
    else paintRibbon(c, i * turn / hearth);
    c.restore();
  }
  return sheet;
}

// Position, size, frame offset. Uneven lengths and staggered phases keep the fire from
// pulsing in unison. Layers are painted far to near, with the tallest tongue off-centre.
const folds = [
  [-.26, -.26, 1.24, .93, 4],
  [.42, -.09, 1.02, .84, 15],
  [-.52, .20, .89, .72, 10],
  [.04, .26, 1.19, 1.17, 1],
  [.28, .62, .99, .57, 18],
  [-.29, .65, .85, .49, 8],
];
const simpleFolds = [[.12, -.09, 1.66, 1.04, 3], [-.18, .53, 1.30, .76, 15]];

export function isBurn(f: FireZone, mapId: string) {
  return !f.cotton && !f.gel && !f.sunlight && !(f.hostile && mapId === 'hatchery');
}

export function drawBurn(f: FireZone, light: boolean, brush: Brush) {
  const fade = Math.max(0, Math.min(1, (f.dur - f.t) / .64));
  if (!fade) return;
  const diameter = f.r * tile / rim;
  brush(hearth, f.x, f.y, diameter, diameter, Math.min(1, fade * 2), false);
  const still = reduced?.matches;
  const layers = still || light ? simpleFolds : folds;
  const time = still ? 0 : f.t;
  const seed = f.x * .027 + f.y * .091;
  const swell = still ? 1 : .48 + .52 * (1 - (1 - Math.min(1, time / .24)) ** 3);
  for (let i = 0; i < layers.length; i++) {
    const [x,y,w,h,offset] = layers[i];
    const phase = seed + time * (light ? 14 : 21) + offset;
    const frame = (Math.floor(phase) % hearth + hearth) % hearth;
    const stretch = .95 + .10 * Math.sin(time * 4.4 + seed + offset);
    brush(frame, f.x + x * f.r, f.y + y * f.r, w * f.r,
      h * f.r * stretch * swell * (.45 + .55 * fade), fade * .94, !!(i % 2));
  }
}

export function paintBurn(ctx: Ink, f: FireZone, light: boolean) {
  const atlas = flameSheet();
  drawBurn(f, light, (i,x,y,w,h,alpha,mirror) => {
    ctx.save(); ctx.translate(x,y);
    ctx.globalAlpha *= alpha;
    if (mirror) ctx.scale(-1,1);
    ctx.drawImage(atlas, (i % columns) * tile, Math.floor(i / columns) * tile, tile, tile,
      -w / 2, i === hearth ? -h / 2 : -h * .84, w, h);
    ctx.restore();
  });
}
