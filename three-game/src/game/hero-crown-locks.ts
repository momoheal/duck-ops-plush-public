import { SphereGeometry } from 'three';
import type { CharacterId } from './data';

// A bent, tapered fleece lock. Its broad root embeds in the head; the smooth
// rounded end is real volume and reads without alpha cards or extra textures.
export function makeCrownLock() {
  const mesh = new SphereGeometry(.5, 12, 8);
  const positions = mesh.attributes.position;
  for (let i=0; i<positions.count; i++) {
    const y=positions.getY(i), t=y+.5;
    const taper=1.16-.38*t;
    positions.setXYZ(i, positions.getX(i)*taper-.29*t*t+.025, y, positions.getZ(i)*taper);
  }
  mesh.computeVertexNormals();
  mesh.computeBoundingSphere();
  return mesh;
}

// Head-local coordinates in units of the actor radius. The yaw is also the
// direction of the bent tip; all roots remain fixed relative to their hats.
type Lock = readonly [x:number, y:number, z:number, w:number, h:number, d:number, shade:0|1|2, yaw?:number, tilt?:number];
const crownLocks:Record<CharacterId, {palette: readonly [string,string,string]; locks:readonly Lock[]}> = {
  duck:{palette:['#e7aa30','#f4c443','#ffda60'], locks:[
    [.58,.05,.53,.42,.34,.86,0], [.68,-.25,.60,.39,.41,.33,1,-.12,-.32],
    [.67,.29,.55,.34,.35,.34,1,.21,-.29], [.73,.02,.71,.39,.54,.39,2,-.19,-.55],
    [.76,.20,.65,.34,.44,.33,2,.34,-.50],
  ]},
  pilot:{palette:['#e7b06b','#f5c982','#ffe1a7'], locks:[
    [.75,.005,.58,.32,.29,.25,0], [.88,0,.68,.30,.36,.26,1,-.32,-.49],
    [.85,-.043,.80,.29,.42,.21,2,-.30,-.43], [.83,.112,.74,.28,.32,.20,1,.25,-.49],
  ]},
  tank:{palette:['#9ca98e','#b7c3a1','#d2d6b4'], locks:[
    [.75,0,.60,.44,.34,.55,0], [.86,-.115,.74,.29,.40,.24,1,-.20,-.55],
    [.89,.028,.83,.31,.49,.29,2,.07,-.49], [.86,.16,.74,.27,.36,.24,1,.20,-.43],
  ]},
  scout:{palette:['#83c6d3','#ade4df','#e5f4df'], locks:[
    [.113,0,.57,.76,.38,.86,0], [-.11,-.39,.62,.52,.40,.32,1,.53,.51],
    [-.10,.35,.64,.55,.45,.34,1,-.68,.46], [.08,.15,.72,.44,.55,.39,2,-.30,.44],
    [.25,-.15,.72,.41,.61,.36,2,.31,.42], [.19,.41,.62,.42,.39,.32,1,-.5,.38],
    [.38,-.27,.59,.38,.36,.34,1,-.09,.16],
  ]},
  hamster:{palette:['#a57651','#cf995e','#e5b27b'], locks:[
    [.79,.16,.48,.34,.30,.63,0], [.88,.01,.55,.28,.39,.35,1,.02,-.45],
    [.83,.25,.66,.32,.52,.36,2,.58,-.40], [.75,.39,.58,.34,.37,.28,1,.60,-.26],
  ]},
  rabbit:{palette:['#caafa4','#efe1d5','#fff3e3'], locks:[
    [.75,.12,.48,.33,.29,.60,0], [.83,-.02,.54,.29,.33,.27,1,-.1,-.36],
    [.83,.20,.66,.33,.48,.36,2,.29,-.48], [.78,.37,.60,.26,.37,.25,1,.49,-.27],
  ]},
  gull:{palette:['#d1d7d5','#e9e7d9','#fffbeb'], locks:[
    [.75,0,.49,.36,.30,.77,0], [.80,-.22,.53,.31,.35,.27,1,-.61,-.36],
    [.86,.21,.71,.33,.53,.35,2,.62,-.58], [.85,-.043,.69,.35,.52,.39,2,-.30,-.52],
    [.79,.38,.58,.31,.37,.28,1,.75,-.36],
  ]},
  chick:{palette:['#c84030','#e85d43','#f68c55'], locks:[
    [.20,.035,.77,.79,.41,.47,0], [-.13,.079,.89,.30,.39,.30,1,.20,.52],
    [.13,.05,1.00,.38,.53,.36,2,.24,.28], [.36,.05,.99,.34,.48,.31,1,.22,.30],
    [.52,.08,.89,.32,.38,.29,1,.21,.41], [.67,.14,.64,.31,.37,.31,2,.44,-.30],
  ]},
};
type HeadPart = (shape:'crownLock', x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle?:number,lift?:number)=>void;

export function drawCrownLocks(part:HeadPart, hero:CharacterId, headZ:number, time:number, moving:number) {
  const {palette,locks}=crownLocks[hero];
  for (let i=0;i<locks.length;i++) {
    const [x,y,z,w,h,d,shade,yaw=0,tilt=0]=locks[i];
    // Milliradian motion at the soft tips only, on the same head transform as the hat.
    const lean=i===0 ? 0 : Math.sin(time*5+i*.63)*(.014+.045*moving);
    part('crownLock',x,y,headZ+z,w,h,d,palette[shade],yaw,tilt+lean);
  }
}
