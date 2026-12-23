/**
 * R11 — civic fixtures stitched from locally dyed cloth. All prop placement,
 * colliders, visibility, original street-lamp glow, and bespoke R4/R5 models
 * stay owned by the existing game. Cached stamp plans have no per-frame trig.
 */
type Shape = 'block' | 'drum' | 'round' | 'plushPanel' | 'crown';
type StampRow = [Shape, number, number, number, number, number, number, string];
type Part = (...row: StampRow) => void;
type Pigment = readonly [cord: string, shade: string, panel: string, accent: string, thread: string];
type CivicKind = 'street_lamp' | 'royal_lantern' | 'bus_stop' | 'signpost' | 'bench_park' | 'trash_bin' | 'bollard';

const pigments: Readonly<Record<string, Pigment>> = {
  island:     ['#4b6659', '#323f38', '#46867b', '#c5794d', '#f1d8a6'],
  spool:      ['#735b44', '#4c3d37', '#81906b', '#bf7351', '#edce94'],
  skerries:   ['#355968', '#293f47', '#49888c', '#bb644d', '#f0c996'],
  harbor:     ['#395558', '#273a3c', '#6c837d', '#b7754e', '#eed6ab'],
  foundry:    ['#5c5353', '#3e3737', '#947a60', '#bc6149', '#efd098'],
  hatchery:   ['#573e4d', '#362b37', '#63765c', '#a86c80', '#eed4a5'],
  outpost:    ['#647780', '#364951', '#9bb6bd', '#936757', '#f2e5c5'],
  mausoleum:  ['#67424e', '#463443', '#836f8d', '#ac7554', '#f2d598'],
  airbase:    ['#435d5e', '#303d42', '#6f8478', '#b78657', '#e0d6ae'],
  desert:     ['#775841', '#47382d', '#528584', '#bb7358', '#f0d19c'],
  playland:   ['#71546d', '#4d3a53', '#639091', '#be7885', '#f7ddb0'],
  bedroom:    ['#645078', '#483653', '#6d83a1', '#c58a73', '#f6ddab'],
  vehicleRange:['#535e54','#363e36', '#7e8e72', '#b98053', '#ddd1a1'],
};
const defaultPigment = pigments.island;

const plans = new Map<Pigment, Map<CivicKind, readonly StampRow[]>>();
function staticPlan(kind: CivicKind, p: Pigment): readonly StampRow[] {
  let family = plans.get(p);
  if (!family) plans.set(p, family = new Map());
  const previous = family.get(kind);
  if (previous) return previous;
  const rows: StampRow[] = [];
  const a: Part = (...row) => { rows.push(row); };
  const [cord, shade, panel, accent, thread] = p;
  switch (kind) {
    case 'street_lamp':
      // Same one-sided lantern and lens position as the original. New parts
      // are below the lens; do not fill in or duplicate its existing glow.
      a('drum', 0, 0, 2.5, 12, 5, 12, shade);
      a('drum', 0, 0, 28, 5.6, 51, 5.6, cord);
      a('drum', 0, 0, 7.5, 8, 7, 8, panel);
      a('drum', 0, 0, 40, 6.8, 3.7, 6.8, accent);
      a('plushPanel', 6, 0, 50.9, 16, 4.6, 4.6, cord);
      a('drum', 10, 0, 53.1, 12.4, 2.8, 12.4, shade);
      a('drum', 10, 0, 52, 10.1, 3, 10.1, thread);
      break;
    case 'royal_lantern':
      a('drum', 0, 0, 3.5, 17.5, 7, 17.5, shade);
      a('drum', 0, 0, 17.5, 6, 25, 6, cord);
      a('drum', 0, 0, 26.5, 15.6, 3.8, 15.6, shade);
      a('plushPanel', 0, 0, 35.8, 15.2, 16, 15.2, '#d99255');
      for (const dx of [-7, 7]) for (const dy of [-7, 7])
        a('block', dx, dy, 35.8, 1.8, 18, 1.8, cord);
      a('drum', 0, 0, 44.9, 18, 3.6, 18, thread);
      a('crown', 0, 0, 47.6, 22, 8.8, 22, accent);
      break;
    case 'signpost':
      a('drum', 0, 0, 3.3, 13, 6.6, 13, shade);
      a('drum', 0, 0, 28, 5.8, 48.5, 5.8, cord);
      a('drum', 0, 0, 49.9, 8.2, 4.6, 8.2, thread);
      // Two unequal signs stitched to the same post, no new text or arrow
      // direction. The old rectangular sign positions are respected.
      a('plushPanel', -2.5, 7, 45.5, 54, 10.8, 4, shade);
      a('plushPanel', -2.5, 8.7, 45.6, 51, 8.7, 2, panel);
      a('plushPanel', -3.5, 9.95, 47.4, 38, 1.2, .7, thread);
      a('round', -22, 9.95, 45, 3.1, 3.1, 1.1, thread);
      a('plushPanel', 3.5, -9.5, 34.2, 45, 9.8, 4.3, shade);
      a('plushPanel', 3.5, -8.15, 34.2, 41.5, 7.3, 2.5, accent);
      a('plushPanel', 5.5, -6.65, 36.1, 25, 1.1, .8, thread);
      break;
    case 'bus_stop':
      // Replace the slab with a layered awning and two sewn seat cushions.
      for (const x of [-32, 32]) {
        a('drum', x, -12, 3.3, 8, 6.6, 8, shade);
        a('plushPanel', x, -12, 22, 5.2, 44, 5.2, cord);
      }
      a('plushPanel', 0, -13, 25, 63.5, 26, 3, shade);
      a('plushPanel', 0, -11.8, 25.4, 59, 22, 2.6, panel);
      a('plushPanel', 0, -10.2, 34.2, 47, 1.9, .8, thread);
      a('plushPanel', 0, 0, 44.5, 75.8, 5.7, 35.8, cord);
      a('plushPanel', 0, 0, 46.0, 71.8, 4.0, 32, panel);
      a('plushPanel', 0, 14.6, 45.8, 70, 2.1, 3.8, thread);
      a('plushPanel', 0, 3, 15.8, 49, 4.8, 10.8, shade);
      a('plushPanel', -11.8, 3, 19.0, 22.4, 3.4, 10.5, accent);
      a('plushPanel',  11.8, 3, 19.0, 22.4, 3.4, 10.5, accent);
      a('plushPanel', 29, 14.7, 26, 12, 12, 3, thread);
      a('drum', 30, -16, 19.5, 4, 39, 4, shade);
      a('plushPanel', 28.5, -15.7, 37, 19, 18, 3, shade);
      a('plushPanel', 28.5, -13.7, 38.8, 14, 4, 1.2, thread);
      a('plushPanel', 28.5, -13.7, 32.6, 9, 2, 1.2, accent);
      break;
    case 'bench_park':
      for (const dx of [-21, 21]) {
        a('plushPanel', dx, 5, 7, 4, 14, 4, shade);
        a('plushPanel', dx, -7, 15.7, 4, 23, 4, cord);
      }
      a('plushPanel', 0, 0, 17.1, 53.8, 3.5, 18.8, cord);
      a('plushPanel', 0, 2, 19.7, 48.8, 3.6, 14, panel);
      a('plushPanel', 0, -7.4, 30.3, 51.5, 5.4, 6.8, panel);
      a('plushPanel', 0, -3.7, 31.0, 43, 1.2, 1.4, thread);
      for (const dx of [-17, 17]) a('round', dx, -3.2, 30, 3.4, 3.4, 1.3, accent);
      break;
    case 'trash_bin':
      a('drum', 0, 0, 2.5, 21, 5, 21, shade);
      a('drum', 0, 0, 13, 23.6, 24.5, 23.6, panel);
      a('drum', 0, 0, 25.4, 27.8, 4.7, 27.8, cord);
      a('drum', 0, 0, 27.7, 25.2, 1.4, 25.2, thread);
      a('plushPanel', 0, -2.6, 29, 11.6, 1.7, 6.2, shade);
      a('plushPanel', 0, 11, 14, 10.8, 7.2, 2.1, cord);
      a('plushPanel', 0, 12.3, 14.2, 6.8, 1.1, 1.1, thread);
      break;
    case 'bollard':
      a('drum', 0, 0, 2.8, 13.8, 5.6, 13.8, shade);
      a('drum', 0, 0, 26.4, 8.9, 48.4, 8.9, cord);
      for (const z of [15.5, 35.2]) a('drum', 0, 0, z, 9.6, 4.2, 9.6, thread);
      a('drum', 0, 0, 51.8, 10.5, 4.4, 10.5, accent);
      break;
  }
  family.set(kind, rows);
  return rows;
}

export function stampCivicR11(mapId: string, kind: string, part: Part): boolean {
  switch (kind) {
    case 'street_lamp': case 'royal_lantern': case 'bus_stop':
    case 'signpost': case 'trash_bin': case 'bollard':
      break;
    case 'bench_park':
      // Specialized Duck Town benches, including its civic plaza details,
      // remain owned by townPostProp / drawRuralProp.
      if (mapId === 'island') return false;
      break;
    default: return false;
  }
  const swatch = Object.prototype.hasOwnProperty.call(pigments, mapId) ? pigments[mapId] : defaultPigment;
  for (const row of staticPlan(kind, swatch)) part(...row);
  return true;
}
