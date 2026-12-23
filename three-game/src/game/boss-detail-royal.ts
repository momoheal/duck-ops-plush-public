import type { EnemyType } from './data';

type Part = (shape: 'smooth' | 'round' | 'drum' | 'heroFur' | 'crown',
  dx: number, dy: number, z: number, w: number, h: number, d: number,
  color: string, yaw?: number, tilt?: number) => void;

const SIDES = [-1, 1] as const;

// Optional bodily expression only while an existing Nursery Thread has live brood.
export function nurseryCradle(link:{id:string;age:number;duration:number;units?:readonly {dead:boolean}[]}|undefined, quiet:boolean):number {
  if (quiet || link?.id!=='broodQueen' || !link.units?.some(child=>!child.dead)) return 0;
  if (!(link.age>0 && link.age<link.duration)) return 0;
  const t=Math.min(1,link.age/.24,(link.duration-link.age)/.30);
  return t*t*(3-2*t);
}

// Cosmetic, body-local layers. Kept on the same stamp path as the original
// clothes so aim, movement, hit tint, invisibility and rotations stay in sync.
export function stampRoyalBossDetail(part: Part, type: EnemyType, phase2: boolean, animT: number, walk: number, gesture = 0, cradle = 0): void {
  const beat = Math.sin(walk) * .11 + Math.sin(animT * 2.1) * .055;
  const pose = Math.max(0, Math.min(1, gesture));
  switch (type) {
    case 'broodQueen': {
      // Blush flower, velvet shoulder foliage and the woven rim of her basket.
      const moss = '#839c50', vein = '#c8d18a';
      // Bib leaves join at the neck; tips flex while the thick upper seam stays fixed.
      for (const side of SIDES) {
        const lift = side * beat + pose * .09 + cradle * .115;
        part('heroFur', .69, side * .43, .98, .69, .55, .55, '#688945', side * .27);
        part('smooth', .79, side * (.55-cradle*.092), .89 + lift, .47, .48, .29, '#9cb157', side * (.50-cradle*.18), -.22 - lift - cradle*.14);
        part('smooth', .864, side * (.60-cradle*.092), .87 + lift, .25, .34, .075, '#ccd479', side * (.54-cradle*.18), -.22 - lift - cradle*.14);
      }
      part('round', .945, 0, 1.04, .24, .25, .30, '#e3a45b');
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
        const swing = .14 * Math.sin(animT * 3.1) + pose * .17;
        const a = i * Math.PI / 2 + .25 + swing;
        part('smooth', -.19 + .145 * Math.cos(a), -.46 + .145 * Math.sin(a), 2.575,
          .225, .12, .174, '#ffe0d7', a, swing);
      }
      break;
    }
    case 'duckKing': {
      // Draped velvet mantle: broad folds remain captured under the shoulder
      // clasp even at the furthest flare of the lower hem.
      for (const side of SIDES) {
        const flare = side * beat + pose * .16;
        part('heroFur', -.57, side * .72, 1.18, .86, .48, .48, '#8758a0', side * .28);
        part('smooth', -.76, side * (.78 + flare * .24), .91 + flare * .20,
          .86, .71, .34, '#75398e', side * (.30 + flare), -.19 - flare);
        part('smooth', -.87, side * (.86 + flare * .23), .659 + flare * .20,
          .57, .16, .24, '#e0a54f', side * (.30 + flare), -.19 - flare);
        part('smooth', -.72, side * (.917 + flare * .21), .92 + flare * .20,
          .22, .45, .088, '#b879b3', side * (.33 + flare), -.19 - flare);
      }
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
      // Sewn ribbon loops and broad toy patches are readable at raid zoom.
      for (const side of SIDES) {
        const nod = side * beat + pose * .085;
        part('smooth', .74, side * .63, 1.07 + nod, .60, .44, .39, '#692b47', -side * .32, nod);
        part('heroFur', .90, side * .61, 1.08 + nod, .39, .35, .34, red, -side * .34, nod);
        part('smooth', .99, side * .63, 1.12 + nod, .145, .18, .16, '#d28291', -side * .28, nod);
        part('smooth', .48, side * .79, .81, .49, .39, .29, '#c38491', side * .38);
      }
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
      // Padded two-tone nemes falls fold from the existing cheek panels.
      // A broad collar rests on the breast and catches the same head-turn light.
      for (const side of SIDES) {
        const flex = side * beat * .54 + pose * .067;
        part('heroFur', .06, side * .687, 1.42, .78, .72, .35, '#1e6269', side * .18);
        part('smooth', .065, side * (.821 + flex * .21), 1.30 + flex,
          .63, .47, .19, '#cda35a', side * (.18 + flex), -.17 + flex);
        part('smooth', .13, side * (.883 + flex * .21), 1.37 + flex,
          .46, .31, .13, '#397e7c', side * (.18 + flex), -.17 + flex);
        part('smooth', .65, side * .44, 1.035, .57, .23, .60, '#d5a856', -side * .44);
        part('smooth', .72, side * .46, 1.143, .45, .131, .46, '#5caaa0', -side * .44);
      }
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
