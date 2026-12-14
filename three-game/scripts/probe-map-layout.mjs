// Layout audit for any map: silent relocation by withAssetCollisions(), and
// overlaps between props, cover solids, vehicles, pads, water and trees.
//   node scripts/probe-map-layout.mjs [mapId]   (default: every RAID_MAPS entry)
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const mod = await server.ssrLoadModule('/src/game/map.ts');
  const { VEHICLES } = await server.ssrLoadModule('/src/game/vehicles.ts');
  const {CONTAINER_DEFS} = await server.ssrLoadModule('/src/game/data.ts');
  const wanted = process.argv[2];
  const entries = mod.RAID_MAPS.filter((m) => !wanted || m.id === wanted);
  if (!entries.length) throw new Error(`unknown map id: ${wanted}`);

  for (const entry of entries) {
    const map = entry.build();
    const counts = {};
    for (const p of map.props) counts[p.kind] = (counts[p.kind] ?? 0) + 1;
    console.log(`\n=== ${entry.id} ${map.w}x${map.h} ===`);
    console.log(`props ${map.props.length} ${JSON.stringify(counts)}`);
    console.log(`trees ${map.trees.length} decor ${map.decor.length} solids ${map.solids.length} covers ${map.solids.filter(s => s.t === 0 && s.kind !== 'bound' && s.kind !== 'water').length}`);

    const problems = [];
    for (const m of map.propMoves ?? []) {
      const hint = m.near ? `; nearest free spot blocked by ${m.near}` : '';
      const here = m.at ? `; authored spot also hits ${m.at}` : '';
      problems.push(m.to
        ? `RELOCATED ${m.kind} ${m.from.join(',')} -> ${m.to.join(',')} (${m.why}${here}${hint})`
        : `DROPPED ${m.kind} ${m.from.join(',')} (${m.why}${here}${hint})`);
    }
    const box = (p) => {
      const f = mod.PROP_FOOTPRINT[p.kind] ?? [50, 50];
      const c = Math.abs(Math.cos(p.rot)), s = Math.abs(Math.sin(p.rot));
      return { hw: (f[0] * c + f[1] * s) * p.scale, hh: (f[0] * s + f[1] * c) * p.scale };
    };
    const hit = (ax, ay, ahw, ahh, bx, by, bhw, bhh) => Math.abs(ax - bx) < ahw + bhw && Math.abs(ay - by) < ahh + bhh;
    const tag = (p) => `${p.kind}@${Math.round(p.x)},${Math.round(p.y)}`;

    for (const p of map.props) {
      const { hw, hh } = box(p);
      for (const v of map.vehicleSpots ?? []) {
        const r = VEHICLES[v.kind].radius;
        const long = /^(range_|tank$|aav$|btr$|howitzer$|antiair$)/.test(v.kind) ? 100 : 95;
        const vertical = Math.abs(Math.sin(v.heading)) > 0.7;
        if (hit(p.x, p.y, hw, hh, v.x, v.y, vertical ? r : long, vertical ? long : r)) {
          problems.push(`prop ${tag(p)} overlaps vehicle ${v.kind}@${v.x},${v.y}`);
        }
      }
      for (const s of map.solids) {
        if (s.kind === 'asset' || s.kind === 'bound' || s.kind === 'water' || s.kind === 'container') continue;
        const ok = s.t === 0
          ? hit(p.x, p.y, hw, hh, s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2)
          : Math.hypot(p.x - s.x, p.y - s.y) < Math.max(hw, hh) + s.r;
        if (ok) problems.push(`prop ${tag(p)} overlaps ${s.kind} solid@${Math.round(s.x)},${Math.round(s.y)}`);
      }
      for (const w of map.water) {
        const ok = w.w && w.h
          ? hit(p.x, p.y, hw, hh, w.x, w.y, w.w / 2, w.h / 2)
          : Math.hypot(p.x - w.x, p.y - w.y) < Math.max(hw, hh) + w.r;
        if (ok) problems.push(`prop ${tag(p)} overlaps water`);
      }
      for (const o of map.props) {
        if (o === p) continue;
        const ob = box(o);
        if (hit(p.x, p.y, hw, hh, o.x, o.y, ob.hw, ob.hh)) problems.push(`prop ${tag(p)} overlaps prop ${tag(o)}`);
      }
      for (const t of map.trees) {
        if (Math.hypot(p.x - t.x, p.y - t.y) < Math.max(hw, hh) + t.r) problems.push(`prop ${tag(p)} overlaps tree@${t.x},${t.y}`);
      }
      for (const c of map.containers) {
        // A removable chamber roof encloses loot. Test the actual walls and doorway instead.
        const room = mod.pyramidChamberAt(map,c.x,c.y);
        if(p.kind==='pyramid_plush' && mod.belongsToPyramidChamber(p,room)){
          const {w,h}=CONTAINER_DEFS[c.type];
          if(map.solids.some(s=>s.kind==='wall' && hit(c.x,c.y,w/2,h/2,s.x+s.w/2,s.y+s.h/2,s.w/2,s.h/2)) ||
             map.containers.some(o=>o!==c && hit(c.x,c.y,w/2,h/2,o.x,o.y,CONTAINER_DEFS[o.type].w/2,CONTAINER_DEFS[o.type].h/2)) ||
             (Math.abs(c.x-p.x)<w/2+16 && c.y+h/2>room.y+room.h-48))
            problems.push('Blocked chamber loot '+c.x+','+c.y);
          continue;
        }
        if (Math.hypot(p.x - c.x, p.y - c.y) < Math.max(hw, hh) + 30) problems.push(`prop ${tag(p)} overlaps container ${c.type}@${c.x},${c.y}`);
      }
      for (const sp of map.spawns) {
        if (Math.hypot(p.x - sp.x, p.y - sp.y) < Math.max(hw, hh) + 48) problems.push(`prop ${tag(p)} overlaps spawn@${sp.x},${sp.y}`);
      }
      for (const e of map.extractions) {
        if (Math.hypot(p.x - e.x, p.y - e.y) < Math.max(hw, hh) + e.r) problems.push(`prop ${tag(p)} overlaps extraction ${e.id}@${e.x},${e.y}`);
      }
      for (const f of map.floors) {
        // Props may stand inside a building, but not inside its wall band.
        const inset = f.wallInset ?? 0;
        if (p.x > f.x - inset && p.x < f.x + f.w + inset && p.y > f.y - inset && p.y < f.y + f.h + inset &&
          !map.floors.some(g => g !== f && p.x > g.x + 18 && p.x < g.x + g.w - 18 && p.y > g.y + 18 && p.y < g.y + g.h - 18)) {
          const edge = Math.min(p.x - f.x, f.x + f.w - p.x, p.y - f.y, f.y + f.h - p.y);
          if (edge < Math.max(hw, hh) + 18) problems.push(`prop ${tag(p)} sits in the wall band of ${f.name}`);
        }
      }
      for (const d of map.doors ?? []) {
        if (Math.hypot(p.x - d.x, p.y - d.y) < Math.max(hw, hh) + Math.max(d.hw, d.hh) + 20) problems.push(`prop ${tag(p)} blocks door@${Math.round(d.x)},${Math.round(d.y)}`);
      }
    }
    for (const t of map.trees) {
      for (const v of map.vehicleSpots ?? []) {
        if (Math.hypot(t.x - v.x, t.y - v.y) < t.r + 100) problems.push(`tree@${t.x},${t.y} overlaps vehicle ${v.kind}@${v.x},${v.y}`);
      }
    }
    console.log(problems.length ? 'PROBLEMS:\n' + [...new Set(problems)].join('\n') : 'problems: []');
  }
} finally {
  await server.close();
}
