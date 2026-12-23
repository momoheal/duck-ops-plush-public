import type { SceneryProp } from './map';

type Stamp=(shape:'block'|'plushBlock'|'round'|'drum',x:number,y:number,z:number,w:number,h:number,d:number,
  color:string,pitch?:number,opacity?:number,roll?:number,yaw?:number)=>void;
/** The cloth radio at the existing Airbase trail clue. This is only scenery:
 * the nearby original interaction, coax loop and toolbox have no gameplay link. */
export function stampAirbaseRelay(prop:SceneryProp,part:Stamp) {
  if(prop.kind!=='antenna_mast'||prop.x!==2960||prop.y!==686||prop.solid!==false) return false;
  const shell='#53675c', pad='#9b9d82', seam='#d3c0a1', rim='#202e32', brass='#bc9068';
  // Felt transit wrap, feet and raised analog face. The low pack stays
  // within the old pole's approach; nothing projects across the footpath.
  part('plushBlock',-2,2,4,45,8,33,'#514947');
  part('plushBlock',-3,3,16,40,22,29,shell);
  part('plushBlock',-3,4,28,41,6,27,pad);
  part('block',-3,12,29.3,35,2.6,12,rim,.14);
  for(const edge of [-19,13]) {
    part('block',edge,5,27,1.7,1.6,23,seam);
    part('block',edge,17,18,2,12,1.8,seam);
  }
  // Brass trim, dial ticks, and a soft speaker grille.
  part('drum',-10,13,31,12,2.4,12,brass);
  part('drum',-10,13,32.7,8.8,1.2,8.8,'#efdbb5');
  part('block',-8.8,13.2,33.7,4.4,.6,1.2,rim,0,1,0,-.52);
  for(let i=0;i<4;i++) part('block',2,8+i*2.1,31,7,.8,.8,'#aeb49d');
  part('round',11,12,31,4.4,2,4.4,'#dccaa1');
  // Folded handset cradle and an actual line running up into the antenna.
  part('plushBlock',-7,-7,32,20,3.8,7,'#715f55');
  part('block',-7,-7,35,14,3.2,3.6,'#323d41',0,1,0,-.22);
  for(const end of [-1,1]) part('round',-7+end*8,-7-end*1.5,35,5.7,6,5,'#ad8b72');
  for(const [x,y,z] of [[-15,-5,32],[-18,-2,30],[-20,2,29],[-19,5,28],[-16,7,27]]) {
    part('round',x,y,z,2.6,2.4,2.4,'#63534c');
  }
  // Insulated tether, socket and narrow mast retain the old local height.
  part('plushBlock',10,-10,9,15,11,16,'#6f7874');
  part('drum',10,-10,48,4.2,80,4.2,'#7c8e8c');
  part('drum',10,-10,43,6.5,9,6.5,'#495d60');
  part('block',5,-8,31.5,10,1.5,2.2,'#6b5241',0,1,0,-.17);
  for(const [z,w] of [[59,28],[70,20],[81,13]]) {
    part('block',10,-10,z,w,2,2.5,'#879699');
    part('block',10,-10,z,2.5,2,w,'#8c9da1');
  }
  part('round',10,-10,90,6.4,6.2,6.4,'#dac59e');
  return true;
}
