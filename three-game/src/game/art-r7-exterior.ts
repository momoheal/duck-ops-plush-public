import type { exteriorDoors, Floor } from './map';

type Shape = 'plushPanel' | 'plushBlock' | 'distantRound' | 'distantBlock';
type Row = [Shape, number, number, number, number, number, number, string, number?];
type Draw = (...a: Row) => void;
type Doors = ReturnType<typeof exteriorDoors>;
type Style = readonly [cloth: string, seam: string, piping: string, applique: string, cut: 'pocket'|'canvas'|'royal'];

const STYLES: Record<string, Style> = {
  island: ['#b45d4b', '#773f3e', '#f4d8a1', '#f3bf61','pocket'],
  spool: ['#879f75', '#536850', '#efe2b2', '#f4c073','canvas'],
  skerries: ['#397d89', '#2a515f', '#f6ddb1', '#ea865f','canvas'],
  harbor: ['#476f72', '#354750', '#e1b47d', '#e58d61','canvas'],
  foundry: ['#9d5342', '#583e45', '#dcb67f', '#e5ae71','canvas'],
  playland: ['#b17085', '#794e68', '#fff0bd', '#ffc779','pocket'],
  hatchery: ['#608373', '#435b50', '#e3d8a8', '#dfab80','pocket'],
  desert: ['#a86756', '#764840', '#ffe3ac', '#77afb1','canvas'],
  outpost: ['#638894', '#3b5d6e', '#f5e5c7', '#edaf76','canvas'],
  airbase: ['#667e6e', '#394e49', '#e6c794', '#f1ad65','canvas'],
  mausoleum: ['#795674', '#4b3b59', '#edd59c', '#f0bb67','royal'],
};
const cache = new WeakMap<Floor, {map: string; rows: Row[]}>();
function stitchDoorRows(mapId: string, floor: Floor, doors: Doors, style: Style): Row[] {
  // Bespoke tower/haunt/mansion silhouettes already have their own stitched entrances.
  if (floor.pyramid || (mapId === 'skerries' && floor.name === '空邮机库') ||
      (mapId === 'playland' && ['冰淇淋店','汉堡店','乐园售票处'].includes(floor.name))) return [];
  const [cloth, seam, piping, applique, cut] = style;
  const candidates = doors.filter(({door, side}) => door.horizontal && side === 1 && door.width >= 43);
  const items = candidates.length ? candidates.slice(0,2) : [];
  const rows: Row[] = [];
  for (const {door, face} of items) {
    const w = Math.min(112,door.width - 6);
    const x = door.x, y = face + 12, z = mapId === 'desert' ? 61 : 45;
    // Match the authored inner face of the central Harbor office. This is a
    // trim-only replacement; the west door, opening, lamps and roof stay native.
    if (mapId === 'harbor' && floor.x === 1198 && floor.y === 578 &&
        floor.w === 224 && floor.h === 154 && x === 1323 && face === 750) {
      const span=Math.min(86,door.width-12), facade=face+16;
      rows.push(['plushBlock',x,facade,56,span,7.6,10,'#9bb5ad']);
      rows.push(['plushPanel',x,facade+2.2,57.4,span-5,5.2,8,'#648e89']);
      rows.push(['distantBlock',x,facade+5.3,55.8,span-11,1.9,2,'#f0d7a2']);
      rows.push(['distantBlock',x,facade+6,59.6,12,5,2,'#efd5a3']);
      for(const side of [-1,1])
        rows.push(['distantRound',x+side*(door.width/2+4),face+1,27,8,29,8,'#72a9a2']);
      continue;
    }
    // A fabric valance above the actual sill: no hanging/floor parts in the passage.
    rows.push(['plushBlock',x,y,z,w,8.2,11,seam]);
    rows.push(['plushPanel',x,y+2.7,z+2.5,w-4,7.4,9,cloth]);
    rows.push(['distantBlock',x,y+6.5,z+4.3,w-11,1.8,2,piping]);
    if (cut === 'pocket') {
      rows.push(['distantRound',x,y+7.2,z-1.7,11,9,4,piping]);
      rows.push(['distantRound',x,y+9.1,z-1.7,5,5,2,applique]);
    } else if (cut === 'royal') {
      rows.push(['distantBlock',x,y+7.2,z-.4,12,9,2,piping,Math.PI/4]);
      rows.push(['distantRound',x,y+9.1,z-.4,5,5,2,applique]);
    } else {
      rows.push(['distantBlock',x,y+7.1,z-.15,13,3,2.1,applique]);
    }
    for (const dir of [-1,1]) {
      rows.push(['distantRound',x+dir*(w*.36),y+6.5,z+.7,3.9,3.9,2.1,piping]);
    }
  }
  return rows;
}

/** Add map-colored running stitches over existing visible south building entries. */
export function stampR7Exterior(mapId: string, floor: Floor, doors: Doors, stamp: Draw): void {
  const style=STYLES[mapId];
  if (!style || !floor.roofed || !doors.length) return;
  let expected = cache.get(floor);
  if (!expected || expected.map !== mapId) {
    expected = {map:mapId, rows:stitchDoorRows(mapId,floor,doors,style)};
    cache.set(floor,expected);
  }
  for(const row of expected.rows)stamp(...row);
}
