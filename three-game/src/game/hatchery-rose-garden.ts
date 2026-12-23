/** Sewn rose beds for the Hatchery's public promenade. Scenery is non-blocking. */
import type { GameMap, SceneryProp } from './map';

export const HATCHERY_ROSE_GARDEN = { x: 2300, y: 900 } as const;

type Shape = 'plushPanel' | 'plushBlock' | 'distantRound' | 'plushRound' | 'drum';
type ArtPart = [Shape, number, number, number, number, number, number, string, number?, number?, number?];
type Part = (...args:ArtPart)=>void;
const leaves = ['#58734b','#739050','#43643f'] as const;
const palettes = [
  ['#962e51','#ca4b66','#e57884','#f1a09c'],
  ['#88405b','#b95079','#d782a3','#f3bac2'],
  ['#a64d64','#d37383','#f5999b','#f9bdb1'],
  ['#b47167','#dfa096','#f3baa3','#ffddba'],
] as const;

function bloom(p:Part, x:number,y:number,k:number,palette:number,lean:number) {
  const [base,red,petal,edge]=palettes[palette];
  const h = 20*k;
  p('drum',x,y,5+h*.46,3.4*k,h,3.4*k,leaves[0]);
  p('distantRound',x-4.6*k,y-.8*k,6+h*.35,11*k,3.5*k,5.2*k,leaves[2],0,1,-.42);
  p('distantRound',x+4.3*k,y+1.6*k,7+h*.47,9*k,3.8*k,5.2*k,leaves[1],0,1,.39);
  // Five staggered petals wrap around a dark wound center. Keep silhouette
  // legible at phone zoom: deep outer felt, bright folded petals, no dot confetti.
  for(let i=0;i<5;i++){
    const a=lean+i*Math.PI*2/5, dx=Math.cos(a)*4.8*k, dy=Math.sin(a)*4.5*k;
    p('distantRound',x+dx,y+dy,7+h,12.8*k,(7.5+i%2*.8)*k,9.1*k,
      i%3===0?petal:red,a,1,Math.cos(a)*.26);
  }
  p('plushRound',x+.4*k,y-.6*k,10+h,9.2*k,7.8*k,8.7*k,base,0,1,.24);
  p('distantRound',x-.9*k,y-.3*k,13.6+h,5.3*k,3.5*k,3.7*k,edge,lean+.86,1,-.18);
}
function bed(p:Part,x:number,y:number,kind:number){
  const rims=['#bb6472','#a9778d','#c77976','#bb8565'];
  p('plushPanel',x,y,2.5,84,5,49,'#8d604c');
  p('plushPanel',x,y,4.9,81,3.6,46,rims[kind]);
  p('plushPanel',x,y,5.9,77.5,2.9,43,'#e3bc8d');
  p('plushPanel',x,y,6.6,74.5,2.4,39,'#79513c');
  for(const s of [-1,1]){
    for(const u of [-25,0,25]) p('plushPanel',x+u,y+s*21.2,6.8,7,1.2,2,'#ffe5b5',s*.20);
  }
  const stems = [[-25,-8,.85],[0,-10,1.12],[25,-8,.94],[-15,10,1.02],[13,9,.93]];
  stems.forEach(([u,v,k],i)=>bloom(p,x+u,y+v,k,(kind+(i===2?1:0))%4,i*1.29+kind));
}
function urn(p:Part,x:number,y:number,palette:number){
  p('drum',x,y,3.5,26,7,25,'#af775b');
  p('plushRound',x,y,10,24,16,23,'#bf8d62');
  p('drum',x,y,15.7,25,4.8,24,'#e1b988');
  p('drum',x,y,17.6,19,1.6,18,'#79513c');
  bloom((shape,u,v,z,w,h,d,col,pitch=0,alpha=1,roll=0)=>
    p(shape,u,v,z+12,w,h,d,col,pitch,alpha,roll),x,y,.88,palette,.53);
}

const stamps:ArtPart[]=[];
const p:Part=(...args)=>stamps.push(args);
// Four beds flank the footpath, with stepping pads that leave the existing
// vegetation, road approaches, loot and enemy placement untouched.
for(const [x,y,palette] of [[-112,-50,0],[112,-50,1],[-112,21,2],[112,21,0]]) bed(p,x,y,palette);
for(let i=0;i<4;i++){
  p('plushPanel',-5,i*15-12,0.85,52-i%2*2,1.7,12,'#d1b297');
  p('plushPanel',-5,i*15-12,1.75,45-i%2*2,.8,9,i%2?'#efd6ae':'#e7c9a4');
}
urn(p,-54,30,1);
urn(p,54,30,3);
// Facing the incoming path, a taller patchwork marker reads as a rose
// from both portrait and landscape. It lives on the same inner-left soil patch.
p('plushBlock',-70,11,13,5.5,24,5.7,'#906449');
p('plushBlock',-70,11,25,32,16,5.2,'#936351',-.20);
p('plushPanel',-70,13.6,25,28,12.3,2.6,'#eac393',-.20);
p('distantRound',-70,15.2,27,11.5,7.1,3.1,'#b0516d',-.20);
p('distantRound',-70.9,16.6,28,6.1,3.3,2.1,'#eda19b',-.20);
p('distantRound',-66.7,15.9,23,6.7,2.6,2.5,'#658750',-.28);
p('distantRound',-73,15.9,23.2,5.4,2.1,2.5,'#526d4b',.20);

export function dressHatcheryRoseGarden(map:GameMap):GameMap {
  map.props.push({kind:'hatchery_rose_garden', ...HATCHERY_ROSE_GARDEN, rot:0, scale:1, solid:false});
  return map;
}
export function stampHatcheryRoseGarden(kind:SceneryProp['kind'],part:Part):boolean{
  if (kind !== 'hatchery_rose_garden') return false;
  for(const item of stamps)part(...item);
  return true;
}
