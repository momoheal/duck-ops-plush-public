import type { Floor } from './map';

type WicketStamp=(shape:'block'|'plushBlock',x:number,y:number,z:number,w:number,h:number,d:number,color:string,alpha:number)=>void;

/** The Red Barn has exactly one west-facing frame. Use the authored aperture
 * rather than a hand-offset trigger, and don't touch its south apron or roof. */
export function stampSpoolWicket(floor:Floor, opacity:number, stamp:WicketStamp) {
  if (floor.type!=='wood' || !floor.roofed) return;
  const door=floor.doors?.find(d=>!d.horizontal&&d.x<floor.x&&d.width===104);
  if(!door) return;
  const {x,y,width}=door;
  stamp('plushBlock',x-15,y,.52,96,1.2,73,'#8f674f',1);
  stamp('plushBlock',x-16,y,1.14,92,1.2,67,'#c59168',1);
  for(const side of [-1,1]){
    const edge=y+side*(width*.5+7);
    // The inner side is at +/-52; never draw a free-standing barrier.
    stamp('plushBlock',x-13,edge,17.5,29,35,14,'#a7473f',opacity);
    stamp('block',x-29,edge,24,3,21,11,'#ce7460',opacity);
    stamp('plushBlock',x-13,edge,36,27,6.5,14,'#e1ac83',opacity);
    for(const h of [9,15,21,27])
      stamp('block',x-31,edge,h,1.5,2,6.7,'#f0c29d',opacity);
    // Parallel stitching reads as a threshold, not an arrow or new door.
    for(const off of [-48,-29,-10,9,28])
      stamp('block',x+off,y+side*29,1.96,9,1,1.45,'#efc79d',1);
  }
}
