// Low-cover art only. All physics, overlaps, and visibility inputs stay in render3d's existing callers.
type Fabric = Readonly<{
  foot: string; welt: string; body: string; alternate: string; accent: string;
  nap: string; napAccent: string; thread: string;
}>;
const oat: Fabric = {
  foot:'#6c6450', welt:'#9c825d', body:'#ae936b', alternate:'#bca37a', accent:'#868369',
  nap:'#c4ad84', napAccent:'#a5a287', thread:'#dbc7a3',
};
const marina: Fabric = {
  foot:'#475c5c', welt:'#748784', body:'#8ea49c', alternate:'#9caba1', accent:'#7d8689',
  nap:'#b5bfb2', napAccent:'#a3a9a4', thread:'#ded2ac',
};
const fleece: Fabric = {
  foot:'#576b73', welt:'#879d9e', body:'#a0b2af', alternate:'#aebfba', accent:'#78969e',
  nap:'#cad0c4', napAccent:'#b1c2c2', thread:'#e0ded0',
};
const fabric: Readonly<Record<string, Fabric>> = {
  island:oat,
  spool:{...oat, foot:'#69664e', welt:'#a49061', accent:'#929373'},
  harbor:marina,
  skerries:{...marina, foot:'#526c63', welt:'#82978b', body:'#96aa91', alternate:'#a1b29b', accent:'#6e9290'},
  hatchery:{...marina, foot:'#555f4e', welt:'#859075', body:'#929c7c', alternate:'#a2a986', accent:'#66837d', nap:'#b4b89c'},
  foundry:{...oat, foot:'#6a564c', welt:'#a0775e', body:'#aa886c', alternate:'#b69a7d', accent:'#7a8983', nap:'#bbab8d'},
  desert:{...oat, foot:'#806749', welt:'#a78a60', body:'#c1a075', alternate:'#c9ac82', accent:'#8f967c', nap:'#d1b590'},
  playland:{...oat, foot:'#776479', welt:'#a08390', body:'#b59a9e', alternate:'#bba8ab', accent:'#8c9c98', nap:'#d2b4ab', napAccent:'#b6bfab'},
  outpost:fleece, airbase:fleece,
  mausoleum:{...fleece, foot:'#5e596f', welt:'#8c7f91', body:'#9d8e9e', alternate:'#a89bad', accent:'#7c8f98', nap:'#beb0b1', thread:'#e0ceaa'},
  vehicleRange:oat,
};
type Part = (shape: 'block' | 'round', u: number, v: number, z: number,
             width: number, height: number, depth: number, color: string) => void;

/**
 * A fitted soft bumper, not little spheres piled one on top of another:
 * a single dark hem anchors shallow stuffed pockets, gathered at woven tabs.
 * Uses only the old round and block batches. Kept in the previous L×D×.955h envelope.
 */
export function stampQuiltedBarricade(mapId: string, length: number, depth: number, height: number, part: Part) {
  if (!(length > 0 && depth > 0 && height > 0)) return;
  const f = fabric[mapId] ?? oat;
  const h = Math.min(height, 45);
  const count = Math.max(2, Math.round(length / 37));
  const step = length / count;
  const width = step * .968;
  part('block', 0, 0, h*.179, length, h*.358, depth, f.foot);
  part('block', 0, 0, h*.354, length*.993, h*.081, depth*.99, f.welt);
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) * .5) * step;
    const v = depth * (i % 2 === 0 ? -.020 : .015);
    const accent = i === Math.floor(count / 2);
    // Overlap the belt, and dome the satchel just slightly so the seam is on the cloth.
    part('block', u, v, h*.618, width, h*.598, depth*.925,
      accent ? f.accent : i % 2 === 0 ? f.body : f.alternate);
    part('round', u - width*.045, v - depth*.023, h*.903, width*.77, h*.100, depth*.65,
      accent ? f.napAccent : f.nap);
    const stitchY = depth * .310;
    part('block', u-width*.20, v+stitchY, h*.917, width*.17, h*.036, depth*.051, f.thread);
    part('block', u+width*.02, v+stitchY, h*.918, width*.14, h*.037, depth*.051, f.thread);
    if (accent) {
      // Shallow offset tab. Below the top the facing still reads as a sewn pocket.
      part('block', u+width*.22, v+depth*.425, h*.698, width*.21, h*.255, depth*.075, f.welt);
      part('block', u+width*.22, v+depth*.460, h*.733, width*.113, h*.037, depth*.016, f.thread);
    }
  }
}
