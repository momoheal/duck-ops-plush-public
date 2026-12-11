// Authoring helper: check candidate prop spots against the *final* map, using the
// same rules as withAssetCollisions(), and print the nearest free spot when blocked.
//   node scripts/probe-spot.mjs <mapId> [--from <kind>] <kind>:<scale>:<x,y[,rot]> ...
//   node scripts/probe-spot.mjs <mapId> [--from <kind>] <kind>:<scale>:scan:<x0>,<y0>,<x1>,<y1>,<step>
// Accepted candidates are added to a virtual solid list, so later candidates in the
// same run avoid them exactly the way the real build order would.
import { createServer } from 'vite';

const argv = process.argv.slice(2);
const mapId = argv.shift();
const fromFlag = argv.indexOf('--from');
const fromKind = fromFlag >= 0 ? argv[fromFlag + 1] : undefined;
const specs = argv.filter((a, i) => !a.startsWith('--') && !(fromFlag >= 0 && i === fromFlag + 1));
if (!mapId || !specs.length) {
  console.error('usage: probe-spot.mjs <mapId> [--from <kind>] <kind>:<scale>:<x,y[,rot]>... | <kind>:<scale>:scan:x0,y0,x1,y1,step');
  process.exit(1);
}

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const mod = await server.ssrLoadModule('/src/game/map.ts');
  const { CONTAINER_DEFS } = await server.ssrLoadModule('/src/game/data.ts');
  const { VEHICLES } = await server.ssrLoadModule('/src/game/vehicles.ts');
  const entry = mod.RAID_MAPS.find((m) => m.id === mapId);
  if (!entry) throw new Error(`unknown map id: ${mapId}`);
  const map = entry.build();
  const F_MOVE = mod.F_MOVE, ROAD_EDGE_WIDTH = mod.ROAD_EDGE_WIDTH;

  const footprint = (table, rot, k, sc) => {
    const f = table[k] ?? [50, 50];
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
    return { hw: (f[0] * c + f[1] * s) * sc, hh: (f[0] * s + f[1] * c) * sc };
  };
  if (!mod.PROP_COLLISION_FOOTPRINT) throw new Error('PROP_COLLISION_FOOTPRINT is not exported from map.ts');

  const doors = map.floors.flatMap((f) => f.doors ?? []);
  const indoor = (x, y) => map.floors.find((f) => f.roofed && x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h);
  const accessPoints = [
    ...map.spawns.map(({ x, y }) => ({ x, y, r: 32 })),
    ...map.spawns.map(({ chick: [x, y] }) => ({ x, y, r: 24 })),
    ...map.enemySpots.map(({ x, y }) => ({ x, y, r: 38 })),
    ...map.extractions.map(({ x, y }) => ({ x, y, r: 24 })),
    ...map.reinforce.map(({ x, y }) => ({ x, y, r: 25 })),
  ];
  const solids = map.solids.slice();
  // --from <kind>: drop the asset solids of every prop from the first <kind> onward,
  // so a block of newly authored props can be re-placed without tripping over the
  // colliders of their own previous (relocated) positions.
  if (fromKind) {
    const start = map.props.findIndex((p) => p.kind === fromKind);
    if (start < 0) throw new Error(`--from: no ${fromKind} prop on ${mapId}`);
    const mine = new Set(map.props.slice(start).map((p) => `${Math.round(p.x)},${Math.round(p.y)}`));
    for (let i = solids.length - 1; i >= 0; i--) {
      const s = solids[i];
      if (s.kind === 'asset' && mine.has(`${Math.round(s.x + s.w / 2)},${Math.round(s.y + s.h / 2)}`)) {
        solids.splice(i, 1);
      }
    }
    var ignoreFrom = start;
  }
  // Props already on the map (minus the block being re-placed) that a new prop must
  // not visually overlap. Tree canopies are deliberately excluded: they overlap props
  // all over the shipped maps and read as normal scenery.
  const others = map.props.slice(0, ignoreFrom ?? map.props.length);
  const placedVisuals = [];
  const visualBox = (p) => {
    const f = mod.PROP_FOOTPRINT[p.kind] ?? [50, 50];
    const c = Math.abs(Math.cos(p.rot)), s = Math.abs(Math.sin(p.rot));
    return { hw: (f[0] * c + f[1] * s) * p.scale, hh: (f[0] * s + f[1] * c) * p.scale };
  };
  const visualBlock = (x, y, vb) => {
    const hit = (ax, ay, ahw, ahh, bx, by, bhw, bhh) =>
      Math.abs(ax - bx) < ahw + bhw && Math.abs(ay - by) < ahh + bhh;
    for (const p of [...others, ...placedVisuals]) {
      const b = p.hw !== undefined ? p : visualBox(p);
      if (hit(x, y, vb.hw, vb.hh, p.x, p.y, b.hw, b.hh)) return `prop ${p.kind}@${Math.round(p.x)},${Math.round(p.y)}`;
    }
    for (const c of map.containers) {
      const d = CONTAINER_DEFS[c.type];
      if (!d) continue;
      if (Math.hypot(x - c.x, y - c.y) < Math.max(vb.hw, vb.hh) + 30) return `container ${c.type}@${c.x},${c.y}`;
    }
    for (const v of map.vehicleSpots ?? []) {
      const r = VEHICLES[v.kind].radius;
      const long = /^(range_|tank$|aav$|btr$|howitzer$|antiair$)/.test(v.kind) ? 100 : 95;
      const vertical = Math.abs(Math.sin(v.heading)) > 0.7;
      if (hit(x, y, vb.hw, vb.hh, v.x, v.y, vertical ? r : long, vertical ? long : r)) {
        return `vehicle ${v.kind}@${v.x},${v.y}`;
      }
    }
    for (const w of map.water) {
      const ok = w.w && w.h
        ? hit(x, y, vb.hw, vb.hh, w.x, w.y, w.w / 2, w.h / 2)
        : Math.hypot(x - w.x, y - w.y) < Math.max(vb.hw, vb.hh) + w.r;
      if (ok) return `water ${w.x},${w.y}`;
    }
    return true;
  };

  const overlapsDoor = (x, y, hw, hh) =>
    doors.some((d) => Math.abs(x - d.x) < hw + d.hw - 0.001 && Math.abs(y - d.y) < hh + d.hh - 0.001);

  const segmentIntersectsRect = (ax, ay, bx, by, left, top, right, bottom) => {
    const dx = bx - ax, dy = by - ay;
    let enter = 0, exit = 1;
    const clip = (p, q) => {
      if (Math.abs(p) < 1e-8) return q >= 0;
      const t = q / p;
      if (p < 0) { if (t > exit) return false; enter = Math.max(enter, t); }
      else { if (t < enter) return false; exit = Math.min(exit, t); }
      return enter <= exit;
    };
    return clip(-dx, ax - left) && clip(dx, right - ax) && clip(-dy, ay - top) && clip(dy, bottom - ay);
  };
  const onRoadAt = (x, y, hw, hh) => {
    if (map.doorPaving?.some((p) => x + hw + 12 >= p.x && x - hw - 12 <= p.x + p.w &&
      y + hh + 12 >= p.y && y - hh - 12 <= p.y + p.h)) return true;
    const firstApproach = map.roads.length - (map.doorPaving?.length ?? 0);
    return map.roads.some((road, index) => {
      const margin = (map.roadWidths?.[index] ?? ROAD_EDGE_WIDTH) / 2;
      for (let i = 0; i + 3 < road.length; i += 2) {
        const approachStart = index >= firstApproach && i === 0;
        const mx = 12 + (approachStart && road[i] !== road[i + 2] ? 0 : margin);
        const my = 12 + (approachStart && road[i + 1] !== road[i + 3] ? 0 : margin);
        if (segmentIntersectsRect(road[i], road[i + 1], road[i + 2], road[i + 3],
          x - hw - mx, y - hh - my, x + hw + mx, y + hh + my)) return true;
      }
      return false;
    });
  };

  // Mirrors the fits() closure inside withAssetCollisions().
  const makeChecker = (x0, y0, rot, k, sc, table = mod.PROP_COLLISION_FOOTPRINT, loose = false) => {
    const box = footprint(table, rot, k, sc);
    const visualBox = footprint(mod.PROP_FOOTPRINT, rot, k, sc);
    const room = indoor(x0, y0);
    const roadStart = onRoadAt(x0, y0, Math.max(box.hw, visualBox.hw), Math.max(box.hh, visualBox.hh));
    // Collision-free props are never relocated by withAssetCollisions, so a road under them is
    // allowed; the building/water/extraction guards still run through `reserve`.
    const startedOnRoad = loose ? false : roadStart;
    const reserve = roadStart;
    const visual = reserve ? visualBox : box;
    const fitW = Math.max(box.hw, visual.hw), fitH = Math.max(box.hh, visual.hh);
    const fits = (x, y) => {
      const pad = 5;
      if (x - fitW < pad || y - fitH < pad || x + fitW > map.w - pad || y + fitH > map.h - pad ||
        indoor(x, y) !== room) return 'bounds/room';
      if (overlapsDoor(x, y, fitW, fitH)) return 'door';
      const intersectsCircle = (cx, cy, r) =>
        Math.hypot(Math.max(0, Math.abs(cx - x) - fitW), Math.max(0, Math.abs(cy - y) - fitH)) < r + pad;
      const intersectsRect = (left, top, w, h) =>
        x + fitW + pad > left && x - fitW - pad < left + w && y + fitH + pad > top && y - fitH - pad < top + h;
      const access = accessPoints.find((p) => intersectsCircle(p.x, p.y, p.r));
      if (access) return `access point ${access.x},${access.y} r${access.r}`;
      if (reserve) {
        const floor = map.floors.find((f) => f.roofed && f !== room && (() => {
          const inset = f.wallInset ?? 0;
          return intersectsRect(f.x - inset, f.y - inset, f.w + inset * 2, f.h + inset * 2);
        })());
        if (floor) return `building ${floor.name}`;
        const pool = map.water.find((w) => w.w && w.h
          ? intersectsRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h)
          : intersectsCircle(w.x, w.y, w.r));
        if (pool) return `water ${pool.x},${pool.y}`;
        const exit = map.extractions.find((e) => intersectsCircle(e.x, e.y, e.r));
        if (exit) return `extraction ${exit.id}`;
      }
      const solid = solids.find((s) => (s.f & F_MOVE) && (s.t === 1
        ? intersectsCircle(s.x, s.y, s.r)
        : intersectsRect(s.x, s.y, s.w, s.h)));
      if (solid) return `${solid.kind} solid ${Math.round(solid.x)},${Math.round(solid.y)}`;
      const visual = visualBlock(x, y, visualBox);
      return visual === true ? true : `visual: ${visual}`;
    };
    return { fits, box, visualBox, startedOnRoad, onRoad: (x, y) => onRoadAt(x, y, fitW, fitH) };
  };

  const offsets = { asset: mod.ASSET_NUDGE_OFFSETS, cargo: mod.CARGO_NUDGE_OFFSETS };

  // Props without a collision footprint (light strings, overhead dressing) still need a free
  // spot, so fall back to their visual box and skip adding a virtual solid for them.
  const collisionless = (k) => !mod.PROP_COLLISION_FOOTPRINT[k];
  const boxTableFor = (k) => collisionless(k)
    ? { ...mod.PROP_COLLISION_FOOTPRINT, [k]: mod.PROP_FOOTPRINT[k] ?? [50, 50] }
    : mod.PROP_COLLISION_FOOTPRINT;

  const accept = (x, y, box, vb, solid = true) => {
    if (solid) solids.push({ id: -1, t: 0, x: x - box.hw, y: y - box.hh, w: box.hw * 2, h: box.hh * 2,
      r: 0, f: F_MOVE, kind: 'asset', v: 0, stamp: 0, dead: false, hp: 0 });
    placedVisuals.push({ x, y, hw: vb.hw, hh: vb.hh, kind: 'placed' });
  };

  for (const spec of specs) {
    const parts = spec.split(':');
    const kind = parts[0], scaleArg = parts[1], rest = parts.slice(2).join(':');
    const scale = Number(scaleArg ?? 1);
    const loose = collisionless(kind);
    const table = boxTableFor(kind);
    if (rest.startsWith('scan:')) {
      const [x0, y0, x1, y1, step] = rest.slice(5).split(',').map(Number);
      const free = [];
      for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) {
        const { fits, onRoad } = makeChecker(x, y, 0, kind, scale, table, loose);
        if ((loose || !onRoad(x, y)) && fits(x, y) === true) free.push([x, y].join(','));
      }
      console.log(`scan ${kind} ${x0},${y0}..${x1},${y1} step ${step}: ${free.length} free`);
      console.log(free.join('  '));
      continue;
    }
    const [x, y, rotArg] = rest.split(',').map(Number);
    const rot = Number.isFinite(rotArg) ? rotArg : 0;
    const { fits, box, visualBox: vb, startedOnRoad, onRoad } = makeChecker(x, y, rot, kind, scale, table, loose);
    const at = fits(x, y);
    if (!startedOnRoad && at === true) {
      console.log(`OK       ${kind} ${x},${y} rot ${rot} box ${box.hw.toFixed(1)}x${box.hh.toFixed(1)}${loose ? ' (visual only)' : ''}`);
      accept(x, y, box, vb, !loose);
      continue;
    }
    const why = startedOnRoad ? 'road' : at;
    const grid = startedOnRoad ? offsets.cargo : offsets.asset;
    const offset = grid.find((o) => !onRoad(x + o.x, y + o.y) && fits(x + o.x, y + o.y) === true);
    if (offset) {
      const nx = x + offset.x, ny = y + offset.y;
      console.log(`BLOCKED  ${kind} ${x},${y} rot ${rot} (${why}${at === true ? '' : `; also ${at}`}) -> use ${nx},${ny}`);
      accept(nx, ny, box, vb, !loose);
    } else {
      console.log(`NO SPOT  ${kind} ${x},${y} rot ${rot} (${why})`);
    }
  }
} finally {
  await server.close();
}
