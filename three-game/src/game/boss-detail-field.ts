// Decorative costume layers in the actor's own normalized part coordinates.
type FieldPart = (
  shape: 'smooth' | 'round' | 'drum' | 'block', dx: number, dy: number, z: number,
  w: number, h: number, d: number, color: string, yaw?: number, pitch?: number,
) => void;

export function stampFieldBossDetail(part: FieldPart, type: string, phase2: boolean, animT: number, walk: number, gesture = 0): void {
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
  const g = Math.min(1, Math.max(0, gesture || 0));
  const sway = Math.sin(animT * 3.4 + walk * .7);
  const seam = (x0: number,y0: number,x1: number,y1: number,z: number,thick: number,ink: string) => {
    part('smooth',(x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0)+thick,thick,thick,ink,Math.atan2(y1-y0,x1-x0));
  };
  const hem = (x:number,y:number,z:number,dy:number,ink:string) => {
    for (let j=-2;j<=2;j++) part('round',x,y+j*dy,z,.065,.067,.07,ink);
  };
  if (type==='harvest') {
    // Wide overlapping canvas bib and soft pocket read from the high raid camera.
    part('smooth',.73,0,.72,.49,.76,1.09,'#31585a');
    part('smooth',.87,0,.74,.34,.68,.98,'#84a28b');
    part('smooth',1.01,0,.60,.19,.37,.65,'#b6aa79');
    part('smooth',1.09,0,.71,.105,.105,.61,'#f0ca88'); hem(1.103,0,.48,.101,'#7d7359');
    for (const side of [-1,1]) {
      part('smooth',.71,side*.42,1.04,.44,.65,.20,'#d46442',-.10*side,-.23);
      part('round',.91,side*.41,1.11,.127,.145,.134,'#ffd88d');
    }
    // Cross-tied straw shoulder sheaf; individual leaf ends flex off its fixed knot.
    const flex = .075*sway+.14*g;
    part('round',-.27,-.87,1.28,.70,.42,.54,'#9e613e');
    part('round',-.28,-1.00,1.36,.63,.24,.47,'#e3aa62');
    seam(-.55,-1.09,-.025,-.90,1.47,.113,'#734d42');
    for(let j=0;j<5;j++){
      const reach=.42+j*.085, fan=(j-2)*.13;
      part('smooth',-.20-reach*.42,-1.04+fan+flex*.37,1.47+reach*.36+flex,.68,.12,.16,j%2?'#f1c36d':'#df9b4d',.17+fan,-.22-flex);
    }
    part('round',-.21,-1.03,1.54,.18,.17,.19,'#b5533f');
  } else if (type==='goose') {
    // Broad folded messenger collar and a distinct canvas satchel on the off-wing.
    part('smooth',.39,0,1.46,.72,.30,.90,'#37554a');
    for (const side of [-1,1]) {
      part('smooth',.65,side*.30,1.48,.61,.29,.38,'#b0aa7b',-side*.45,.11);
      part('smooth',.80,side*.31,1.43,.42,.1,.28,'#74846b',-side*.45);
    }
    const settle=.065*sway-.085*g;
    seam(.56,-.13,-.61,.69,1.13,.19,'#a38053');
    seam(.58,-.08,-.50,.69,1.16,.060,'#e0ba7e');
    part('smooth',-.15,.79,.86+settle,.91,.73,.48,'#273f38');
    part('smooth',-.12,.91,.90+settle,.72,.58,.42,'#a48a5b');
    part('smooth',-.13,1.065,1.03+settle,.64,.32,.21,'#bba371',.045*sway);
    part('smooth',.07,1.079,.88+settle,.16,.37,.12,'#785b3e');
    part('round',.07,1.15,.86+settle,.14,.12,.09,'#d5b56f');
    for(const x of [-.35,-.19,-.03,.13])part('round',x,1.11,.72+settle,.068,.065,.054,'#ddc598');
  } else if (type==='harborBoss') {
    // Two broad quilted front panels and a shoulder cord with both ends on the coat.
    part('smooth',.85,0,.86,.70,.95,1.47,'#1c3c55');
    for(const side of [-1,1]){
      part('smooth',.98,side*.35,1.04,.70,.40,.455,'#5c8394',side*.48,.12);
      part('smooth',1.16,side*.35,1.13,.33,.18,.32,'#d3b37a',side*.48);
      for(const z of [.64,.82,.99])part('round',1.135,side*.254,z,.126,.141,.134,'#efc879');
      hem(.99,side*.40,.535,.072,'#527483');
    }
    const sag=.065*sway-.105*g;
    seam(-.51,-1.08,-.25,-1.21,1.36,.105,'#e2b36e');
    seam(-.25,-1.21,.052,-1.24,1.30+sag,.106,'#c68c53');
    seam(.052,-1.24,.38,-1.08,1.33,.106,'#e2b36e');
    part('round',-.5,-1.095,1.37,.151,.18,.15,'#f5cd85');
    part('round',.38,-1.092,1.34,.151,.18,.15,'#f5cd85');
    part('smooth',.14,-1.20,1.04+sag,.235,.46,.23,'#daaa68',.13*sway,-.13);
    part('round',.14,-1.18,1.24+sag,.189,.15,.18,'#f1ca83');
  } else if(type==='foundryBoss'){
    // Puffed apron shell, inset ribs, and a sewn-on workshop bell that swings with motion.
    if(!phase2) {
      part('smooth',1.02,0,.81,.51,1.27,1.46,'#713d32');
      part('smooth',1.205,0,.80,.26,1.14,1.26,'#b66d49');
      for(const y of [-.39,0,.39])part('smooth',1.309,y,.78,.114,.67,.28,'#c88759');
      part('smooth',1.265,0,.53,.18,.27,1.14,'#884d3a');
      hem(1.35,0,.51,.181,'#efbb7f');
    }
    const hinge=.10*sway+.11*g;
    part('smooth',-.39,1.12,1.44,.70,.32,.37,'#754936');
    part('smooth',-.36,1.245,1.29,.39,.34,.28,'#c29060',.1,-.14);
    part('round',-.32,1.30,1.18,.23,.24,.20,'#d9ab79');
    part('round',-.32+hinge*.38,1.315,.985,.42,.45,.39,'#a76947',0,hinge);
    part('round',-.32+hinge*.65,1.325,.82,.52,.14,.48,'#e3ac74',0,hinge);
    part('smooth',-.31+hinge*.65,1.336,.76,.21,.13,.19,'#8b4c38');
    part('smooth',.14,-1.14,.90,.73,.48,.35,'#69494a',-.20);
    part('smooth',.20,-1.26,.95,.56,.23,.22,'#957162',-.20);
    for(const x of [-.02,.15,.32])part('round',x,-1.35,.93,.083,.093,.067,'#d1a27c');
  }

}
