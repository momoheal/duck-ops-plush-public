import type { EnemyType } from './data';

type SnowDetailPart = (shape: 'smooth' | 'round' | 'block' | 'drum' | 'heroFur' | 'plushPanel', dx: number, dy: number, z: number, w: number, h: number, d: number, color: string, yaw?: number, lift?: number) => void;

/** Measure both shield panels and their trim from the same lower hinge. */
export const ironShieldZ = (z:number,scale:number) => scale===1 ? z : .1+(z-.1)*scale;

/** Sewn trim and accessories in the same body-local frame as the existing outfit. */
export function stampSnowBossDetail(
  part: SnowDetailPart, type: EnemyType, phase2: boolean, animT: number, walk: number, gesture = 0, frostBrace = 0, ironShieldScale = 1, ironShieldTrim: SnowDetailPart = part,
): void {
  // Offset each loose cluster together so piping never detaches from its cloth.
  const flutter = Math.sin(walk) * .13 + Math.sin(animT * 3.2) * .08 + Math.min(1,Math.max(0,gesture)) * .16;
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
    for (const s of [-1,1]) {
      part('heroFur', -.17,s*.60,1.51,.83,.37,.58,'#e0edf1',s*.3);
      part('smooth', .05,s*.67,1.45,.58,.15,.42,'#99c1d0',s*.27);
      const tail=frostBrace*(s<0?1:.62);
      part('heroFur', -.85-tail*.07,s*(.62+tail*.10),1.01+tail*.10,.83,.90,.43,'#648fac',s*(.24+flutter+tail*.18));
      part('smooth', -.88-tail*.07,s*(.68+tail*.10),.63+tail*.10,.79,.19,.37,'#c7e4e9',s*(.24+flutter+tail*.18));
      part('heroFur', -.02,s*.84,.88,.47,.39,.38,'#d0e3e2',s*.08);
    }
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
    const h = phase2 ? 1.35 : 2.2, z = (v:number)=>ironShieldZ(v,ironShieldScale);
    for (const y of [-1.115, -.125])
      ironShieldTrim('smooth', 1.279, y, z(.1+h*.51), .108, (h-.38)*ironShieldScale, .11, phase2 ? '#857174' : '#a88d67');
    ironShieldTrim('smooth', 1.30, -.62, z(.289), .09, .14*ironShieldScale, 1.03, '#a88d67');
    for (const s of [-1,1]) {
      part('plushPanel', -.11,s*.86,1.21,.88,.46,.68,'#773e49',s*.21);
      part('smooth', -.06,s*1.08,1.32,.61,.23,.33,'#b26b60',s*.26);
      part('heroFur', -.21,s*.88,.77,.67,.42,.31,'#60374c',s*(.17+flutter*.64));
      part('smooth', -.18,s*1.015,.705,.50,.13,.17,'#b17163',s*(.17+flutter*.64));
      for(const dz of [.23,.61]) ironShieldTrim('smooth',1.307,-.62+s*.39,z(.14+h*dz),.064,.09*ironShieldScale,.32,'#ceb593',s*.42);
    }
  } else if (type === 'flameAce') {
    part('smooth', -.695, -.11, 1.735, .17, .29, .38, '#ad442d');
    part('smooth', -1.017, -.19, 1.462, .13, .13, .45, '#f7b16a', .12 + .08*Math.sin(walk));
    part('smooth', -.75, .13, 1.949, .11, .12, .41, '#e98542');
    part('heroFur', -.23,0,1.53,1.31,.31,1.16,'#b44335');
    part('smooth', .25,.34,1.47,.39,.27,.35,'#ffd17a',.33);
    part('heroFur', -.83,-.21,1.67,.76,.20,.38,'#c55238',.16+flutter);
    part('smooth', -1.12,-.27,1.59,.43,.15,.32,'#ec8851',.16+flutter);
    for (const s of [-1,1]) {
      part('smooth', .876,s*.35,2.196,.24,.34,.45,'#dfab6c');
      part('heroFur', -.08,s*.74,1.04,.69,.43,.43,'#c46a4d',s*.17);
      part('smooth', .12,s*.88,.98,.44,.17,.28,'#edb76c',s*.18);
    }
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
    for (const s of [-1,1]) {
      part('heroFur', .20,s*.57,1.43,.85,.44,.47,'#d9ddd3',s*.32);
      part('smooth', .32,s*.68,1.37,.57,.23,.36,'#6daebc',s*.32);
      part('plushPanel', -.28,s*.74,1.01,.77,.51,.35,'#3e6f82',s*.15);
      part('smooth', -.30,s*.907,.86,.53,.15,.14,'#9fcbc6',s*.17);
    }
    part('heroFur', .43,.14,1.029,1.0,.23,.34,'#40768e',.49);
    part('smooth', .57,.29,1.063,.43,.24,.24,'#b7d2ce',.49);
    part('smooth', -.47,.37,.8,.49,.17,.29,'#77afaf',.54+flutter*.65);
  }
}
