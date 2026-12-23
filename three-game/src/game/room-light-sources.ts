import { exteriorDoors, type Floor, type GameMap, type RaidMapId, type Solid } from './map';
import { getPlushRoomPlan } from './plush-room-interiors';

type RGB = readonly [number, number, number];
export interface RoomLightSource {
  kind: 'lamp' | 'window' | 'door';
  x: number;
  y: number;
  /** Lamp radii, or half aperture and inward throw for a wall opening. */
  rx: number;
  ry: number;
  /** Local +Y points into the room; same yaw as a mounted plush fixture. */
  angle: number;
  intensity: number;
  rgb: RGB;
  skew?: number;
  /** Source elevation above the floor (world units). */
  height?: number;
  /** Physical wall mount shared by the light field and felt renderer. */
  mount?: { scale: number; z: number; trim: string };
}

const cache = new WeakMap<Floor | GameMap, readonly RoomLightSource[]>();
const sun: RGB = [255, 218, 151];
const amber: RGB = [255, 169, 86];
const frost: RGB = [163, 217, 255];
const quarter = Math.PI / 2;

/** Bedside details are anchored to the actual set, not an unrelated room grid. */
function nursery(map: GameMap, lights: RoomLightSource[]) {
  for (const p of map.props) {
    const { x, y, scale, rot } = p;
    const glow = (dx: number, dy: number, rx: number, ry: number, intensity: number, rgb: RGB, elevation: number) => {
      lights.push({ kind: 'lamp', x: x + (dx * Math.cos(rot) - dy * Math.sin(rot)) * scale,
        y: y + (dx * Math.sin(rot) + dy * Math.cos(rot)) * scale, rx: rx * scale,
        ry: ry * scale, angle: rot, intensity, rgb, height: elevation * scale });
    };
    switch (p.kind) {
      case 'bedroom_window':
        // Align the long blue moonbeams with the two baked panes in bedroom-terrain.
        lights.push({ kind: 'window', x, y, rx: 60 * scale, ry: 435 * scale,
          angle: rot, intensity: .83, rgb: [132, 195, 255], skew: .415 });
        break;
      case 'bedroom_desk':
        // The reading light in bedroom-stage sits 74 left and 38 behind the desk.
        glow(-74, -38, 144, 162, .85, amber, 135);
        break;
      case 'bedroom_nightlight':
        glow(0, 5, 258, 216, .98, amber, 54);
        break;
      case 'bedroom_xmas_tree':
        glow(0, 12, 188, 177, .87, [255, 176, 98], 112);
        break;
      case 'bedroom_castle':
        for (const u of [-101, 101]) for (const v of [-65, 66]) glow(u, v + 26, 49, 64, .53, amber, 40);
        break;
    }
  }
  // The two stitched spacetime hoops are real-looking sources rather than
  // old exterior door spill. Keep the light local to each exit.
  for (const exit of map.extractions) {
    lights.push({ kind: 'lamp', x: exit.x, y: exit.y + 18, rx: exit.r * 1.62, ry: exit.r * 1.52,
      angle: 0, intensity: .7, rgb: exit.id === 'B' ? [164, 171, 255] : [102, 240, 251], height: 64 });
  }
}

// Find a free span ON the back wall, rather than placing a lamp over a
// doorway or floating one over an empty tile. Some industrial walls are racks.
function sconces(map: GameMap, floor: Floor, id: RaidMapId, lights: RoomLightSource[]) {
  const { x, y, w, h, name } = floor;
  const mounts = map.solids.filter(s => !s.dead && !s.t &&
    (s.kind === 'wall' || s.kind === 'castle_wall' || s.kind === 'rack') &&
    s.w > s.h && s.h <= 30 && s.x >= x - 32 && s.x + s.w <= x + w + 32 &&
    (Math.abs(s.y + s.h - y) < 1 || (s.y === y && floor.wallInset === undefined)));
  if (!mounts.length) return;
  const haunted = name === '缝影鬼屋';
  const cold = id === 'outpost' || floor.theme === 'frost';
  const trim = haunted ? '#773f72' : cold ? '#376177' : id === 'mausoleum' ? '#985174' :
    id === 'playland' ? '#aa5253' : id === 'foundry' ? '#444e59' : '#35655f';
  const count = haunted ? 1 : Math.min(6, Math.max(1, Math.round(w / 205)));
  const size = Math.min(1.08, Math.max(.63, h / 142));
  const fixtures = getPlushRoomPlan(floor, id)?.anchors ?? [];
  const busy = fixtures.filter(a => a.y < y + 33 && a.kind !== 'banquet').map(a => a.x);
  for (const l of lights) if (l.kind === 'window' && l.y < y + 33) busy.push(l.x);
  const blocked = map.solids.filter(s => !s.dead && !s.t && s.y >= y && s.y < y + 42 &&
    s.x <= x + w && s.x + s.w >= x && !mounts.includes(s));
  for (let i = 0; i < count; i++) {
    const ideal = x + w * (haunted ? .14 : (i + .5) / count);
    let best = Infinity, px = 0, wall: Solid | undefined;
    for (const m of mounts) {
      const end = Math.min(x + w - 10 * size, m.x + m.w - 10.5 * size);
      for (let u = Math.max(x + 10 * size, m.x + 10.5 * size); u <= end; u += 3) {
        if (busy.some(v => Math.abs(u - v) < (name === '鸭后别墅' ? 26 : 19 + 13 * size))) continue;
        // Prefer a clear line of sight over the top of dressers and crates.
        const score = Math.abs(u - ideal) + (blocked.some(s => u >= s.x - 12 && u <= s.x + s.w + 12) ? 60 : 0);
        if (score < best) { best = score; px = u; wall = m; }
      }
    }
    if (!wall) continue;
    busy.push(px);
    const scale = wall.kind === 'rack' ? .68 : size;
    lights.push({ kind: 'lamp', x: px, y: wall.y + wall.h + 8 * scale, angle: 0,
      rx: Math.min(172, w / count * .77), ry: Math.min(242, h * 1.18),
      intensity: haunted ? .83 : .95, rgb: cold ? [255, 211, 136] : [255, 180, 87],
      mount: { scale, z: wall.kind === 'rack' ? 16 : 34, trim } });
  }
}

export function roomLightSources(map: GameMap, floor: Floor | undefined, mapId: RaidMapId): readonly RoomLightSource[] {
  if (!floor && mapId !== 'bedroom') return [];
  const key = floor ?? map;
  const prior = cache.get(key);
  if (prior) return prior;
  const lights: RoomLightSource[] = [];
  if (!floor) {
    nursery(map, lights);
  } else if (floor.roofed) {
    const { x, y, w, h, name } = floor;
    const cx = x + w / 2, cy = y + h / 2;
    const haunted = name === '缝影鬼屋';
    const cold = mapId === 'outpost' || floor.theme === 'frost';
    const daylight: RGB = cold ? frost : haunted ? [175, 165, 255] : sun;

    const portals = exteriorDoors(floor);
    for (const { door: d } of portals) {
      const horizontal = d.horizontal;
      const depth = horizontal ? h : w;
      const delta = horizontal ? d.y - cy : d.x - cx;
      lights.push({ kind: 'door', x: horizontal ? d.x : delta < 0 ? x : x + w,
        y: horizontal ? delta < 0 ? y : y + h : d.y, rx: d.width * .48,
        ry: Math.min(depth * .68, 71 + d.width * .99),
        angle: horizontal ? delta < 0 ? 0 : Math.PI : delta < 0 ? -quarter : quarter,
        intensity: haunted ? .6 : .84, rgb: daylight, skew: .10 });
    }

    // This is the exact plan used by showPlushRoomFixtures, including its door
    // avoidance and small-room offsets. Only give light to fixtures that exist.
    for (const a of getPlushRoomPlan(floor, mapId)?.anchors ?? []) {
      const { x, y, yaw: angle, scale: s } = a;
      if (a.kind === 'window') {
        const depth = Math.abs(Math.sin(angle)) > .5 ? w : h;
        lights.push({ kind: 'window', x, y, angle, rx: 15 * s,
          ry: Math.min(depth * .75, 159 * s), intensity: .95, rgb: cold ? frost : [255, 234, 185], skew: .25 });
      } else if (a.kind === 'console' || a.kind === 'banquet') {
        const monitor = a.kind === 'console';
        lights.push({ kind: 'lamp', x: x - Math.sin(angle) * 7 * s, y: y + Math.cos(angle) * 7 * s,
          angle, rx: 51 * s, ry: 64 * s, intensity: monitor ? .39 : .5,
          rgb: monitor ? [111, 246, 225] : amber });
      }
    }
    // Duck Town's generic south facades also carry glass independent of the
    // interior kit. Match house()'s usable wall runs, not the entire floor width.
    if (mapId === 'island' && name !== '市政厅' && name !== '购物中心') {
      const face = y + h + (floor.wallInset ?? 0);
      for (const wall of map.solids) {
        if (wall.dead || wall.t !== 0 || wall.kind !== 'wall' || Math.abs(wall.y + wall.h - face) >= .1) continue;
        const usable = wall.w - 20;
        if (usable < 52) continue;
        const count = usable >= 230 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const wx = wall.x + 10 + usable * (i + .5) / count;
          if (wx < x || wx > x + w || portals.some(({ door, side }) => side === 1 && door.horizontal
            && Math.abs(wx - door.x) < door.width / 2 + 24)) continue;
          lights.push({ kind: 'window', x: wx, y: wall.y, rx: 16, ry: Math.min(h * .47, 108),
            angle: Math.PI, intensity: .62, rgb: sun, skew: -.21 });
        }
      }
    }
    if (haunted) {
      // Footlights on the little puppet stage and cold bounce from the haunted mirrors.
      lights.push({ kind: 'lamp', x: cx + 5, y: cy - 81, rx: 113, ry: 101,
        angle: 0, intensity: .78, rgb: [255, 145, 89] },
        { kind: 'lamp', x: cx + 122, y: cy - 85, rx: 95, ry: 91,
          angle: 0, intensity: .76, rgb: [99, 236, 246] });
    } else if (name === '鸭后别墅') {
      // Match both banks of three windows revealed by showQueenHouse.
      for (const side of [-1, 1]) for (const j of [-1, 0, 1]) {
        lights.push({ kind: 'window', x: cx + side * 172 + j * 49, y: y + 3, rx: 16,
          ry: 168, angle: 0, intensity: .78, rgb: sun, skew: .16 });
      }
    }
  }
  if (floor && (floor.roofed || floor.pyramid)) sconces(map, floor, mapId, lights);
  cache.set(key, lights);
  return lights;
}

type Ctx = CanvasRenderingContext2D;
function pool(c: Ctx, rgb: RGB, strength: number, x: number, y: number, rx: number, ry: number) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  const color = 'rgba(' + rgb.join(',') + ',';
  g.addColorStop(0, color + strength + ')');
  g.addColorStop(.25, color + strength * .83 + ')');
  g.addColorStop(.6, color + strength * .32 + ')');
  g.addColorStop(1, color + '0)');
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// Exclude the area behind a real partition from the directional beam. This
// uses the same local axes as its wall fixture and never touches collision data.
function cutShadows(c: Ctx, s: RoomLightSource, walls: Solid[]) {
  const ca = Math.cos(s.angle), sa = Math.sin(s.angle), end = s.ry, skew = s.skew ?? 0;
  const reach = s.rx * 3 + end;
  for (const wall of walls) {
    const x = wall.x + wall.w / 2 - s.x, y = wall.y + wall.h / 2 - s.y;
    const u = x * ca + y * sa, v = y * ca - x * sa;
    const width = Math.abs(ca) * wall.w + Math.abs(sa) * wall.h;
    const front = v - (Math.abs(sa) * wall.w + Math.abs(ca) * wall.h) / 2;
    if (front < 1 || front >= end || Math.abs(u - skew * front) > width / 2 + s.rx + front * .28) continue;
    const left = u - width / 2, right = u + width / 2;
    const drift = (end - front) * skew;
    c.beginPath();
    c.rect(-reach, -reach, reach * 2, reach * 2);
    c.moveTo(left, front); c.lineTo(right, front);
    c.lineTo(right + drift, end); c.lineTo(left + drift, end);
    c.closePath();
    c.clip('evenodd');
  }
}

function beam(c: Ctx, s: RoomLightSource, walls: Solid[]) {
  const { rx, ry, rgb, intensity, skew = 0 } = s;
  const pane = s.kind === 'window', spread = pane && rx < 40 ? .17 : .085;
  // Diffuse bounce softens the aperture and preserves some indirect light in shadow.
  const bounce = pane ? .36 : .42;
  pool(c, rgb, intensity * bounce, skew * ry * .14, ry * .14, rx * 1.65 + 22, ry * .92);
  cutShadows(c, s, walls);
  c.transform(1, 0, skew, 1, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, ry);
  const color = 'rgba(' + rgb.join(',') + ',';
  g.addColorStop(0, color + (pane ? .76 : 1) + ')');
  g.addColorStop(.26, color + (pane ? 1 : .76) + ')');
  if (pane) {
    g.addColorStop(.43, color + '.82)');
    g.addColorStop(.475, color + '.28)');
    g.addColorStop(.52, color + '.72)');
  }
  g.addColorStop(.76, color + '.31)');
  g.addColorStop(1, color + '0)');
  c.fillStyle = g;
  // Overlapping feathered trapezoids, with a break between the two panes.
  // No blur filters, per-frame draws or extra WebGL passes.
  const layers = 5;
  c.globalAlpha *= intensity * (1 - bounce) / layers;
  for (let i = 0; i < layers; i++) {
    const q = i / (layers - 1) - .5;
    const near = rx * (1 + q * .23), far = (rx + spread * ry) * (1 + q * .41);
    c.beginPath();
    if (pane) {
      const gap = Math.max(rx * .085, 1.5) * (1 + q);
      for (const side of [-1, 1]) {
        c.moveTo(side * gap, 0); c.lineTo(side * near, 0);
        c.lineTo(side * far, ry); c.lineTo(side * gap * 2, ry); c.closePath();
      }
    } else {
      c.moveTo(-near, 0); c.lineTo(near, 0);
      c.lineTo(far, ry); c.lineTo(-far, ry); c.closePath();
    }
    c.fill();
  }
}

/** Paint once into the renderer's black RGB light map, in world coordinates.
 * Sampling this field on the floor AND on moving meshes keeps the light coherent. */
export function paintRoomLightSources(c: Ctx, map: GameMap, floor: Floor | undefined, mapId: RaidMapId) {
  const lights = roomLightSources(map, floor, mapId);
  if (!lights.length) return;
  const { x, y, w, h } = floor ?? { x: 0, y: 0, w: map.w, h: map.h };
  const walls = map.solids.filter(s => !s.dead && !s.t && (s.kind === 'wall' || s.kind === 'castle_wall' || s.kind === 'rack')
    && s.x >= x && s.y >= y && s.x + s.w <= x + w && s.y + s.h <= y + h);
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.globalCompositeOperation = 'lighter';
  for (const s of lights) {
    c.save();
    c.translate(s.x, s.y);
    c.rotate(s.angle);
    if (s.mount) {
      // The shade throws a soft pool into the room, not just onto the wall.
      pool(c, s.rgb, s.intensity * .74, 0, s.ry * .18, s.rx, s.ry);
      pool(c, [255, 226, 158], .43, 0, 12, s.rx * .44, s.ry * .43);
    } else if (s.kind === 'lamp') pool(c, s.rgb, s.intensity, 0, 0, s.rx, s.ry);
    else beam(c, s, walls);
    c.restore();
  }
  c.restore();
}
