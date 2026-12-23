/** Map-exclusive set dressing for Foundry, Outpost, and Airbase.
 * Only render stamps: authored footprints, interactions and collision stay in map.ts. */
type Shape = 'block' | 'drum' | 'horizontalDrum' | 'round' | 'plushPanel';
type Part = (shape: Shape, dx: number, dy: number, z: number, w: number, h: number, d: number,
  color: string, pitch?: number, opacity?: number, roll?: number) => void;
type Shadow = (w: number, d: number) => void;

const SIDES = [-1, 1] as const;
const GEAR_ROWS = [
  { x: -17, z: 37, r: 20, teeth: 10, ratio: 1, phase: 0, felt: '#ba6d48', welt: '#d49362' },
  { x: 13, z: 58, r: 15, teeth: 8, ratio: -1.25, phase: 3.36, felt: '#668985', welt: '#99b4a1' },
  { x: 30, z: 38, r: 10, teeth: 6, ratio: 1.667, phase: 2.276, felt: '#a67a57', welt: '#d3a775' },
] as const;
// Precompute each tooth's evenly spaced unit circle. Per gear, one sin/cos rotates
// those vectors; every tooth retains the original angular speed and kickoff phase.
const TEETH = GEAR_ROWS.map(g => Array.from({length:g.teeth}, (_, i) => {
  const a = i * Math.PI * 2 / g.teeth;
  return {a, c:Math.cos(a), s:Math.sin(a)};
}));

function gearDisplay(part: Part, shadow: Shadow, t: number) {
  shadow(90, 40);
  part('block',0,0,5,84,10,30,'#644d42');
  part('block',0,0,11,76,4,24,'#46736c');
  part('block',0,14,7,71,3,2,'#b78967');
  for (let n = 0; n < GEAR_ROWS.length; n++) {
    const g = GEAR_ROWS[n], {x,z,r,felt,welt} = g;
    part('block',x,-9,(13+z)/2,7,z-13,6,'#565857');
    part('horizontalDrum',x,0,z,2*r,2*r,9,felt);
    part('horizontalDrum',x,.3,z,1.70*r,1.70*r,10,welt);
    part('horizontalDrum',x,1.3,z,1.48*r,1.48*r,9,'#59534d');
    part('horizontalDrum',x,2.7,z,.66*r,.66*r,7.6,'#d7b477');
    part('round',x,5.9,z,.28*r,.28*r,1.4,'#65554b');
    const spin = t*.8*g.ratio + g.phase, c = Math.cos(spin), s = Math.sin(spin);
    for (const edge of TEETH[n]) {
      part('block',x+(edge.c*c-edge.s*s)*r*1.06,0,z+(edge.s*c+edge.c*s)*r*1.06,
        r*.36,r*.3,9,felt,0,1,spin+edge.a);
    }
  }
}

const BELT_TONES = ['#79978b','#66897e','#86a092'] as const;
function textileBelt(part: Part, shadow: Shadow) {
  shadow(144, 48);
  for (const x of [-56,0,56]) for (const y of [-15,15]) part('block',x,y,13,9,26,11,'#6b5049');
  part('block',0,0,28,144,13,45,'#755049');
  for (let n=0; n<9; n++) part('block',-64+n*16,0,35,15.7,5.8,34,BELT_TONES[n%3]);
  for (const side of SIDES) part('block',0,side*20,38,140,8,7,'#c49361');
  part('plushPanel',-47,0,44,17,14,22,'#b97658');
  part('plushPanel',23,0,44,18,14,20,'#d3a37a');
  part('plushPanel',48,0,44,17,13,22,'#945a47');
  part('block',23,0,50.2,3,1.2,15,'#ead0a0');
}

function lookout(part: Part, shadow: Shadow) {
  shadow(78,78);
  const bark='#836d62', dusk='#4e6c79', bind='#9bb9bd', wool='#e5efed';
  for (const x of [-27,27]) for (const y of [-26,26]) {
    part('block',x,y,4,17,8,17,'#a8b6b6');
    part('block',x,y,57,9,110,9,bark);
    part('drum',x,y,17,12,4,12,'#9aafaf');
  }
  for (const y of [-26,26]) for (const side of SIDES) part('block',0,y,47,87,5,5,dusk,0,1,side*.91);
  part('block',0,0,108,70,8,70,'#897162');
  part('block',0,0,113,70,3.8,68,'#638489');
  for (const side of SIDES) {
    part('block',side*33,0,120,7,20,69,dusk);
    part('block',side*33,0,130.2,7.3,2.8,66,bind);
    part('block',0,side*33,123,69,6,5,bind);
    part('block',side*31,-29,137,5,37,5,bark);
    part('block',side*9,34,54,4,107,4,'#907763');
  }
  part('plushPanel',0,-6,154,76,10,65,'#7d9ca8');
  part('plushPanel',0,-7,156.5,74,9,62,wool);
  part('block',0,21,156,63,2,3.5,'#b7cbcf');
  part('plushPanel',20,29,112,19,23,6,'#bd865b');
  part('block',20,32,117,14,2.8,2,'#f0d1a5');
  for (let z=9;z<=105;z+=12) part('block',0,35,z,20,3,4,'#bdab89');
}

function frostPillbox(part: Part, shadow: Shadow) {
  shadow(124,92);
  part('round',0,0,5,124,12,92,'#c4dbe2');
  part('block',0,0,17,108,33,73,'#63848a');
  part('block',0,-3,34,116,13,81,'#97b6bf');
  part('plushPanel',0,-8,41,117,16,79,'#c8e0e4');
  part('plushPanel',0,-9,45,114,9,75,'#e0eced');
  part('block',0,26,46,104,2.6,2.9,'#a8c2c8');
  for (const x of [-29,29]) {
    part('block',x,35,22,32,13,5,'#7d9fa1');
    part('block',x,38,23,25,6,4,'#374f52');
  }
  part('plushPanel',0,35,22,11,12,4,'#d19e70');
}

export function drawR5IndustryProp(map: string, kind: string, part: Part, shadow: Shadow, t: number): boolean {
  if (map === 'foundry') {
    if (kind === 'gear_cluster') { gearDisplay(part,shadow,t); return true; }
    if (kind === 'factory_conveyor') { textileBelt(part,shadow); return true; }
  } else if (map === 'outpost') {
    if (kind === 'frost_watchtower') { lookout(part,shadow); return true; }
    if (kind === 'frost_bunker') { frostPillbox(part,shadow); return true; }
  }
  return false;
}

export function stampR5AirDishStand(part: Part) {
  part('block',0,0,5,85,10,85,'#777f75');
  part('plushPanel',0,0,10,79,4,78,'#98a79e');
  part('drum',0,0,34,22,56,22,'#537d7e');
  for (const x of [-23,23]) part('block',x,0,26,11,53,12,'#96b0a6',0,1,x>0?.42:-.42);
  part('drum',0,0,63,31,17,31,'#cabb92');
  part('plushPanel',0,34,11.5,33,3,11,'#50777b');
  for (const x of [-8,8]) part('block',x,34,13,9,1.6,1.6,'#cbd6c5');
}

/** The rim is stitched to the existing spinning model, with identical local tilt
 * and parent rotation. This offset follows the outer lip (normalized dish y=.423). */
export function stampR5AirDishRim(
  stamp: (x: number, y: number, z: number, w: number, h: number, d: number, c: string) => void,
  x: number, y: number, z: number, yawCos: number, yawSin: number, tilt: number, diameter: number
) {
  const lip = diameter*.40*.423;
  const off = lip*Math.sin(tilt);
  const span = diameter*.974;
  stamp(x-yawSin*off,y+yawCos*off,z+lip*Math.cos(tilt),span,diameter*.80,span,'#d9bf8b');
}
