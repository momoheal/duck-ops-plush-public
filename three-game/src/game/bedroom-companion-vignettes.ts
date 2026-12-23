import type { RescueId } from './rescue';

// Characters as the child's toys, mounted to already existing room props.
// This module never writes the map and shares the occupied/faded parent prop's
// transform, light, material, and view frustum.
type Shape = 'plushPanel'|'plushRound'|'plushCanopy'|'plushBlock'|'distantRound'|'distantBlock'|'drum'|'horizontalDrum';
export type VignetteStamp = (shape:Shape,u:number,v:number,z:number,w:number,h:number,d:number,color:string,
  pitch?:number,opacity?:number,roll?:number)=>void;
type Anchor = { id:RescueId;x:number;y:number;z:number;zh:string;en:string };
export const bedroomCompanionAnchors: readonly Anchor[] = [
  { id:'pilot', x:447,y:1081,z:96,zh:'小翼',en:'Wing' },
  { id:'tank', x:861,y:1085,z:129,zh:'铁头',en:'Ironhead' },
  { id:'scout', x:825,y:297,z:147,zh:'快羽',en:'Swiftwing' },
  { id:'hamster', x:487,y:734,z:97,zh:'栗栗',en:'Chestnut' },
  { id:'rabbit', x:130,y:390,z:151,zh:'跳跳',en:'Hopper' },
  { id:'gull', x:1581,y:314,z:149,zh:'浪条',en:'Ripple' },
  { id:'chick', x:667,y:571,z:114,zh:'叽叽',en:'Peep' },
];

const cream='#fff0cd', ink='#382b3b', gold='#e9ac5f', coral='#ee9384', berry='#bb4d65';
const teal='#397d79', navy='#375a71', sky='#9be0de', orange='#e88b49';

function at(p:VignetteStamp,x:number,y:number,z:number,k=1,a=0):VignetteStamp {
  const c=Math.cos(a),s=Math.sin(a);
  return (shape,u,v,t,w,h,d,color,pitch=0,opacity=1,roll=0)=>
    p(shape,x+k*(u*c-t*s),y+v*k,z+k*(u*s+t*c),w*k,h*k,d*k,color,pitch,opacity,a+roll);
}

function duckFace(p:VignetteStamp,body:string,wing:string,peek=0){
  p('plushRound',0,0,0,38,35,31,body);
  for(const a of [-1,1]){
    p('distantRound',a*8,13,5,4.3,5.5*peek,4,ink,-.16);
    p('distantRound',a*8-.9,15,6.2,1.4,1.8*peek,1.4,cream);
    p('distantRound',a*12.5,13,-1.1,6,3.8,3.5,wing);
  }
  p('plushRound',0,15,-4.5,16,6,10,'#c66d45');
  p('plushRound',0,17,-2.9,18,6.5,10.6,orange);
}

function wing(p:VignetteStamp,t:number) {
  const wobble=Math.sin(t*1.6);
  p('plushRound',-18,0,43,34,19,30,'#d8a369');
  for(const a of [-1,1]){
    p('plushRound',-18+a*14,13,43,13,12,17,'#ffd18e',-.49,1,a*.35);
    p('distantRound',-18+a*16,17,44,5.2,4.8,7,'#ffe6ac');
  }
  p('plushRound',-19,4,49,37,10,28,'#a93c51',-.17);
  p('plushRound',-7,16,49,9,9,7,'#d55560',0,1,-.25);
  p('plushPanel',-2,17,42,12,15,5,'#d55560',-.13,1,.52);
  for(const a of [-1,1])p('distantRound',-5+a*3,20,38.5+a,3,2,3,cream);
  const head=at(p,-18,0,60+1.45*wobble,1,.08*wobble);
  duckFace(head,'#ffe19f','#efaa84',1);
  // Leather aviator's cap and raised binocular-shaped goggles.
  head('plushRound',0,-2,13,41,21,34,'#8c6154');
  head('plushRound',0,-3,21,33,9,28,'#b27c56');
  for(const a of [-1,1]){
    head('plushRound',a*17,4,1,8,23,16,'#906250',0,1,a*.24);
    head('horizontalDrum',a*9,14,15,17,16,8,'#644759');
    head('horizontalDrum',a*9,18,15,13,12,5,'#e5b674');
    head('horizontalDrum',a*9,21,15,9.5,8.6,3,'#5891a8');
    head('distantRound',a*9-2,23,17,3.8,2.8,1.9,'#b9e6df');
  }
  head('plushPanel',0,18,15,6,4,4,gold);
}

function ironhead(p:VignetteStamp,t:number){
  // A wide padded saddle rider, with a brass snap as the front bib's badge.
  p('plushRound',5,7,79,34,19,26,'#627767');
  p('plushRound',5,7,90,44,29,38,'#738879');
  p('plushRound',5,23,90,29,22,9,'#bdc7a5');
  for(const a of [-1,1]){
    p('plushRound',5+a*18,13,81,14,20,16,'#546a5e',-.1,1,-a*.27);
    p('plushRound',5+a*15,18,74,13,9,15,'#dbad73',-.19,1,a*.28);
    p('plushRound',5+a*21,20,88,12,14,11,'#9da98d',-.32,1,a*.21);
    for(const dx of [5,11]) p('distantRound',5+a*dx,27,93-dx*.48,2.4,2.4,2.2,'#f6deae');
  }
  p('horizontalDrum',5,27,91,9,9,4,gold);
  p('distantBlock',5,29.5,91,3,3,2,'#ebd3a6',0,1,.78);
  // Tilt with a slow rocking cycle; the feet stay astride the rocker.
  const head=at(p,5,6,107,.95,.10*Math.sin(t*1.6+1.7));
  duckFace(head,'#c9d0af','#dfa885',1);
  head('plushRound',0,-3,11,43,23,36,'#556d60');
  head('plushRound',0,-2,17,37,15,30,'#889d81');
  head('plushRound',0,8,11,44,8,32,'#4b695e');
  for(const a of [-1,1]){
    head('horizontalDrum',a*8,18,8.5,15,11,5,navy);
    head('horizontalDrum',a*8,21,8.5,11,8,3,'#83c0cb');
    head('distantRound',a*8-2,22.6,10,3.3,2.1,1.8,'#d2f1e2');
  }
  head('plushPanel',0,21,8,4,3,3,navy);
}

function swiftwing(p:VignetteStamp,t:number){
  // A folded cloth glider resting on the right-hand page. Two layers
  // read like a stitched crease, not a small aircraft weapon or a third bird row.
  const c=at(p,80,19,110,.78,Math.sin(t*1.23)*.052);
  c('plushRound',0,0,0,24,8,26,teal);
  c('plushRound',0,4,4,30,8,30,navy);
  c('plushRound',0,-1,12,26,18,25,'#6cbabe');
  for(const a of [-1,1]){
    c('plushCanopy',a*16,-5,6,42,10,31,'#69bfcd',-.22,1,a*.18);
    c('plushRound',a*16,-3,8.5,37,6,19,sky,-.22,1,a*.17);
    c('plushRound',a*27,-6,8,11,4,11,'#e8f4d9',-.21,1,a*.17);
    for(let i=0;i<3;i++)c('distantBlock',a*(12+i*6),7-i*2,10+i*.5,4.5,1.4,1.3,cream,-.2,1,-a*.18);
  }
  c('plushRound',0,3,13,23,20,24,'#94ded6');
  c('plushRound',0,-3,23,16,6,12,teal,0,1,-.30);
  for(const a of [-1,1]){
    c('distantRound',a*5,11.5,17,3.2,4,3.2,ink);
    c('distantRound',a*5-.9,13.2,18,1.1,1.4,1.1,cream);
    c('distantRound',a*8.5,11,13,5,3.2,3.4,coral);
  }
  c('plushRound',0,14.3,12.5,10.5,4.2,7.5,gold);
  c('plushPanel',-3,-14,11,9,7,24,'#a1d1cf',.09,1,.43);
  c('plushRound',6,-15,5,7,5,18,navy);
}

function chestnut(p:VignetteStamp,t:number){
  // Paws clasp the actual toy chest rim. The body and cheeks are
  // partly concealed by canvas, with a slow peek instead of bobbing through it.
  const w=Math.sin(t*1.34), z=53+6*(w*.5+.5);
  p('plushRound',45,35,37,47,24,35,'#d0a170');
  p('plushRound',45,35,47,39,24,33,'#b98955');
  const h=at(p,45,33,z,.88,.058*w);
  for(const a of [-1,1]){
    h('horizontalDrum',a*14,0,21,15,15,12,'#c38959');
    h('horizontalDrum',a*14,5.5,21,10,10,4,'#f3b590');
  }
  h('plushRound',0,0,7,43,34,35,'#d99f66');
  h('plushRound',0,11,7,33,24,17,'#ffe5b3');
  for(const a of [-1,1]){
    h('plushRound',a*12.5,12.5,3.4,19,15,17,'#ffe7bc');
    h('distantRound',a*7,15.7,11.4,4.4,5.6,4,ink,-.15);
    h('distantRound',a*7-.9,17.4,12.6,1.55,1.8,1.4,cream);
    h('distantRound',a*13,19,6,7,3.5,3.7,'#ee9978',0,1,-a*.22);
  }
  h('plushRound',0,21,6,6.5,4.2,5,'#744650');
  h('distantRound',0,20,1.4,4.8,2.3,4,'#a96f59');
  h('plushRound',-10,-.5,21,12,9,9,'#e99956',-.12,1,.33);
  p('plushRound',45,49,43,36,17,20,'#9ac6b3');
  p('plushPanel',45,54,45,35,8,12,'#587e83',-.22);
  for(const i of [-2,-1,0,1,2])p('distantRound',45+i*5,60,45,2.5,2.1,2.1,cream);
  for(const a of [-1,1]){
    p('plushRound',45+a*12,51,43,12,9,16,'#f8cb95',-.37,1,-a*.20);
    for(const j of [-1,1])p('distantRound',45+a*12+j*2,57,43,1.8,2,2.4,'#d79b74');
  }
}

function ripple(p:VignetteStamp,t:number){
  // Thread pinned to the upper tree tier; keep the upper end fixed
  // while the small soft gull and loop below move as one charm.
  const tilt=.12*Math.sin(t*1.7+.4);
  const lower=61+28*tilt;
  const dx=lower-38, dy=13, dz=26;
  p('plushRound',38,35,151,11,11,10,gold);
  p('distantBlock',38,38,146,5,8,4,cream,0,1,-.28);
  p('distantBlock',38+dx/2,35+dy/2,151-dz/2,2.9,Math.hypot(dx,dy,dz),2.7,'#e8bc7d',
    -Math.atan2(dy,dz),1,Math.atan2(dx,Math.hypot(dy,dz)));
  p('distantRound',lower,48,125,5,6,5,gold);
  const g=at(p,lower,48,115,1,-tilt);
  g('plushRound',0,0,0,30,26,18,'#f7ebce');
  g('plushRound',0,1,4,29,24,17,'#fff9e4');
  for(const a of [-1,1]){
    g('plushRound',a*12,4,1,22,13,12,'#9faec1',-.12,1,a*.31);
    g('plushRound',a*18,5,-1,13,7,10,navy,-.15,1,a*.26);
    g('distantRound',a*4.4,4,-13,6,6,7,gold,.21,1,-a*.22);
  }
  g('plushRound',0,5,10,23,20,20,cream);
  g('plushRound',0,5,17,24,7,19,navy,-.14);
  g('plushRound',-1,12,17,15,3.8,8,teal,-.1);
  g('distantRound',-4,14,18.5,4,3,3,gold);
  for(const a of [-1,1]){
    g('distantRound',a*4.4,13.6,11.2,2.8,4,2.3,ink);
    g('distantRound',a*6.2,14.5,8,4.5,2.8,2.5,coral);
  }
  g('plushRound',0,15,8,9,5,9,gold,-.13);
  g('distantBlock',0,11,-8,10,3.7,3.9,berry);
}

function peep(p:VignetteStamp,t:number){
  // The toy sits in the forward loop of the existing bow. A wind-up
  // key and fabric booties identify the toy more than a generic outfit.
  const q=at(p,23,31,69,.82,.085*Math.sin(t*2.02+.6));
  q('plushRound',0,0,8,32,20,29,'#d19855');
  for(const a of [-1,1]){
    q('plushRound',a*8,10,5,13,8,15,'#ed9f56',-.13,1,-a*.15);
    q('distantRound',a*8,15,6,5,4,6,coral);
    q('plushRound',a*14,0,11,12,15,13,'#efd071',0,1,a*.37);
  }
  q('plushRound',0,1,14,33,25,31,'#f0bf65');
  const h=at(q,0,1,29,.82);
  duckFace(h,'#ffdb83','#e89b71',1);
  h('plushRound',-5,-2,16,10,12,9,'#f9c769',0,1,.55);
  h('plushRound',4,-1,17,9,12,8,'#f0b76a',0,1,-.52);
  q('plushRound',0,13,13,14,8,8,'#638f79');
  for(const a of [-1,1])q('plushRound',a*6,14,13,12,8,8,'#78a384',0,1,a*.37);
  q('distantRound',0,17,14,4,4,3,gold);
  q('plushBlock',18,0,15,14,4.5,5,'#a7664b',0,1,-.22);
  const key=at(q,24,1,17,1,.26*Math.sin(t*1.47));
  key('horizontalDrum',4,0,0,12,9,5,gold);
  key('horizontalDrum',12,-.1,2,13,12,5,gold);
  key('horizontalDrum',4,2.3,0,4,3.2,1.6,'#ad704e');
  key('horizontalDrum',12,2.3,2,5.5,4.7,1.6,'#ad704e');
}

export function bedroomCompanionVignette(kind:string,x:number,y:number,anim:number,p:VignetteStamp){
  switch(kind){
    case 'bedroom_toy_train': wing(p,anim); break;
    case 'bedroom_rocking_horse': ironhead(p,anim); break;
    case 'bedroom_desk': swiftwing(p,anim); break;
    case 'bedroom_toybox': chestnut(p,anim); break;
    case 'bedroom_xmas_tree': ripple(p,anim); break;
    case 'bedroom_gift': if(x===649&&y===545)peep(p,anim); break;
    // Hopper is the existing full-size plush bunny. Never render a duplicate.
  }
}

