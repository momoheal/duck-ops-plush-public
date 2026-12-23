/** Felt miniatures for Skerries' aircraft-only Cloudglass Observatory.
 * All pieces use existing pooled prop geometry and the resident felt shader.
 * Coordinates are local to each authored prop; foliage and lights never set collision.
 */
export type AviationIslandPropKind =
  'aviation_observatory' | 'aviation_armor_dais' | 'aviation_windsock' |
  'aviation_mist' | 'aviation_runway_lamp';

type Shape = 'block'|'round'|'smooth'|'drum'|'horizontalDrum'|'plushPanel'|'plushCone'|'mushroomDome'|'ring'|'dish';
type Part = (shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,
  pitch?:number,alpha?:number,roll?:number,yaw?:number)=>void;
type Shadow = (w:number,d:number)=>void;
const INK='#283c50', BLUE='#476275', COAT='#7397a0', CREAM='#e7dcb6', SNOW='#c9dad7';
const PURPLE='#665783', LILAC='#a896be', GOLD='#dca85a', BRASS='#ac7445', WINDOW='#18374a';

const BOUNDS: Record<AviationIslandPropKind,readonly [number,number,number,number]> = {
  aviation_observatory:[220,182,190,305],
  aviation_armor_dais:[105,96,30,155],
  aviation_windsock:[96,40,87,153],
  aviation_mist:[148,56,14,138],
  aviation_runway_lamp:[20,20,20,105],
};
export function aviationPropFootprint(kind:string,scale:number) {
  if (!Object.prototype.hasOwnProperty.call(BOUNDS,kind)) return;
  const [width,depth,height,margin]=BOUNDS[kind as AviationIslandPropKind];
  return { width:width*scale,depth:depth*scale,height:height*scale,margin:margin*scale };
}

function observatory(p:Part,shadow:Shadow) {
  shadow(220,154);
  // Sock-stitched base of the split-roof Observatory, northward telescope.
  p('plushPanel',0,0,7,201,14,136,INK);
  p('plushPanel',0,0,16,191,11,128,COAT);
  p('plushPanel',0,0,51,180,70,113,BLUE);
  p('plushPanel',0,0,85,196,12,128,CREAM);
  p('plushPanel',0,0,91,192,7,124,PURPLE);
  for(const x of [-82,82]) {
    p('plushPanel',x,42,47,16,67,34,COAT);
    p('plushPanel',x,56,47,8,65,6,SNOW);
  }
  for(let x=-81;x<=81;x+=9) p('block',x,64,87,5,2,2,'#ddd4be',0,1,0,.2);
  // Door is boarded: the reachable loot sits on the separate south apron.
  p('plushPanel',0,56,40,39,50,9,INK);
  p('plushPanel',0,61,38,32,43,4,'#7f6b65');
  p('block',0,65,40,36,5,3,CREAM,0,1,.25);
  p('block',0,66,34,37,5,3,BRASS,0,1,-.25);
  p('round',9,64,38,5,5,4,GOLD);
  p('plushPanel',0,70,6,54,12,18,COAT);
  for(const side of [-1,1]) {
    const x=side*52;
    p('plushPanel',x,56,51,31,32,7,INK);
    p('plushPanel',x,61,51,24,24,5,WINDOW);
    p('block',x,65,51,2,22,2,SNOW);
    p('block',x,65,50,21,2,2,COAT);
    p('block',x-3,65,55,10,3,2,'#779393',0,1,.32);
    p('plushPanel',x,63,34,34,5,10,CREAM);
    p('plushPanel',side*80,-16,85,19,12,47,INK);
  }

  // Embroidered plum dome with an intentional seam and contrasting warm fabric bands.
  p('drum',0,-7,98,151,15,107,BRASS);
  p('drum',0,-7,106,145,10,104,LILAC);
  p('smooth',0,-7,112,145,72,105,PURPLE);
  p('smooth',0,-7,125,122,49,91,'#786897');
  p('block',0,-7,151,4,3,23,LILAC);
  for (let i=0;i<15;i++) {
    const a=Math.PI*(.03+.94*i/14);
    p('block',Math.cos(a)*68,-7+Math.sin(a)*49,114,5,2.8,3,'#b6a4c5',0,1,0,a+.2);
  }
  // Felt telescope emerging toward the northwest. Housing and glass remain readable from overhead.
  const pitch=-.32;
  p('plushPanel',0,-28,146,25,24,28,INK);
  p('horizontalDrum',0,-43,153,29,27,67,GOLD,pitch);
  p('horizontalDrum',0,-46,155,22,22,54,'#e1b994',pitch);
  p('horizontalDrum',0,-73,164,35,35,12,BRASS,pitch);
  p('horizontalDrum',0,-80,167,26,26,5,INK,pitch);
  p('round',-4,-82,172,7,6,3,'#a0c9c4');
  p('horizontalDrum',0,-17,145,27,27,8,BRASS,pitch);
  // Small five-ray constellation badge above the boarded portal.
  p('round',0,62,78,9,9,5,GOLD);
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*2/5+Math.PI/2;
    p('block',Math.cos(a)*7.1,62,78+Math.sin(a)*7.1,7,2.5,3,CREAM,0,1,a);
  }
}
function dais(p:Part,shadow:Shadow) {
  shadow(106,92);
  p('drum',0,0,3,106,6,94,INK);
  p('drum',0,0,5,101,6,89,LILAC);
  p('drum',0,0,8,92,5,80,PURPLE);
  p('ring',0,0,11.5,86,1,72,GOLD);
  for(let i=0;i<16;i++) {
    const a=i*Math.PI/8;
    p('block',Math.cos(a)*47,Math.sin(a)*40,11,6,1.5,2.1,CREAM,0,1,0,a+Math.PI/2);
  }
  // A crown motif remains visible around the actual loot chest without obscuring it.
  for(const k of [-1,0,1]) {
    const z=k===0?13:12;
    p('plushPanel',k*13,31,z,k===0?7:5,3,13,GOLD,0,1,0,k*.36);
    p('round',k*13+3*k,37,z+2,4,4,4,CREAM);
  }
  p('block',0,24,12,31,2.6,3,GOLD);
  for (const x of [-35,35]) p('round',x,-14,16,7,9,7,GOLD);
}
function windsock(p:Part,shadow:Shadow,t:number) {
  shadow(59,32);
  p('plushPanel',0,0,4,33,8,26,INK);
  p('drum',0,0,35,8,65,8,COAT);
  p('drum',0,0,9,13,8,13,CREAM);
  p('round',0,0,70,10,10,10,GOLD);
  // Short striped fabric sleeve hangs downward farther away from the pole.
  for(let i=0;i<6;i++) {
    const x=7+i*6.5,y=Math.sin(t*1.25+i*.7)*i*.62,z=65-i*1.7+Math.sin(t*1.6-i*.6)*i*.48;
    p('horizontalDrum',x,y,z,18-i*1.7,17-i*1.4,8,i%2?'#e2ceaa':'#a65056',-.1,1,0,-Math.PI/2);
  }
}
export function drawAviationIslandProp(kind:string,p:Part,shadow:Shadow,t:number) {
  if(kind==='aviation_observatory'){observatory(p,shadow); return true;}
  if(kind==='aviation_armor_dais'){dais(p,shadow); return true;}
  if(kind==='aviation_windsock'){windsock(p,shadow,t); return true;}
  if(kind==='aviation_runway_lamp'){
    p('round',0,0,3,17,7,17,INK);
    p('drum',0,0,7,12,8,12,BLUE);
    p('round',0,0,13,12,12,12,'#f1cc79');
    p('round',-2,-2,16,5,4,5,'#fce7a8');
    return true;
  }
  if(kind==='aviation_mist'){
    const drift=Math.sin(t*.14)*5;
    p('round',drift-30,-3,4,68,7,32,'#a8c4c1',0,.29);
    p('round',drift+20,3,5,87,10,32,'#cadbd2',0,.22);
    p('round',drift-17,9,8,83,5,28,'#d2ded2',0,.19);
    return true;
  }
  return false;
}
