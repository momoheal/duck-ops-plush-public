import type { EnemyType } from './data';

type Part = (shape: 'smooth' | 'round' | 'drum' | 'heroFur' | 'crown',
  dx: number, dy: number, z: number, w: number, h: number, d: number,
  color: string, yaw?: number, tilt?: number) => void;

const SIDES = [-1, 1] as const;

// Cosmetic, body-local layers. Kept on the same stamp path as the original
// clothes so aim, movement, hit tint, invisibility and rotations stay in sync.
export function stampRoyalBossDetail(part: Part, type: EnemyType, phase2: boolean, animT: number, walk: number): void {
  switch (type) {
    case 'broodQueen': {
      // Blush flower, velvet shoulder foliage and the woven rim of her basket.
      const moss = '#839c50', vein = '#c8d18a';
      for (const side of SIDES) {
        part('smooth', -.13, side * .86, 1.00, .74, .26, .24, '#445d35', side * .22);
        if (!phase2) {
          part('smooth', -.24, side * .92, 1.30, .71, .24, .24, moss, side * .29, -.26);
          part('smooth', -.23, side * 1.003, 1.36, .51, .073, .102, vein, side * .29, -.26);
          part('smooth', -.53, side * .93, 1.42, .39, .15, .22, '#9cb262', side * .58);
        }
        for (let j = 0; j < 5; j++) {
          const a = .43 + j * .51;
          part('smooth', -.84 + .48 * Math.cos(a), side * .625 * Math.sin(a), 1.545,
            .205, .11, .15, j % 2 ? '#ba8953' : '#d2a067', side * (a + Math.PI / 2));
        }
      }
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + .25 + .025 * Math.sin(animT * 2.2);
        part('smooth', -.19 + .145 * Math.cos(a), -.46 + .145 * Math.sin(a), 2.575,
          .165, .08, .12, '#ffe0d7', a);
      }
      break;
    }
    case 'duckKing': {
      // Upholstered ermine collar, gold cord along the cloak and crown jewels.
      for (const side of SIDES) {
        part('smooth', -.52, side * .844, 1.40, .74, .135, .19, '#e2ba73', side * .13);
        part('smooth', -.61, side * .773, .89, .44, .74, .17, '#806095', side * .12);
        part('smooth', -.65, side * .853, .65, .40, .12, .12, '#e4ba68', side * .12);
        for (let i = 0; i < 3; i++) {
          part('round', -.67 + .187 * i, side * (.70 + i * .064), 1.64 + (i % 2) * .027,
            .087, .091, .085, '#7a5450');
        }
        part('round', -.208, side * .777, 1.53, .21, .19, .21, '#efca70');
        part('round', -.174, side * .828, 1.548, .14, .113, .125, '#ad4568');
      }
      part('drum', .24, 0, 2.224, 1.13, .053, 1.13, '#f0c46f');
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5, x = .24 + .43 * Math.cos(a), y = .43 * Math.sin(a);
        part('round', x, y, 2.566, .104, .139, .104, i === 0 ? '#f4cd76' : '#d9a552');
      }
      break;
    }
    case 'teddyBear': {
      // Ribbon collar, rounded embroidered rosette and piped velvet coat.
      const red = phase2 ? '#9c2849' : '#b84763';
      for (const side of SIDES) {
        part('heroFur', -.04, side * .817, 1.26, .85, .38, .35, '#f2d3bd', side * .20);
        part('smooth', -.17, side * 1.003, 1.11, .77, .13, .16, '#bc7289', side * .18);
        part('smooth', .53, side * .51, 1.15, .45, .15, .21, red, -side * .36);
        part('smooth', .72, side * .24, 1.105, .39, .15, .24, '#d39799', -side * .42);
        for (let j = 0; j < 3; j++)
          part('smooth', -.37 + j * .15, side * (1.038 - j * .010), 1.17,
            .081, .043, .034, '#f2b495', side * .27);
      }
      const stitch = .025 * Math.sin(walk);
      part('round', .839, -.37, 1.053, .21, .25, .26, '#e9ba75');
      part('smooth', .928, -.37, 1.057, .087, .172, .176, red);
      part('round', .965, -.407, 1.094 + stitch, .031, .044, .046, '#f6ccba');
      part('round', .965, -.334, 1.094 + stitch, .031, .044, .046, '#f6ccba');
      part('round', .965, -.37, 1.057 + stitch, .031, .048, .067, '#f6ccba');
      break;
    }
    case 'pharaohFalcon': {
      // Contrasting woven edge on the headdress; nested beads trace the bib.
      for (const side of SIDES) {
        for (let i = 0; i < 4; i++) {
          part('smooth', -.011, side * (.77 + i * .011), 1.81 - i * .259,
            .43, .057, .088, i % 2 ? '#edc581' : '#cdad6d', side * .14);
        }
        for (let i = 0; i < 3; i++) {
          part('round', .726 + .027 * i, side * (.34 + .151 * i), 1.145 - .027 * i,
            .124, .10, .11, i % 2 ? '#5db3aa' : '#f2ca7d');
        }
        part('smooth', -.27, side * .75, 1.26, .62, .19, .24, '#559591', side * .33);
        part('smooth', -.21, side * .842, 1.31, .43, .069, .105, '#d5b271', side * .33);
      }
      part('smooth', .932, 0, 1.312, .091, .078, .09, '#9fe7ca');
      break;
    }
  }
}
