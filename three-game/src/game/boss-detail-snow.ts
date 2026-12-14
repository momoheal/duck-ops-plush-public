import type { EnemyType } from './data';

type SnowDetailPart = (shape: 'smooth' | 'round' | 'block' | 'drum' | 'heroFur' | 'plushPanel', dx: number, dy: number, z: number, w: number, h: number, d: number, color: string, yaw?: number, lift?: number) => void;

/** Sewn trim and accessories in the same body-local frame as the existing outfit. */
export function stampSnowBossDetail(
  part: SnowDetailPart, type: EnemyType, phase2: boolean, animT: number, walk: number,
): void {
  if (type === 'frostMarshal') {
    part('heroFur', .03, 0, 1.926, 1.25, .22, 1.35, '#d5e9e5');
    part('smooth', .805, 0, 2.117, .15, .12, .94, '#9ed7e4');
    for (const side of [-1, 1]) {
      part('smooth', .13, side*.649, 1.957, .41, .19, .16, '#e9f3e9');
      part('smooth', .13, side*.671, 1.874, .30, .26, .135, '#bdced0');
      part('smooth', -.77, side*.599, 1.362, .57, .14, .16, '#d8ebe7', side*.28);
      part('smooth', -.944, side*.691, 1.177, .44, .13, .14, '#cbe2e1', side*.34);
      part('smooth', -.991, side*.731, .903, .34, .14, .14, '#bdd6d6', side*.24);
      for (const x of [.30, .49, .68])
        part('smooth', x, side*.46, 1.229, .086, .037, .14, '#d7dddd', side*.19);
      if (!phase2) part('drum', -.20, side*.78, .967, .51, .08, .51, '#a5d2dd');
    }
    part('smooth', .865, 0, 1.157, .14, .26, .35, '#c5e5ea');
    part('smooth', .935, 0, 1.159, .083, .14, .21, '#5f8b9c');
  } else if (type === 'ironGuard') {
    part('smooth', .81, 0, 2.211, .39, .20, 1.04, '#ac6154');
    part('smooth', 1.021, 0, 1.997, .093, .091, .87, '#ae7351');
    for (const side of [-1, 1]) {
      part('smooth', .15, side*.719, 2.291, .34, .22, .29, '#b55d47');
      part('smooth', .34, side*.647, 1.771, .50, .19, .21, '#8f6360', side*.22);
      part('smooth', -.1, side*1.05, 1.297, .71, .25, .17, '#714950');
      part('smooth', .26, side*1.07, 1.423, .44, .18, .18, '#b37255', side*.14);
      for (const x of [.08, .27, .46])
        part('smooth', x, side*1.15, 1.42, .083, .088, .056, '#e8b97c');
      if (!phase2) part('drum', -.3, side*.85, 1.169, .63, .07, .63, '#734451');
    }
    const h = phase2 ? 1.35 : 2.2;
    for (const y of [-1.115, -.125])
      part('smooth', 1.279, y, .1+h*.51, .108, h-.38, .11, phase2 ? '#857174' : '#a88d67');
    part('smooth', 1.30, -.62, .289, .09, .14, 1.03, '#a88d67');
  } else if (type === 'flameAce') {
    part('smooth', -.695, -.11, 1.735, .17, .29, .38, '#ad442d');
    part('smooth', -1.017, -.19, 1.462, .13, .13, .45, '#f7b16a', .12 + .08*Math.sin(walk));
    part('smooth', -.75, .13, 1.949, .11, .12, .41, '#e98542');
    for (const side of [-1, 1]) {
      part('smooth', .14, side*.656, 1.835, .30, .33, .12, '#b98758');
      part('smooth', .919, side*.36, 2.19, .108, .214, .246, '#905e34');
      part('smooth', .965, side*.36, 2.19, .056, .163, .199, '#4d4f59');
      part('smooth', .992, side*.33, 2.228, .034, .064, .07, '#e5b972');
      part('smooth', -.125, side*.876, .991, .58, .15, .15, '#e19c4f', side*.11);
      part('smooth', -.22, side*.88, .924, .155, .16, .085, '#8c4233');
      part('drum', -.81, side*.57, 1.619, .54, .091, .54, '#bc8053');
      part('drum', -.81, side*.57, .992, .535, .072, .535, '#8e5a45');
      part('smooth', -1.056, side*.57, 1.28, .096, .38, .27, '#a46943');
      part('smooth', -1.097, side*.57, 1.30, .047, .125, .157, '#e3a969');
    }
  } else if (type === 'radarWarden') {
    part('smooth', .18, 0, 2.341, .86, .19, .75, '#508597');
    part('smooth', .95, 0, 1.991, .18, .082, .78, '#b3dade');
    part('smooth', .96, 0, 1.847, .16, .070, .81, '#43829b');
    for (const side of [-1, 1]) {
      part('smooth', .42, side*.643, 1.871, .40, .28, .12, '#e4e4d0');
      part('drum', .03, side*.48, 2.388, .14, .079, .14, '#729db8');
      part('drum', .03, side*.48, 2.555, .153, .10, .153, '#73a4bf');
      part('smooth', -.72, side*.601, 1.129, .48, .31, .15, '#557c89');
      part('smooth', -.72, side*.667, 1.159, .33, .11, .064, '#8facb1');
      for (const x of [-1.08, -.96])
        part('smooth', x, side*.621, 1.315, .071, .12, .081, '#9eaaa1');
    }
    const sweep = animT*2.2;
    part('smooth', -.97, 0, 2.016, .71, .07, .23, '#9ac5c6', sweep);
    part('smooth', -.97, 0, 2.063, .27, .064, .137, '#6cabb8', sweep);
    part('smooth', -.50, 0, 1.002, .21, .18, .64, '#759c9c');
  }
}
