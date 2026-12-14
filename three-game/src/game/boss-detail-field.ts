// Decorative costume layers in the actor's own normalized part coordinates.
type FieldPart = (
  shape: 'smooth' | 'round' | 'drum' | 'block', dx: number, dy: number, z: number,
  w: number, h: number, d: number, color: string, yaw?: number, pitch?: number,
) => void;

export function stampFieldBossDetail(part: FieldPart, type: string, phase2: boolean, animT: number, walk: number): void {
  if (type === 'harvest') {
    // Double-rolled brim and braided crown; keep the floppy straw silhouette.
    part('round', .35, 0, 2.34, 2.43, .09, 2.43, '#d99442');
    part('round', .35, 0, 2.38, 2.34, .066, 2.34, '#ffe09b');
    part('drum', .35, 0, 2.52, 1.54, .062, 1.54, '#f29a58');
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const a = side * (.42 + i * .56);
        part('smooth', .35 + Math.cos(a) * 1.11, Math.sin(a) * 1.11, 2.406,
          .13, .047, .054, '#b67344', a + .8);
      }
      // Apron tabs are anchored across the front breast of the fabric body.
      part('smooth', .71, side * .37, 1.16, .23, .56, .2, '#707e65', side * .18, -.23);
      part('round', .83, side * .37, 1.03, .118, .13, .117, '#e6aa59');
    }
    part('smooth', .88, 0, .76, .23, .50, .59, '#897c5d');
    part('smooth', 1, -.13, .83, .06, .19, .22, '#efc587', -.2);
    part('smooth', -.58, 0, 2.46 + Math.sin(walk) * .025, .48, .14, .24, '#f4b756', -.35, -.27);
  } else if (type === 'goose') {
    for (const side of [-1,1]) {
      // Soft rims and glints hug the existing lenses; phase-two eyes remain clear.
      part('smooth', 1.06, side * .34, 2.45, .15, .063, .42, '#494a3d', -side * .24);
      part('smooth', 1.06, side * .355, 2.23, .16, .055, .36, '#53493a', -side * .24);
      part('round', .57, side * .507, 2.346, .129, .116, .085, '#a38d5e');
      part('smooth', -.46, side * .72, 1.17, .66, .12, .17, '#ac9e70', side * .09);
      part('smooth', .19, side * .53, .83, .7, .10, .18, '#7f9167', -side * .27);
      for (let i = 0; i < 3; i++)
        part('round', .53 + i * .12, side * (.56 - .05 * i), .62, .071, .08, .073, '#abb385');
    }
    part('round', .34, -.677, 2.32, .19, .24, .074, '#6c7864');
    part('round', .23, -.60, 2.78, .101, .104, .095, '#bd9f5f');
    part('smooth', -1.20, 0, 1.16, .21, .17, .86, '#829069');
  } else if (type === 'harborBoss') {
    if (!phase2) {
      part('round', .18, 0, 2.186, 1.49, .097, 1.48, '#be985c');
      part('round', .10, 0, 2.45, .98, .16, 1.19, '#658298');
      part('round', .98, 0, 2.12, .26, .069, .69, '#6a6650');
      for (const side of [-1, 1])
        part('round', .52, side * .55, 2.22, .102, .13, .108, '#e2bc70');
    }
    for (const side of [-1, 1]) {
      part('smooth', -.12, side * 1.11, 1.18, .59, .12, .20, '#ebc37d');
      for (let i=0;i<3;i++)
        part('smooth', -.315 + i * .15, side * 1.188, 1.13, .079, .145, .065, '#b3824d');
      part('smooth', -.83, side * .744, 1.06, .72, .10, .24, '#597d89', side * .22);
      part('round', .75, side * .32, 1.44, .091, .085, .091, '#f0d295');
    }
    part('smooth', -1.28, 0, 1.05, .15, .50, .62, '#3c6780');
    part('smooth', -1.365, 0, 1.06, .072, .084, .46, '#be985c');
  } else if (type === 'foundryBoss') {
    // Copper-colored plush edges leave the side stacks and transition panels intact.
    part('round', .26, 0, 2.075, 1.50, .088, 1.51, '#bc804e');
    part('smooth', .39, 0, 2.41, .62, .105, .20, '#deb37a');
    for (const side of [-1, 1]) {
      const ring = side < 0 ? 2.39 : 2.08;
      part('drum', -.95, side * .51, ring, .479, .086, .479, '#bb7952');
      part('round', .78, side * .48, 2.25, .15, .19, .12, '#c78c5c');
      part('smooth', -.12, side * 1.252, 1.27, .51, .19, .095, '#a17154');
      for (let i = 0; i < 3; i++)
        part('round', -.32 + i * .19, side * 1.294, 1.29, .076, .074, .055, '#d5a274');
      part('smooth', -1.435, side * .42, 1.36, .09, .62, .11, '#86583f');
      if (!phase2)
        part('smooth', 1.164, side * .56, .96, .073, .32, .109, '#d3a174');
    }
    part('smooth', -1.45, 0, 1.685, .082, .055, .74, Math.sin(animT * 4) > 0 ? '#d29963' : '#bc8056');
  }
}
