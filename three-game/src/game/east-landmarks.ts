import type { GameMap, RaidMapId } from './map';

type Piece = 'block' | 'smooth' | 'drum' | 'pine';
type Stamp = (shape:Piece,x:number,y:number,z:number,w:number,h:number,d:number,color:string,
  turn?:number,alpha?:number,pitch?:number,roll?:number)=>void;
type Landmark = [x:number,y:number,width:number,depth:number];

const sites: Partial<Record<RaidMapId, Landmark>> = {
  island: [3400,1664,86,66],
  spool: [2596,551,86,74],
  harbor: [3113,562,86,78],
  foundry: [3165,1334,124,64],
  bedroom: [1902,240,80,66],
  skerries: [3770,1310,85,66],
  playland: [3705,1270,94,70],
  hatchery: [3100,1320,82,72],
  desert: [3030,1190,96,76],
  outpost: [3340,1270,92,72],
  airbase: [2800,930,94,70],
  mausoleum: [3470,2155,94,78],
};

// Baked hardstand for the existing casting rig. No collision, mesh, glow,
 // runtime animation, or new texture: this is painted below roads and tracks.
export function paintFoundryLandmarkApron(c:CanvasRenderingContext2D) {
  const [x,y]=sites.foundry!;
  c.save(); c.translate(x,y+13);
  c.beginPath(); c.roundRect(-106,-69,212,138, [22,17,20,13]);
  c.fillStyle='#5f5749'; c.fill();
  c.beginPath(); c.roundRect(-103,-65,206,128, [20,15,17,12]);
  c.fillStyle='#746b59'; c.fill();
  c.beginPath(); c.roundRect(-95,-59,190,114, [13,11,12,10]); c.clip();
  const slab=c.createLinearGradient(-48,-55,67,58);
  slab.addColorStop(0,'#8a7a62'); slab.addColorStop(.62,'#716754'); slab.addColorStop(1,'#574d43');
  c.fillStyle=slab; c.fillRect(-97,-62,194,124);
  for(let j=0;j<4;j++) {
    const row=j*27-54;
    c.strokeStyle='#51483b';c.lineWidth=2.4;
    c.beginPath();c.moveTo(-100,row+23);c.lineTo(100,row+23);
    for(let col=-3;col<3;col++){
      const u=col*38+(j%2)*20;
      c.moveTo(u,row-4);c.lineTo(u,row+23);
    }
    c.stroke();
    c.strokeStyle='#b2a18488';c.lineWidth=1.4;
    c.beginPath();c.moveTo(-100,row+25);c.lineTo(100,row+25);c.stroke();
  }
  // A small localized warm dye under the ladle mouth, not a lava/pickup cue.
  const heat=c.createRadialGradient(29,-6,5,29,-6,48);
  heat.addColorStop(0,'#de99516d');heat.addColorStop(.52,'#c9824045');heat.addColorStop(1,'#c9824000');
  c.fillStyle=heat;c.fillRect(-21,-55,103,103);
  c.strokeStyle='#cdb58b99'; c.lineWidth=1.5;
  c.beginPath();c.setLineDash([3,5]);c.moveTo(-83,46);c.lineTo(82,46);
  c.moveTo(-84,-49);c.lineTo(-84,38);c.stroke();
  c.restore();
}

/** Existing landmark dressing baked under the roads; never terrain collision. */
export function paintCoastalLandmarkGround(c:CanvasRenderingContext2D, id:'harbor'|'desert') {
  const [x,y]=sites[id]!;
  c.save(); c.translate(x,y);
  if(id==='harbor'){
    // Local quay stiches match the original green-grey harbor wool.
    c.rotate(-.09);
    c.beginPath();c.roundRect(-95,-72,190,144,[23,17,23,17]);
    c.fillStyle='#526c6240';c.fill();
    c.beginPath();c.roundRect(-92,-68,184,135,[21,16,21,16]);
    c.fillStyle='#8fa397';c.fill();
    c.beginPath();c.roundRect(-86,-63,172,124,[18,14,18,14]);c.clip();
    const wool=c.createLinearGradient(-61,-62,76,61);
    wool.addColorStop(0,'#9aae9f');wool.addColorStop(.56,'#8fa397');wool.addColorStop(1,'#859b8f');
    c.fillStyle=wool;c.fillRect(-90,-66,180,132);
    for(let row=0;row<15;row++){
      c.strokeStyle=row%3===0?'#cad6c35c':'#b7caba44';c.lineWidth=row%3===0?2.6:1.6;
      const b=row*8-57;
      c.beginPath();c.moveTo(-86,b);c.quadraticCurveTo(-18,b-3,86,b+1);c.stroke();
      c.lineWidth=1.3;c.strokeStyle='#5a77694d';
      for(let i=0;i<14;i++){
        const a=-88+i*13+(row%2)*5;
        c.beginPath();c.moveTo(a,b-2);c.lineTo(a+4,b+3);c.stroke();
      }
    }
    // Short inset dock lashings: no open/closed loop or objective-shaped decal.
    c.lineCap='round';
    for(const side of [-1,1]){
      c.strokeStyle='#4f72666a';c.lineWidth=5;
      c.beginPath();c.moveTo(70*side,-34);c.bezierCurveTo(54*side,-18,82*side,-3,69*side,20);c.stroke();
      c.strokeStyle='#d8e3c973';c.lineWidth=1.9;c.setLineDash([2,4]);c.stroke();c.setLineDash([]);
    }
  } else {
    // Soft crescent seams are depressions in the sand-colored cloth, not cover.
    const fold=(px:number,py:number,r:number,tilt:number)=>{
      c.save();c.translate(px,py);c.rotate(tilt);
      const c0=c.createLinearGradient(0,-22,0,19);
      c0.addColorStop(0,'#7e482b00');c0.addColorStop(.46,'#99603b36');c0.addColorStop(.76,'#d2a16722');c0.addColorStop(1,'#d2a16700');
      c.fillStyle=c0;c.beginPath();c.moveTo(-r,6);
      c.bezierCurveTo(-r*.63,-26,r*.49,-31,r,-9);
      c.bezierCurveTo(r*.41,-13,-r*.3,13,-r,6);c.fill();
      const ridge=c.createLinearGradient(-r,0,r,0);
      ridge.addColorStop(0,'#f3d7a300');ridge.addColorStop(.35,'#f3d7a37f');ridge.addColorStop(.67,'#f3d7a373');ridge.addColorStop(1,'#f3d7a300');
      c.strokeStyle=ridge;c.lineWidth=2.7;c.beginPath();c.moveTo(-r,4);
      c.bezierCurveTo(-r*.5,-6,r*.53,-26,r,-10);c.stroke();c.restore();
    };
    fold(-133,31,83,-.16);fold(-80,92,112,-.25);
    // Sand keeps its hue. Two diffuse dye lobes attach to the awning feet;
    // no saturated blue, rings, water alpha or added animated shadows.
    for(const [px,py,rx,ry] of [[13,10,78,46],[39,23,52,31]]){
      c.save();c.translate(px,py);c.rotate(.14);c.scale(rx,ry);
      const shade=c.createRadialGradient(0,0,.12,0,0,1);
      shade.addColorStop(0,'#605e4245');shade.addColorStop(.58,'#746b4e2b');shade.addColorStop(1,'#746b4e00');
      c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
    }
  }
  c.restore();
}

/** Weather felt is pressed into the existing ground atlas, never a path or prop. */
export function paintWinterLandmarkGround(c:CanvasRenderingContext2D, id:'airbase'|'outpost') {
  const [x,y]=sites[id]!;
  c.save();c.translate(x,y);
  if(id==='airbase'){
    c.beginPath();c.rect(-90,-46,180,102);c.clip();
    c.lineCap='round';
    // A pale smoky wool pocket extends below the mast. All short stitch
    // pairs bend with the same swatch grain, but have no arrow head or axis.
    const pocket=c.createLinearGradient(0,-40,0,53);
    pocket.addColorStop(0,'#738c9700');pocket.addColorStop(.42,'#a4bdc454');pocket.addColorStop(.72,'#9cb2b86a');pocket.addColorStop(1,'#a2bbc000');
    c.fillStyle=pocket;c.beginPath();c.moveTo(-84,25);
    c.bezierCurveTo(-79,-11,-55,-24,-16,-18);c.bezierCurveTo(28,-10,64,-16,88,16);
    c.bezierCurveTo(75,40,47,56,17,48);c.bezierCurveTo(-28,39,-52,49,-84,25);c.fill();
    for(const [u,v,l] of [[-75,15,48],[19,25,64],[11,39,62]]){
      const yarn=c.createLinearGradient(u,0,u+l,0);
      yarn.addColorStop(0,'#d2dfdb00');yarn.addColorStop(.24,'#e8eae0a8');yarn.addColorStop(.76,'#e2e5dc9c');yarn.addColorStop(1,'#d2dfdb00');
      for(const dy of [0,4.8]){
        c.beginPath();c.moveTo(u,v+dy);c.bezierCurveTo(u+l*.24,v+dy+8,u+l*.68,v+dy-8,u+l,v+dy-2);
        c.strokeStyle=dy?'#71858a47':yarn;c.lineWidth=dy?1.5:2.2;c.stroke();
      }
    }
  }else{
    c.beginPath();c.rect(-92,-49,187,123);c.clip();
    const soft=c.createLinearGradient(-29,-42,26,69);
    soft.addColorStop(0,'#d6e9ee18');soft.addColorStop(.34,'#e6eeedc2');soft.addColorStop(.75,'#edf1e8da');soft.addColorStop(1,'#c4d9e800');
    c.fillStyle=soft;c.beginPath();c.moveTo(-86,30);
    c.bezierCurveTo(-88,7,-55,-27,-19,-22);c.bezierCurveTo(15,-5,40,-22,81,4);
    c.bezierCurveTo(99,25,72,60,42,63);c.bezierCurveTo(27,63,3,48,-11,56);
    c.bezierCurveTo(-47,70,-74,55,-86,30);c.fill();
    const warmth=c.createRadialGradient(5,36,5,5,36,58);
    warmth.addColorStop(0,'#c6a48274');warmth.addColorStop(.55,'#d1b19745');warmth.addColorStop(1,'#d1b19700');
    c.save();c.translate(0,16);c.scale(1,.57);c.fillStyle=warmth;c.fillRect(-58,-25,128,115);c.restore();
    c.strokeStyle='#f4fcfbb8';c.lineWidth=2.5;c.lineCap='round';
    c.beginPath();c.moveTo(-73,38);c.bezierCurveTo(-63,49,-52,49,-38,51);
    c.moveTo(24,48);c.bezierCurveTo(45,56,64,43,72,36);c.stroke();
    c.strokeStyle='#98b3c35e';c.lineWidth=1.1;
    c.beginPath();c.moveTo(-73,41);c.bezierCurveTo(-61,51,-52,52,-37,54);
    c.moveTo(25,51);c.bezierCurveTo(45,58,66,45,73,38);c.stroke();
  }
  c.restore();
}

/** The ticket counter's awning colors continue into an inset ground swatch. */
export function paintTicketBoothApron(c:CanvasRenderingContext2D) {
  const [x,y]=sites.playland!;
  c.save();c.translate(x,y);
  c.beginPath();c.rect(-89,-12,178,90);c.clip();
  // An incomplete scalloped hem, with no guiding or enclosing floor marking.
  const cloth=c.createLinearGradient(0,0,0,69);
  cloth.addColorStop(0,'#b87d8155');cloth.addColorStop(.53,'#d9a79d93');cloth.addColorStop(.92,'#c99b8a95');cloth.addColorStop(1,'#c99b8a46');
  c.fillStyle=cloth;c.beginPath();c.moveTo(-67,0);
  c.bezierCurveTo(-40,11,39,10,72,3);
  c.bezierCurveTo(75,16,85,30,81,41);
  c.bezierCurveTo(82,54,73,56,66,57);
  c.bezierCurveTo(61,70,47,70,39,62);
  c.bezierCurveTo(33,77,15,77,6,65);
  c.bezierCurveTo(-3,75,-19,73,-27,64);
  c.bezierCurveTo(-37,72,-53,66,-56,58);
  c.bezierCurveTo(-70,61,-78,47,-79,39);
  c.bezierCurveTo(-82,29,-69,21,-67,0);c.closePath();c.fill();c.clip();
  const flax=c.createLinearGradient(-78,36,78,36);
  flax.addColorStop(0,'#e6c2a000');flax.addColorStop(.29,'#eed0a78a');
  flax.addColorStop(.72,'#ead0ac96');flax.addColorStop(1,'#ead0ac00');
  c.strokeStyle=flax;c.lineWidth=13;c.lineCap='round';
  c.beginPath();c.moveTo(-71,42);c.bezierCurveTo(-28,46,33,51,74,39);c.stroke();
  c.strokeStyle='#ac75804a';c.lineWidth=4;
  c.beginPath();c.moveTo(-68,45);c.bezierCurveTo(-20,51,31,55,70,42);c.stroke();
  c.restore();
}

// Only the plinth blocks movement. Keep overhead details out of pathfinding.
export function placeLandmark(map:GameMap, id:RaidMapId, move:number) {
  const site=sites[id];
  if (!site) return map;
  const [x,y,w,h]=site;
  map.solids.push({id:map.solids.reduce((a,s)=>Math.max(a,s.id+1),0),kind:'asset',t:0,
    x:x-w/2,y:y-h/2,w,h,r:0,f:move,stamp:0,dead:false,hp:0,v:0});
  return map;
}

const ink='#443447', cream='#ffedbd', sun='#ffbc48', red='#db4c47', teal='#247878';
const TAU=Math.PI*2;
export const FOUNDRY_HALLMARK_CUE = 'annex-ladle';
export function foundryHallmarkPitch(elapsed?:number) {
  if(elapsed === undefined || elapsed <= 0 || elapsed >= .62) return 0;
  return .24 * Math.sin(Math.PI*elapsed/.62)**2;
}
/** Original binocular cache's visual rest site, away from its stock road.
 * No prop registration, interaction, collider, shadow pass or simulation. */
function desertSurveyRest(stamp:Stamp) {
  const x=3124,y=1243;
  const part=(shape:Piece,a:number,b:number,z:number,w:number,h:number,d:number,color:string,
    pitch=0,roll=0,yaw=0)=>stamp(shape,x+a,y+b,z,w,h,d,color,yaw,1,pitch,roll);
  const linen='#dcb17b', warp='#ecd099', tent='#9b6556', hide='#784e44', jade='#56817a';
  // One open-backed rolled cloth shade. Front opening remains uninterrupted.
  part('smooth',0,14,2,69,3,67,'#b88760');
  part('smooth',0,12,4,63,3,58,'#d6ac78');
  for(const dir of [-1,1]){
    part('block',dir*31,-19,23,5,44,5,hide,0,dir*.10);
    part('block',dir*31,16,22,5,42,5,hide,0,-dir*.08);
    part('smooth',dir*31,16,39,8,7,8,linen);
  }
  part('block',0,-16,47,70,5,6,hide);
  part('smooth',0,0,46,72,5,45,tent,-.15);
  part('smooth',0,1,48.4,67,4,43,linen,-.15);
  for(let i=-2;i<=2;i++){
    part('block',i*11,1,50,3.2,2.4,35,i%2?warp:'#b68260',-.15);
    part('smooth',i*12,22,45,11,4,6,warp);
  }
  // A low cloth-topped chart bench tied into the same shade, not a container.
  for(const dir of [-1,1])part('block',dir*21,27,9,5,15,14,hide,0,dir*.19);
  part('smooth',0,27,17,49,4.8,28,jade);
  part('block',-2,28,20.2,37,2,21,warp);
  for(const [u,v,l,angle] of [[-12,25,8,.52],[-6,23,10,-.10],[3,25,9,-.44],
                            [-11,30,9,.33],[-2,29,11,-.16],[7,32,8,-.43]] as const)
    part('smooth',u,v,22,l,1.4,1.8,tent,0,0,angle);
  part('smooth',16,30,21,5,2,14,linen,0,0,.07);
}

export function drawLandmark(id:RaidMapId, px:number, py:number,
  visible:(x:number,y:number,extent:number)=>boolean, stamp:Stamp, clothClock?:number, hallmarkElapsed?:number, bobbinElapsed=0) {
  if(id==='desert' && visible(3124,1243,108)) desertSurveyRest(stamp);
  const site=sites[id];
  if (!site || !visible(site[0],site[1],226)) return;
  const [x,y,w,d]=site;
  const alpha=py<y && py>y-175 && Math.abs(px-x)<95 ? .375 : 1;
  const part=(shape:Piece,a:number,b:number,z:number,sx:number,sy:number,sz:number,c:string,roll=0,pitch=0)=>
    stamp(shape,x+a,y+b,z,sx,sy,sz,c,0,alpha,pitch,roll);
  const disc=(a:number,b:number,z:number,size:number,thickness:number,c:string)=>
    part('drum',a,b,z,size,thickness,size,c,0,Math.PI/2);
  stamp('smooth',x+5,y+4,1,w*1.44,3,d*1.35,'#483535',0,.25);
  switch(id) {
    case 'island': {
      // Railway clock, twin semaphore arms and a winged brass finial.
      part('block',0,0,8,92,16,70,ink);
      part('block',0,0,21,78,14,56,teal);
      part('block',0,0,76,35,112,32,teal);
      for(const sign of [-1,1]){
        part('block',sign*12,16,72,4,90,4,sun);
        part('block',sign*48,-3,120,79,16,10,red,sign*.31);
        part('block',sign*72,-3,128,10,17,11,cream,sign*.31);
        part('block',sign*16,0,189,32,10,12,sun,sign*.32);
      }
      disc(0,4,142,89,34,ink); disc(0,23,142,80,8,sun); disc(0,29,142,69,6,cream);
      for(let j=0;j<12;j++){
        const t=j*TAU/12;
        part('block',29*Math.sin(t),33,142+29*Math.cos(t),3,j%3?5:8,3,ink,-t);
      }
      part('block',-7,36,149,5,22,4,ink,.78);
      part('block',11,36,149,5,29,4,ink,-1.02);
      disc(0,39,142,10,5,red);
      part('smooth',0,0,193,19,19,19,sun);
      break;
    }
    case 'spool': {
      // Raised timber header tank feeds the rice beds. Preserve the old plinth footprint.
      part('block',0,0,7,86,14,74,'#846348');
      for (const x of [-27,27]) for (const y of [-23,23]){
        part('block',x,y,35,10,57,10,'#ab7850');
        part('block',x,y,10,14,7,14,'#c19361');
      }
      for (const y of [-22,22]) {
        part('block',0,y,36,57,7,7,'#ad7c50',y<0?-.63:.63);
        part('block',0,y,55,67,8,9,'#70513d');
      }
      part('drum',0,0,65,74,10,66,'#5f5145');
      part('drum',0,0,87,71,43,64,'#9a694e');
      for (const z of [70,87,104]) part('drum',0,0,z,74,5,67,'#4e7069');
      for(let j=0;j<13;j++){
        const t=j*TAU/13;
        part('block',35.5*Math.cos(t),32*Math.sin(t),88,3,35,4,j%2?'#ba8d59':'#81573e',t);
      }
      part('drum',0,0,110,77,8,69,'#c39362');
      part('block',4,0,119,20,9,11,'#d6af71');
      part('block',18,34,76,13,13,24,'#966f46');
      part('block',18,46,66,9,22,8,'#638881');
      part('smooth',18,46,49-(bobbinElapsed%1)*8,3,8,3,'#9bc3b8');
      part('block',16,32,9,57,8,20,'#a68a65');
      part('block',16,32,14,49,2,14,'#6d9b94');
      break;
    }
    case 'harbor': {
      // A striped channel buoy with a sewn life ring.
      part('drum',0,0,15,105,30,105,teal);
      for(let j=0;j<4;j++)part('drum',0,0,40+j*21,78-j*7,24,78-j*7,j%2?cream:red);
      part('drum',0,0,116,77,11,77,ink);
      part('drum',0,0,139,43,38,43,'#ffe684');
      for(const a of [-1,1])part('block',a*22,0,139,6,41,7,ink);
      part('pine',0,0,168,77,33,77,teal);
      part('smooth',0,0,185,15,15,15,red);
      for(let j=0;j<16;j++){
        const t=j*TAU/16;
        part('smooth',28*Math.cos(t),43,61+28*Math.sin(t),17,14,16,j%4<2?cream:'#fa5c32',t);
      }
      break;
    }
    case 'foundry': {
      // Suspended ladle, inset molten felt and two cast ingots.
      const iron='#4c5462', fire='#ff7139';
      part('block',0,0,7,132,15,76,ink);
      for(const sign of [-1,1]){
        part('block',sign*55,0,77,16,143,24,iron);
        part('block',sign*55,0,38,18,22,26,sun);
        disc(sign*55,16,101,22,16,ink); disc(sign*55,26,101,10,5,sun);
        part('block',sign*33,0,120,6,59,7,ink);
      }
      part('block',0,0,151,149,18,27,iron);
      for(let j=-3;j<=3;j++)part('block',j*18,15,151,8,16,3,sun,.47);
      part('drum',0,0,84,74,59,74,iron,-.36);
      part('drum',11,0,112,84,10,84,ink,-.36);
      part('drum',13,0,118,71,5,71,fire,-.36);
      part('smooth',18,1,120,44,5,47,'#ffda57',-.36);
      part('block',14,21,25,34,17,25,fire);
      // The Foundry's left master casting bears an actual felt webbed-foot
      // hallmark. Every element uses the same rigid local turn; no collider.
      const tilt=foundryHallmarkPitch(hallmarkElapsed), s=Math.sin(tilt), co=Math.cos(tilt);
      const cast=(shape:Piece,x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>
        part(shape,-24+x,21+y*co+z*s,25+z*co-y*s+8*s,w,h,d,c,0,tilt);
      cast('block',0,0,0,34,17,25,'#c35f3d');
      cast('block',0,0,8.4,31,2.3,23,'#db8850');
      cast('drum',0,0,9.9,21,1.3,18,'#6d443c');
      cast('drum',0,2.5,11.0,8.5,1.2,6,'#f5be77');
      for(const [x,y] of [[-5,-1.8],[0,-4.2],[5,-1.8]]) cast('drum',x,y,11.1,4.8,1.2,5.1,'#f5be77');
      break;
    }
    case 'bedroom': {
      // An actual little sewn Christmas dollhouse, not a purple cuboid.
      // The 80x66 original collider/inspection point stays exactly as authored.
      const oat='#edcfaa', warm='#d8ad8c', plum='#945274', roof='#a95773';
      const sage='#729b91', dark='#684559', flax='#f9e3be', brass='#dfb36e';
      // Upholstered wooden toy base with a low rounded edge and continuous hem.
      part('smooth',0,0,4.5,81,9,67,'#82624e');
      part('block',0,0,10,75,9,61,warm);
      part('block',0,0,34,72,47,59,oat);
      part('block',0,0,51,73,7,61,flax);
      // Fill the gable all the way to the ridge. The stacked narrow felt
      // courses make a triangular wall behind the real inclined roof panels.
      for(let i=0;i<6;i++) {
        const width=67-i*10;
        part('block',0,0,56+i*4.6,width,5.5,58,i%2?oat:warm);
      }
      // Two joined roof slopes with smaller rounded textile quilt courses.
      for(const side of [-1,1]) {
        const roll=-side*.57;
        part('smooth',side*20.5,0,69,51,9.5,75,plum,roll);
        part('block',side*20.5,0,72,49,5.5,74,roof,roll);
        for(let i=0;i<4;i++){
          const y=-27+i*18;
          part('smooth',side*20.5,y,74,46,4.4,14,i%2?'#c47991':'#b56885',roll);
          part('smooth',side*37.2,y,63,7,6,14,'#c98c9d',roll);
        }
        // Soft bound eaves and front seams, not projecting roof slabs.
        part('smooth',side*42,0,58.2,8,7.8,77,flax,roll);
        for(const u of [11,22,33]) {
          const z=85-u*.64;
          part('smooth',side*u,37,z,7,3.6,3.7,flax,-side*.57);
        }
      }
      part('smooth',0,0,84,10,8.5,75,'#d99ba7');
      part('smooth',0,0,84.5,3.5,3,75,flax);
      // Front door has a real arched felt frame, inset panels and brass knob.
      part('block',0,30.5,25,23,29,5,dark);
      part('smooth',0,31,39,23,16,5,dark);
      part('block',0,33.5,24,17,25,3.5,sage);
      part('smooth',0,34,36.3,17,13,4,sage);
      part('block',0,35.5,23,2,22,1.8,'#9db8a0');
      part('smooth',5.7,37,25,4.6,4.6,3.8,brass);
      part('smooth',0,35,8,27,4.8,12,warm);
      // Padded joined window surrounds with inset glass and a little sill.
      for(const side of [-1,1]){
        part('block',side*24,30.7,32,18,20,5,dark);
        part('smooth',side*24,33,32,16,18,4,flax);
        part('block',side*24,35,32,11.5,13.5,3,'#85aaa7');
        part('block',side*24,37,32,1.6,12,1.4,flax);
        part('block',side*24,37,32,10.8,1.6,1.4,flax);
        part('smooth',side*24,36,21.5,19,4.5,8,warm);
        // Narrow, softly rolled side window set into the original wall.
        part('block',side*36.8,0,34,5,21,21,dark);
        part('smooth',side*39,0,34,4,18,19,flax);
        part('block',side*40.8,0,34,2.5,12,13,'#85aaa7');
        part('block',side*42,0,34,1.5,11,1.6,flax);
        part('block',side*42,0,34,1.5,1.6,12,flax);
      }
      // A small attic medallion and chimney complete the recognizable house.
      part('smooth',0,31.7,64,18,18,5,flax);
      part('smooth',0,34.5,64,12.7,12.7,3.5,sage);
      part('smooth',0,37,64,9,2.6,2.2,brass);
      part('smooth',0,37,64,2.6,9,2.2,brass);
      part('block',24,-15,78,12,27,14,plum);
      part('block',24,-15,90,16,6,17,warm);
      part('smooth',24,-15,94,17,5,18,flax);
      // Tiny stitched stars, not high-contrast random grit.
      for(const side of [-1,1]){
        part('smooth',side*29,33.9,48,9,2.7,2.2,brass);
        part('smooth',side*29,34.5,48,2.7,9,2.2,brass);
      }
      break;
    }
    case 'skerries': {
      // Tidebell on a brass-capped stone arch, distinct from the older lighthouse.
      const stone='#8d9c96', seam='#b9bbae', brass='#d99f56';
      part('block',0,0,8,83,15,68,ink);
      for(const s of [-1,1]){
        for(let j=0;j<4;j++)part('block',s*34,0,24+j*21,23,21,34,j%2?stone:seam);
        const angle=s*.63;
        part('block',s*21,0,103,44,21,30,stone,angle);
        part('block',s*22,17,94,5,13,3,cream,angle);
      }
      part('block',0,0,114,48,18,33,seam);
      part('block',0,17,117,30,9,3,teal);
      part('drum',0,0,91,8,28,8,ink);
      part('drum',0,0,69,20,14,20,brass);
      part('drum',0,0,59,34,10,34,sun);
      part('drum',0,0,52,38,5,38,brass);
      part('smooth',0,0,45,9,9,9,ink);
      // Three real arrival tags for the nearby read action. Soft folded corners,
      // single fastening stitches and one crab track fit the existing plaque.
      for(const [u,z,trim,w,h,turn] of [
        [-10.8,114.7,'#e9d5a9',9.3,14,-.09],
        [0,113.4,'#c4d9be',9.6,16,.04],
        [10.8,114.7,'#f1e5c6',9.2,13,.13],
      ] as const) {
        part('smooth',u,20,z,w+1.2,h+1.2,3,'#725b53',turn);
        part('block',u,21.4,z+.3,w,h-2,1.8,trim,turn);
        part('smooth',u,22.4,z+h*.33,2.2,2.2,.9,'#96785b');
        if(u!==0) {
          part('block',u,22.5,z-1.3,w*.47,1.1,.9,'#967d69',turn);
          part('block',u+.2,22.5,z-4,w*.34,.9,.9,'#ad9278',turn);
        } else {
          // Twin pincer lobes and a thread stem, in muted aubergine ink.
          part('smooth',-1.5,22.9,z-.5,2.45,2.7,.85,'#684558',-.28);
          part('smooth',1.4,22.9,z-.5,2.45,2.7,.85,'#684558',.28);
          part('block',0,22.9,z-3.2,1.4,2.25,.85,'#684558');
        }
      }
      break;
    }
    case 'playland': {
      // Printed ticket shutter, colored awning and marquee bulbs.
      const rose='#db6778', lilac='#73669f', foam='#ffdd88';
      part('block',0,0,8,92,14,67,ink);
      part('block',0,0,38,87,55,62,lilac);
      part('block',0,33,46,65,27,4,ink);
      part('block',0,36,36,71,9,14,teal);
      part('block',0,34,16,40,13,4,rose);
      for(let j=-3;j<=3;j++){
        part('block',j*13,11,72,14,10,76,j%2?cream:rose,0,-.17);
        part('smooth',j*13,49,67,14,11,7,j%2?cream:rose);
      }
      part('block',0,9,89,78,24,16,ink);
      part('smooth',0,18,89,70,17,5,foam);
      part('block',0,21,89,37,5,3,rose);
      for(let j=-4;j<=4;j++)part('smooth',j*8,19,101,4,4,4,cream);
      break;
    }
    case 'hatchery': {
      // A planted felt display, not a walk-through arch: the planter face
      // and diagonal braid both close the old aperture in the approach view.
      const stem='#547650', wood='#9f745b', dark='#ad4161', blush='#ed7b88';
      part('block',0,0,10,81,20,70,'#5e3c52');
      part('block',0,0,25,80,22,66,'#77485c');
      part('block',0,1,38,81,7,69,'#ba7b83');
      part('block',0,1,41,70,3,58,'#594237');
      part('block',0,35,25,44,2.1,2,'#a96778');
      for(const side of [-1,1]) {
        part('block',side*32,-9,68,8,69,11,wood);
        part('block',side*20,-9,103,43,9,11,wood,side*.32);
        part('block',side*7,-6,72,7,62,7,side>0?'#9b6c59':'#785346',side*.64);
      }
      part('block',0,-8,112,29,8,11,wood);
      for(const [a,b,z,k] of [[-31,13,53,.86],[-25,13,76,1],
        [-12,13,63,.91],[8,12,82,1.06],[26,12,52,1],
        [30,12,72,.90],[25,1,93,.83],[0,1,105,.74]]) {
        part('smooth',a-5,b-3,z-5,17*k,9*k,10*k,stem,-.4);
        part('smooth',a,b,z,16*k,15*k,10*k,dark);
        part('smooth',a+1,b+4,z+1,9*k,8*k,6*k,blush,.2);
      }
      break;
    }
    case 'desert': {
      // Hand-stitched shade canopy over a tiny enamel water clock.
      const spice='#be603d', sand='#e8b66d', blue='#3d8b98';
      part('block',0,0,8,95,14,74,'#744b3f');
      for(const s of [-1,1])part('block',s*40,-6,51,8,83,8,ink);
      for(let j=-3;j<=3;j++)part('smooth',j*14,0,96,15,10,84,j%2?spice:sand,0,-.12);
      for(let j=-3;j<=3;j++)part('smooth',j*14,42,90,8,10,6,j%2?cream:spice);
      part('drum',0,0,25,43,33,43,blue);
      part('drum',0,0,44,48,8,48,cream);
      part('drum',0,0,50,33,5,33,'#6fbcca');
      part('block',0,0,59,7,20,7,spice);
      part('smooth',0,0,72,14,16,14,blue);
      for(const s of [-1,1])part('block',s*11,18,29,2,14,3,cream);
      break;
    }
    case 'outpost': {
      // Snow-covered hand-warmer stand; the felt mittens are a readable logo.
      const pine='#53746c', snow='#dce9ea', scarlet='#bb5353';
      part('block',0,0,8,90,15,70,ink);
      part('block',0,0,33,81,47,62,pine);
      part('block',0,34,41,45,23,5,ink);
      part('block',0,38,35,47,6,10,sun);
      for (const s of [-1,1]){
        part('smooth',s*19,0,65,50,15,75,pine,-s*.33);
        part('smooth',s*19,0,72,46,7,67,snow,-s*.33);
      }
      part('block',26,-14,80,13,37,13,ink);
      part('smooth',26,-14,99,21,8,21,snow);
      for (const s of [-1,1]){
        part('smooth',s*26,36,55,15,21,5,scarlet,s*.24);
        part('smooth',s*20,39,52,7,10,4,scarlet,-s*.55);
        part('block',s*26,40,47,12,4,3,cream,s*.24);
      }
      break;
    }
    case 'airbase': {
      // Riveted runway pedestal and stuffed orange/cream windsock.
      const navy='#4f6077', orange='#f18c4e', steel='#a7aca9';
      part('block',0,0,7,94,14,68,navy);
      part('block',0,0,15,72,6,45,steel);
      part('block',-31,0,64,8,97,8,navy);
      part('smooth',-31,0,119,14,14,14,sun);
      if(clothClock === undefined) {
        for(let j=0;j<6;j++){
          const x=-24+j*15,z=115-j*4,r=33-j*3;
          part('drum',x,0,z,r,17,r,j%2?cream:orange,-Math.PI/2+.23);
        }
      } else {
        // Start in the unchanged dark cuff; the first two bands hold the seam.
        // Three jointed sections reuse the original six tapered felt drums.
        const phase=clothClock*1.27, step=Math.hypot(15,4), rest=-Math.atan2(4,15);
        let a=-31.5,b=0,c=117;
        for(let section=0;section<3;section++){
          const flex=section*.5, lag=phase-section*.42;
          const yaw=flex*.12*Math.sin(lag);
          const slope=rest+flex*(.076*Math.sin(lag+.72)+.012*Math.sin(2*lag));
          const h=Math.cos(slope);
          const dx=step*h*Math.cos(yaw),dy=step*h*Math.sin(yaw),dz=step*Math.sin(slope);
          for(let band=0;band<2;band++){
            const j=section*2+band,r=33-j*3;
            stamp('drum',x+a+dx*.5,y+b+dy*.5,c+dz*.5,r,17,r,j%2?cream:orange,yaw,alpha,0,-Math.PI/2+slope);
            a+=dx; b+=dy; c+=dz;
          }
        }
      }
      part('smooth',-27,0,115,11,26,25,ink);
      for(let j=-2;j<=2;j++)part('block',j*13,17,20,5,4,7,orange,.6);
      break;
    }
    case 'mausoleum': {
      // Gilded crown-and-thread memorial, outside the sealed palace gates.
      const violet='#79689a', gold='#dda756', granite='#77838b';
      part('block',0,0,8,94,16,78,ink);
      part('block',0,0,24,82,16,64,granite);
      part('block',0,0,52,57,40,42,violet);
      // Inset felt escutcheon: solid violet backing, diagonal embroidered
      // scepter, and restrained blanket stitches. No open portal or highlight.
      part('block',0,22,52,43,31,4,'#54435f');
      part('smooth',0,24,52,40,29,4,'#91799a');
      part('smooth',0,26,52,34,25,3,'#584565');
      part('block',0,28,51,3,22,2.2,'#c19a62',-.66);
      part('drum',6.8,28.8,60,6.6,3.6,6.6,'#cba876',0,Math.PI/2);
      part('smooth',6.8,31,60,3.7,1.8,3.7,'#a17a68');
      part('smooth',-7,28.7,43,4.1,2.8,4.1,'#b28b61');
      for(const side of [-1,1]){
        part('block',side*15,28,49,1.7,7,1.4,'#aa8b9c',side*.2);
        part('smooth',side*12,28,57,2.6,2,2.9,'#aa8b9c');
      }
      part('drum',0,0,78,63,17,63,gold);
      part('drum',0,0,88,58,9,58,teal);
      for(let j=0;j<5;j++){
        const x=(j-2)*13;
        const z=j===2?107:103;
        part('block',x,5,z,12,26,19,gold,(j-2)*.13);
        part('smooth',x,5,z+15,11,11,11,sun);
      }
      part('smooth',0,16,95,12,11,5,red);
      break;
    }

  }
}
