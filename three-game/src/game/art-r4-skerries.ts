// Sunset Isles visual parts only. Keep all path, occlusion and collision data
// in the original seascape/map. These stamps share the existing felt batches.
import type { SceneryProp } from './map';

type Shape = 'block' | 'drum' | 'horizontalDrum' | 'plushCone' | 'round';
type Part = (shape: Shape, x: number, y: number, z: number,
  width: number, height: number, depth: number, color: string,
  pitch?: number, opacity?: number, roll?: number) => void;
type Local = readonly [shape: Shape, x: number, y: number, z: number,
  width: number, height: number, depth: number, color: string];

const OCHRE_TREADS = ['#b98e5b', '#c39b67', '#cba46f', '#af8252', '#ca9c64'] as const;
const BINDING = '#566e64', BINDING_HILITE = '#7c9b83', THREAD = '#e2c495';
const bridgeModels = new WeakMap<SceneryProp, readonly Local[]>();
const BEACON_COLORS = {
  north: ['#41696d', '#6d9690', '#c5d1b7', '#f3d9af'],
  east: ['#9a5144', '#c4785d', '#e1a27d', '#f5dbb1'],
} as const;
const SIDES = [-1, 1] as const;

function buildBoardwalk(length: number, width: number): Local[] {
  const deck: Local[] = [
    ['block', 0, 0, 4, length, 7, width, '#5f4735'],
  ];
  // Compare the bound, padded treads to a stack of fabric-wrapped craft sticks.
  // Narrow binding stitches stay beside the rails, not under player markers.
  const count = Math.max(8, Math.round(length / 21));
  const pitch = length / count;
  for (let i = 0; i < count; i++) {
    const x = -length / 2 + (i + .5) * pitch;
    deck.push(['block', x, 0, 9, pitch - 1.05, 4.2, width - 8,
      OCHRE_TREADS[(i * 3 + Math.floor(i / 3)) % OCHRE_TREADS.length]]);
    if (i % 2 === 0) for (const side of SIDES) {
      deck.push(['block', x, side * (width / 2 - 13), 11.4, 3, 1.1, 8, THREAD]);
    }
  }
  for (const side of SIDES) {
    const edge = side * (width / 2 - 4);
    deck.push(['block', 0, edge, 11, length, 6, 8, BINDING]);
    deck.push(['block', 0, edge, 14, length - 2, 2.3, 4, BINDING_HILITE]);
    const ties = Math.max(3, Math.round(length / 66) + 1);
    for (let i = 0; i < ties; i++) {
      const x = (i / (ties - 1) - .5) * (length - 15);
      deck.push(['block', x, edge, 14, 8.2, 11.6, 8, '#886549']);
      deck.push(['block', x, edge, 19.35, 8.5, 1.2, 8.1, '#d0a46b']);
    }
  }
  return deck;
}

function buildLighthouse(north: boolean): Local[] {
  const [shadow, cloth, welt, cream] = BEACON_COLORS[north ? 'north' : 'east'];
  const result: Local[] = [
    ['drum', 0, 0, 6.5, 63, 13, 63, '#766b58'],
    ['drum', 0, 0, 14.5, 61, 5.8, 61, '#b8976f'],
  ];
  // Slightly pillowed stripes, each hem a piece of sewn piping, not shiny metal.
  for (let i = 0; i < 5; i++) {
    const z = 26 + i * 24, w = 45 - i * 3;
    result.push(['drum', 0, 0, z, w, 25, w, i % 2 ? cream : cloth]);
    if (i < 4) result.push(['drum', 0, 0, z + 11.3, w + .7, 2.5, w + .7, i % 2 ? '#dab68c' : welt]);
  }
  // Padded lower door and two bound portholes, all inside the original plinth.
  result.push(
    ['block', 0, 21, 29, 15, 23, 5.6, cream],
    ['block', 0, 24, 28.7, 11, 18, 3.1, shadow],
    ['round', 3.1, 25.5, 28, 2.9, 2.9, 2.7, '#f0be74'],
  );
  for (const i of [0, 1]) {
    const y = 17 - 3 * i, z = 73 + i * 34;
    result.push(['horizontalDrum', 0, y, z, 12, 12, 6, cream]);
    result.push(['horizontalDrum', 0, y + 2.8, z, 7.6, 7.6, 3, '#38585e']);
    result.push(['block', 0, y + 4.2, z, 1.35, 6.4, 1.45, '#b1c6a4']);
  }
  // Deep navy gallery, amber cotton lens and a layered soft captain-cap roof.
  result.push(
    ['drum', 0, 0, 144, 43, 11, 43, '#465854'],
    ['drum', 0, 0, 148.5, 47, 3.3, 47, cream],
    ['drum', 0, 0, 159, 29, 21, 29, '#e9ae55'],
  );
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    result.push(['block', 16 * Math.cos(a), 16 * Math.sin(a), 159, 3.5, 20, 3.5, '#625648']);
  }
  result.push(
    ['drum', 0, 0, 170, 42, 5, 42, shadow],
    ['drum', 0, 0, 172.6, 40, 2.1, 40, welt],
    ['plushCone', 0, 0, 179, 42, 22, 42, north ? '#3d666b' : '#8b4d46'],
    ['round', 0, 0, 189, 6, 5, 6, '#d9a566'],
  );
  return result;
}

const lighthouseModels = [buildLighthouse(true), buildLighthouse(false)];

export function drawSkerriesProp(kind: SceneryProp['kind'], prop: SceneryProp, part: Part,
  shadow: (width: number, depth: number) => void): boolean {
  if (kind === 'wood_bridge') {
    let deck = bridgeModels.get(prop);
    if (!deck) {
      deck = buildBoardwalk(prop.len ?? 180, prop.width ?? 70);
      bridgeModels.set(prop, deck);
    }
    for (const stamp of deck) part(...stamp);
    return true;
  }
  if (kind === 'harbor_beacon') {
    shadow(58, 58);
    const beacon = lighthouseModels[prop.y < 600 ? 0 : 1];
    for (const stamp of beacon) part(...stamp);
    return true;
  }
  return false;
}
