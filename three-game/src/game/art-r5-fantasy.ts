// R5 landscape ornaments. Only rendering: no physics, map layout or active portal logic.
import type { SceneryProp } from './map';

type Shape = 'block' | 'smooth' | 'round' | 'drum' | 'mushroomDome' |
  'fountainBowl' | 'flutedColumn' | 'plushPanel' | 'ring' | 'crown' | 'bud';
type Part = (shape: Shape, x: number, y: number, z: number, w: number, h: number, d: number,
  color: string, pitch?: number, opacity?: number, roll?: number) => void;
type Shadow = (w: number, d: number) => void;

const MUSHROOM_SPOTS = [
  [-22, 12, 14], [19, 14, 15], [-13, -14, 10],
  [0, 23, 10], [23, -12, 12],
] as const;
// Invert the upper profile of the renderer's mushroomDome to seat each applique.
const CAP_PROFILE = [[.50, -.28], [.43, .12], [.27, .41], [0, .5]] as const;
function capSurface(x: number, y: number): number {
  const radius = Math.hypot(x / 92, y / 80);
  for (let i = 1; i < CAP_PROFILE.length; i++) {
    const [r0, h0] = CAP_PROFILE[i - 1], [r1, h1] = CAP_PROFILE[i];
    if (radius >= r1) return 77 + 52 * (h0 + (h1 - h0) * (r0 - radius) / (r0 - r1));
  }
  return 103;
}
const capPatches = MUSHROOM_SPOTS.map(([x,y,w]) => ({
  x,y,w,z:capSurface(x,y),
  pitch: Math.atan((capSurface(x,y-1)-capSurface(x,y+1))*.5),
  roll: Math.atan((capSurface(x+1,y)-capSurface(x-1,y))*.5),
}));

function mushroomHouse(p: Part, shadow: Shadow, small: boolean) {
  shadow(92, 80);
  const cap = small ? '#ad4c62' : '#b95448', binding = small ? '#73384a' : '#86392f';
  p('smooth', 0, 0, 5, 84, 10, 72, '#c6a77e');
  p('drum', 0, 0, 31, 56, 44, 52, '#eddbb7');
  p('drum', 0, 0, 52, 64, 8, 58, '#d8b78d');
  p('round', 0, 0, 63, 94, 23, 82, binding);
  p('mushroomDome', 0, 0, 77, 92, 52, 80, cap);
  // Soft facing tape below the scalloped brim. The trim is inside the old silhouette.
  p('round', 0, 29, 62, 60, 8, 17, '#d98d75');
  for (const x of [-20,-10,0,10,20]) {
    const y = 36 - Math.abs(x) * .13;
    p('bud', x, y, 64, 4.6, 1.6, 2.5, '#f2cbb1');
  }
  for (const {x,y,w,z,pitch,roll} of capPatches) {
    // A few pale, coarse wool labels rather than white balls floating above the cap.
    p('round', x, y, z-.9, w, 3.8, w*.71, '#f1d6ab', pitch, 1, roll);
  }
  p('drum', 0, -4, 104, 18, 18, 19, '#d9b58d');
  p('drum', 0, -4, 114, 23, 5, 24, '#8f5e59');
  p('plushPanel', 7, 24, 21, 22, 31, 8, '#a37b50');
  p('round', 7, 28, 34, 22, 16, 4, '#a37b50');
  p('plushPanel', 7, 28, 21, 16, 27, 5, '#745044');
  p('bud', 11.5, 32, 19, 4, 4, 3, '#e4bc73');
  p('round', -15, 22, 33, 15, 15, 9, '#a88465');
  p('round', -15, 25, 33, 11.5, 11.5, 6, '#638a83');
  p('block', -15, 28, 33, 1.4, 8.5, 1.6, '#ead5a9');
  p('block', -15, 28, 33, 8.5, 1.4, 1.6, '#ead5a9');
  p('plushPanel', 7, 32, 3, 26, 6, 14, '#a88b7c');
}

const MARKET_WARM = { shade: '#9c5445', piping: '#743f3b', first: '#ca7055', second: '#ecc88e' } as const;
const MARKET_COOL = { shade: '#527774', piping: '#385955', first: '#759a8f', second: '#edd0a1' } as const;
const TENT_SUPPORTS = [[-52,-25],[-52,25],[52,-25],[52,25]] as const;
const OA_JARS = [[-33,'#c77a46'],[-11,'#d4a45d'],[11,'#8d9a64'],[33,'#c78465']] as const;
function souk(p: Part, cool: boolean) {
  const c = cool ? MARKET_COOL : MARKET_WARM;
  p('plushPanel', 0, 0, 43, 124, 7.5, 67, c.shade);
  for (let band = 0; band < 7; band++) {
    const x = (band - 3) * 16.1;
    const fabric = band % 2 ? c.first : c.second;
    p('plushPanel', x, -1, 46, 16, 5.5, 64, fabric);
    // Low rounded scallops at the edge do not extend beyond the old roof footprint.
    p('round', x, 31, 41, 15, 9.5, 6.4, fabric);
  }
  p('plushPanel', 0, 27.5, 45.9, 119, 1.8, 3, c.piping);
  for (const [x,y] of TENT_SUPPORTS) {
    p('drum', x,y,20,5,40,5,'#755346');
    p('drum', x,y,29,8,3.5,8,y>0 ? '#d9ad73' : '#98674a');
  }
  p('plushPanel', 0, 11, 18, 96, 7, 32, '#986c55');
  p('plushPanel', 0, 25, 18.5, 91, 3, 4, '#d3a174');
  for (const [x,color] of OA_JARS) {
    p('round', x, 13, 28, 15, 17, 15, color);
    p('drum', x, 13, 35.5, 8, 3.5, 8, '#ecd3a0');
  }
  p('plushPanel', -25, -14, 3, 44, 5, 19, cool ? '#a56766' : '#708d82');
}

const FOUNTAIN_ANGLES = [0,1,2,3].map(i => {
  const angle = Math.PI / 4 + i * Math.PI / 2;
  return [Math.cos(angle), Math.sin(angle)] as const;
});
const FOUNTAIN_TICKS = [-48,-36,-24,-12,0,12,24,36,48].map(x =>
  [x, 52*Math.sqrt(1-(x/66)**2)] as const);

function crownFountain(p: Part, shadow: Shadow, time: number) {
  shadow(176, 140);
  const stone = '#e5d2ad', stoneDark = '#a38a67', stoneMid = '#caba98';
  const water = '#4a9fa3', waterLight = '#7cc0be', jet = '#c6ebe4', drop = '#d7f1ec';
  const gold = '#f2c144', goldLight = '#ffe07a', goldDark = '#c88f2a', beak = '#d9792b', eye = '#4a3520';
  p('drum', 0, 0, 2, 176, 4, 140, stoneDark);
  p('drum', 0, 0, 5.5, 168, 3, 132, '#657b6b');
  p('drum', 0, 0, 8, 152, 5, 118, stoneMid);
  p('fountainBowl', 0, 0, 16, 150, 14, 116, stone);
  p('drum', 0, 0, 21.5, 134, 1.2, 100, water);
  p('drum', 0, 0, 22.3, 118, .8, 84, waterLight);
  p('ring', 0, 0, 23.15, 143, 5, 109, '#b19161');
  for (const [x,y] of FOUNTAIN_TICKS) p('bud', x, y, 23, 4.7, 1.8, 2.6, '#f6e0b6');
  p('flutedColumn', 0, 0, 31, 34, 20, 34, stoneMid);
  p('fountainBowl', 0, 0, 43, 74, 14, 74, stone);
  p('drum', 0, 0, 48.5, 66, 1, 66, water);
  p('ring', 0, 0, 50.1, 70, 4, 70, '#b19161');
  p('flutedColumn', 0, 0, 55, 22, 12, 22, stoneMid);
  p('drum', 0, 0, 63, 56, 8, 48, stoneDark);
  // Preserve the crowned duck's silhouette and facing; water stays fully animated.
  p('round', 0, -12, 82, 72, 44, 70, gold);
  for (const side of [-1,1]) {
    p('round', side * 30, -8, 86, 16, 26, 34, goldLight);
    p('round', side * 16, 22, 66, 16, 6, 14, goldDark);
    p('round', side * 14, 43, 111, 4.6, 4.8, 4.6, eye);
  }
  p('round', 0, -40, 90, 24, 20, 18, goldDark);
  p('round', 0, 30, 106, 36, 34, 32, goldLight);
  p('round', 0, 48, 100, 22, 8, 16, beak);
  p('drum', 0, 30, 125, 28, 6, 25, '#b8862b');
  p('drum', 0, 30, 128, 26, 3, 23, gold);
  for (const x of [-9,0,9]) p('crown', x, 30, x ? 133 : 136, 11, x ? 13 : 18, 11, goldLight);
  p('crown', 0, 42, 129, 6, 7, 4, '#c0483f');
  const cycle = time * 1.3;
  for (let i = 0; i < FOUNTAIN_ANGLES.length; i++) {
    const [cx,sy] = FOUNTAIN_ANGLES[i], dx = cx * 32, dy = sy * 32;
    p('drum', dx, dy, 35, 3.2, 25, 3.2, jet, 0, .55);
    const ripple = (cycle * .48 + i / 4) % 1;
    p('ring', dx, dy, 22.8, 6 + ripple * 20, 1.4, 6 + ripple * 20, '#cbede4', 0, (1 - ripple) * .8);
    const phase = (cycle + i / 4) % 1;
    p('round', cx * (30 + phase * 14), sy * (30 + phase * 14),
      50 - 26 * phase + 40 * phase * (1 - phase), 3, 6, 3, drop);
  }
}

export function drawFantasyProp(map: string, prop: SceneryProp, part: Part, shadow: Shadow, time: number): boolean {
  if (map === 'hatchery' && prop.kind === 'plush_mushroom_house') {
    mushroomHouse(part, shadow, prop.scale < .9); return true;
  }
  if (map === 'desert' && prop.kind === 'desert_market') {
    souk(part, prop.x > 700 && prop.x < 1200); return true;
  }
  if (map === 'mausoleum' && prop.kind === 'golden_duck_fountain') {
    crownFountain(part, shadow, time); return true;
  }
  return false;
}
