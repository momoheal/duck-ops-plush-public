import type { GameMap, SceneryProp } from './map';

const COVES = [
  { bank:0, x:154, y:1305, rx:143, ry:114, angle:-.30, tint:'#f5d991' },
  { bank:6, x:599, y:2175, rx:119, ry:96, angle:.63, tint:'#f1d49a' },
] as const;
const SHOALS = [
  [2765,625,1.16,.15,'reef_seastack'],
  [2814,701,1.38,-.42,'reef_strata'],
  [2871,683,.8,.22,'reef_shingle'],
  [2933,731,.83,-.2,'reef_seastack'],
  [355,1630,.76,.34,'reef_shingle'],
  [220,1690,1.02,-.25,'reef_strata'],
  [78,1445,.65,.36,'reef_shingle'],
] as const;
type Shoal = (typeof SHOALS)[number];

/**
 * A prop center outside a deck still lets a tall panel or foam crest project
 * across it. Check distance to the rotated visible deck (including rail caps),
 * then reserve the entire prop envelope and an elevation/short-camera margin.
 */
export function shoalDeckGap(
  x:number,y:number,scale:number,kind:Shoal[4],bridge:SceneryProp,
):number {
  if(!bridge.len || !bridge.width)return Infinity;
  const dx=x-bridge.x,dy=y-bridge.y,c=Math.cos(bridge.rot),s=Math.sin(bridge.rot);
  const u=dx*c+dy*s,v=-dx*s+dy*c;
  const deck=Math.hypot(Math.max(0,Math.abs(u)-bridge.len*.5-10),
    Math.max(0,Math.abs(v)-bridge.width*.5-8));
  // Max horizontal geometry/foam radius and an allowance for height parallax.
  const size=kind==='reef_seastack'? [76,110] : kind==='reef_strata'? [88,58] : [74,36];
  const deckRise=bridge.kind==='stone_bridge'?55:20;
  const projectedRise=1.25*Math.max(size[1]*scale,deckRise);
  return deck - scale*size[0] - projectedRise - 22;
}

function safeShoals(map:GameMap): readonly Shoal[] {
  const sea=map.seascape;
  if(!sea)return [];
  return SHOALS.filter(([x,y,s,,kind])=>{
    const onWater=map.water.some(w=>!!w.w && !!w.h && Math.abs(x-w.x)<=w.w*.5 && Math.abs(y-w.y)<=w.h*.5);
    return onWater && sea.bridges.every(bridge=>shoalDeckGap(x,y,s,kind,bridge)>=0);
  });
}

export const SKERRIES_BEACH_RUNS = [
  [[349,1282],[285,1313],[218,1336],[165,1321]],
  [[726,2122],[685,2153],[649,2174],[597,2185]],
] as const;

/** Scenic only: retain the same playable shore, navigation, and camp scenery. */
export function addSkerriesBeaches(map: GameMap): GameMap {
  const put = (kind:SceneryProp['kind'],x:number,y:number,scale:number,rot:number) =>
    map.props.push({kind,x,y,scale,rot,solid:false});
  // West patchwork beach: two different daybeds, umbrella and a picnic basket.
  put('skerries_stripe_lounger',151,1301,.87,.31);
  put('skerries_gingham_lounger',177,1360,.87,-.10);
  put('skerries_sunshade',179,1267,.77,.15);
  put('skerries_picnic',206,1348,.88,.29);
  // South shell cove: low open daybed, towel hamper, no duplicate umbrella.
  put('skerries_gingham_lounger',598,2198,.91,-1.12);
  put('skerries_picnic',634,2187,.75,.54);
  for(const [x,y,s,a,kind] of safeShoals(map)) put(kind,x,y,s,a);
  return map;
}

export function skerriesBeachBounds(p:SceneryProp) {
  const scale=p.scale;
  switch(p.kind) {
    case 'reef_seastack': return {margin:166*scale,width:105*scale,depth:82*scale,height:110*scale};
    case 'reef_strata': return {margin:175*scale,width:130*scale,depth:95*scale,height:51*scale};
    case 'reef_shingle': return {margin:115*scale,width:110*scale,depth:75*scale,height:30*scale};
    case 'skerries_sunshade': return {margin:150*scale,width:104*scale,depth:104*scale,height:90*scale};
    case 'skerries_stripe_lounger':
    case 'skerries_gingham_lounger': return {margin:110*scale,width:79*scale,depth:48*scale,height:31*scale};
    case 'skerries_picnic': return {margin:95*scale,width:49*scale,depth:28*scale,height:21*scale};
  }
}

type Shape='round'|'smooth'|'plushPanel'|'plushCone'|'disc'|'drum';
type Part=(shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,
  pitch?:number,alpha?:number,roll?:number,yaw?:number)=>void;

export function drawSkerriesBeachProp(kind:string,p:Part,shadow:(w:number,d:number)=>void):boolean {
  const sand='#f5e0b5', coral='#ce8269', red='#b76359', aqua='#74aba7', cedar='#846554';
  const layer=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,roll=0,yaw=0)=>
    p('plushPanel',x,y,z,w,h,d,c,0,1,roll,yaw);
  if(kind==='skerries_stripe_lounger'||kind==='skerries_gingham_lounger'){
    const blue=kind==='skerries_gingham_lounger', cotton=blue?aqua:coral, thread=blue?'#4f7e80':red;
    shadow(77,43);
    for(const y of [-18,18]){
      layer(-4,y,14,72,6,5,cedar);
      layer(-29,y,20,32,6,5,cedar,-.54);
      for(const x of [-22,22]) layer(x,y,6,8,12,6,cedar,x>0?.23:-.23);
    }
    const bands=blue?7:5;
    for(let i=0;i<bands;i++){
      const size=34/bands, y=-17+size*(i+.5);
      layer(10,y,16,45,5,size+.3,i%2?sand:cotton);
      layer(-26,y,24,32,5,size+.3,i%2?sand:cotton,-.53);
      if(blue && i%2===0) for(const x of [-2,12,26]) layer(x,y,19,5,1,size,'#cee4d7');
    }
    for(const y of [-17,17]){
      layer(10,y,19,47,2.4,2.9,thread);
      layer(-26,y,27,31,2.4,2.9,thread,-.53);
    }
    p('smooth',-29,0,30,13,8,24,blue?'#efdeaf':'#f4c684',0,1,-.49);
    return true;
  }
  if(kind==='skerries_sunshade'){
    shadow(106,72);
    p('drum',0,0,6,24,11,24,'#b39776');
    p('drum',0,0,37,5.5,68,5.5,cedar);
    p('plushCone',0,0,74,104,33,104,sand);
    p('round',0,0,95,9,10,9,coral);
    for(let i=0;i<9;i++){
      const a=i*2*Math.PI/9, x=Math.cos(a),y=Math.sin(a);
      layer(38*x,38*y,67,13,3,4,i%2?red:aqua,.34,a);
      p('round',48*x,48*y,62,10,6,10,i%2?coral:aqua);
    }
    return true;
  }
  if(kind==='skerries_picnic'){
    shadow(43,27);
    layer(0,1,5,45,8,29,'#a78664');
    layer(5,9,10,31,10,13,sand,0,.12);
    layer(-5,-5,12,35,14,17,coral,0,-.15);
    p('round',-6,-5,22,25,3,12,'#5c8277');
    p('drum',10,11,14,7.5,11,7.5,aqua);
    for(let i=0;i<6;i++)layer(-18+i*5,-13,14,2,3,2,'#e3af87');
    return true;
  }
  if(kind==='reef_seastack'){
    // Leaning outcrop, a shoulder and a single small spur; not a pile of spheres.
    p('smooth',0,0,8,90,21,66,'#546867');
    p('smooth',-13,-4,29,49,58,46,'#777d7d',0,1,.26);
    p('smooth',-21,-7,60,36,54,38,'#8b8690',0,1,.18);
    p('round',-29,-9,84,31,23,31,'#a39a9c',0,1,.22);
    p('smooth',19,2,23,39,47,43,'#686e74',0,1,-.30);
    p('round',30,19,12,29,28,25,'#77747b');
    for(const [x,y,z,w,a] of [[-16,19,29,32,-.13],[-24,10,56,25,.20],[18,22,17,20,-.25],[-30,2,75,17,.3]])
      layer(x,y,z,w,3,5,'#b7b39d',.1,a);
    return true;
  }
  if(kind==='reef_strata'){
    // A flat broad ledge splitting into layers and flaking into the tide.
    p('smooth',0,0,8,133,21,88,'#4f676c',0,1,0,-.1);
    p('smooth',-9,-5,18,104,25,65,'#727780',0,1,-.07,-.21);
    p('smooth',-25,-7,30,76,32,58,'#8d8489',0,1,.09,-.14);
    p('smooth',-34,-10,43,56,16,45,'#a49895',0,1,.06,-.22);
    p('smooth',34,13,17,37,24,38,'#7b7779',0,1,.16,.25);
    for(const [u,v,z,w,a] of [[-25,18,30,53,-.14],[-26,-27,33,34,.18],[4,28,15,43,-.24],[38,23,18,18,.2]])
      layer(u,v,z,w,3,5,'#c7b49a',.08,a);
    return true;
  }
  if(kind==='reef_shingle'){
    const pieces=[[-32,4,35,18,24,.21],[-12,-6,34,29,26,-.32],[14,-3,31,23,25,.14],
      [32,7,27,17,27,-.33],[1,18,22,17,19,.23],[-20,18,21,16,22,-.18]];
    for(let i=0;i<pieces.length;i++){
      const [x,y,w,h,d,a]=pieces[i];
      p(i%2?'smooth':'round',x,y,h*.41,w,h,d,['#737682','#8a8482','#9e9990','#657679'][i%4],0,1,a);
    }
    return true;
  }
  return false;
}

function outline(bank:readonly (readonly[number,number])[]) {
  const path=new Path2D();
  bank.forEach(([x,y],i)=>{ if(i)path.lineTo(x,y); else path.moveTo(x,y); });
  path.closePath();
  return path;
}

// Town and South coves use shaped, irregular appliqué rather than more uniform
// coastline tint. Clip to the exact shore so no new apparent path lies on sea.
export function paintSkerriesBeaches(c:CanvasRenderingContext2D,map:GameMap) {
  if(!map.seascape)return;
  for(let i=0;i<COVES.length;i++){
    const b=COVES[i], bank=map.seascape.banks[b.bank];if(!bank)continue;
    c.save();c.clip(outline(bank));c.translate(b.x,b.y);c.rotate(b.angle);
    const wash=c.createRadialGradient(-21,4,8,0,0,Math.max(b.rx,b.ry));
    wash.addColorStop(0,b.tint);wash.addColorStop(.64,'#f5d59cef');wash.addColorStop(1,'#eed19b05');
    const coast=new Path2D();
    coast.moveTo(-b.rx*.91,-b.ry*.64);
    coast.bezierCurveTo(-b.rx*1.03,-b.ry*.92,b.rx*.52,-b.ry*1.07,b.rx*.82,-b.ry*.44);
    coast.bezierCurveTo(b.rx*1.23,b.ry*.07,b.rx*.94,b.ry*.38,b.rx*.48,b.ry*.65);
    coast.bezierCurveTo(b.rx*.09,b.ry*.94,-b.rx*.58,b.ry*.79,-b.rx*.99,b.ry*.46);
    coast.closePath();c.fillStyle=wash;c.fill(coast);c.clip(coast);
    for(let j=0;j<38;j++){
      const x=(j*41%223)-104,y=(j*31%187)-91;
      c.lineWidth=j%7===0?2.4:1.1;c.strokeStyle=j%4?'#aa805749':'#fff3cda0';
      c.beginPath();c.moveTo(x-4,y);c.quadraticCurveTo(x,y+2,x+5+(j%5),y-1);c.stroke();
    }
    for(const [x,y,a] of [[-40,4,.21],[40,39,-.6],[-45,41,1.1],[68,-30,-.4],[-46,-46,-.45],[3,59,-.4]]){
      c.save();c.translate(x,y);c.rotate(a);
      c.fillStyle='#b58a68';c.beginPath();c.ellipse(1,2,8,4,0,0,Math.PI*2);c.fill();
      c.fillStyle='#fff0ce';c.beginPath();c.ellipse(0,0,7,4,0,0,Math.PI*2);c.fill();
      c.strokeStyle='#cd9c83';c.lineWidth=1.3;
      for(let j=-1;j<=1;j++){c.beginPath();c.moveTo(-3,0);c.lineTo(j*3+2,-2*Math.abs(j)+3);c.stroke();}
      c.restore();
    }
    c.restore();
  }
  // A few broken surf lines around the offshore stacks; explicitly clipped to water.
  const wet=new Path2D();wet.rect(0,0,map.w,map.h);
  for(const bank of map.seascape.banks)wet.addPath(outline(bank));
  c.save();c.clip(wet,'evenodd');
  for(const [x,y,s,a] of safeShoals(map)){
    c.save();c.translate(x,y);c.rotate(a);
    for(let j=0;j<3;j++){
      c.beginPath();c.ellipse(2*s,9*s,(52+10*j)*s,(30+6*j)*s,0,.24+j*.16,3.46+j*.12);
      c.strokeStyle=j===0?'#2b64788a':j===1?'#fff0c6b9':'#daf7eaaa';
      c.lineWidth=j===0?7:2.4;c.setLineDash(j===2?[8,6,4,4]:[]);c.stroke();
    }
    c.restore();
  }
  c.restore();
}

