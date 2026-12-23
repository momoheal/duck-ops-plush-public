import * as THREE from 'three';
import type { Game } from './game';
import { packEastWeave } from './apron-skerries-weave';
import { millApronWaterPath } from './mill-branch';

type Cut = 'pasture' | 'water' | 'works' | 'alpine' | 'dune' | 'festival' | 'court';
type Swatch = readonly [string,string,string,string,string,Cut];
const swatches: Record<string,Swatch> = {
  island:['#647b66','#526c60','#3d5e55','#789485','#c2b290','pasture'],
  spool:['#8f845a','#777a53','#596a50','#a4a275','#d0b482','pasture'],
  skerries:['#537d8c','#426d81','#385469','#6f9aa7','#b4b8ae','water'],
  harbor:['#557588','#476578','#3a5269','#7196a1','#adaca1','water'],
  foundry:['#74645e','#63595b','#524c54','#8d7772','#bb987c','works'],
  hatchery:['#637d69','#526f62','#3e5f58','#7fa181','#c1b08b','pasture'],
  playland:['#8c7890','#776a85','#615979','#af9bab','#d0b5a4','festival'],
  outpost:['#9bafbe','#839bad','#718799','#b8cbd2','#dec6ac','alpine'],
  airbase:['#687980','#586974','#4e5c69','#8a9a9d','#baab8c','works'],
  desert:['#ae9478','#957c69','#7e6b62','#c2a589','#dcc398','dune'],
  mausoleum:['#7f7785','#6b667a','#575a70','#aba2ab','#ccbaa2','court'],
  vehicleRange:['#717e68','#657360','#566556','#9da28c','#c4b694','works'],
};
const apron=830;
const hash=(i:number,s:number)=>((Math.imul(i+71,0x45d9f3b)^Math.imul(s+913,0x119de1f3))>>>0)%991/991;

function mark(c:CanvasRenderingContext2D, x:number, y:number, s:number, cut:Cut, type:number) {
  c.beginPath();
  if(cut==='water') {
    c.moveTo(x-s,y);
    c.bezierCurveTo(x-s*.45,y-s*.26,x+s*.45,y+s*.18,x+s,y-s*.06);
    c.stroke();
    return;
  }
  if(cut==='works'||cut==='court') {
    const w=s*(cut==='court'?.65:.86),h=s*(type%2?.8:.47);
    c.moveTo(x-w,y);
    c.lineTo(x-w,y-h*.62);
    c.lineTo(x-w*.37,y-h*.62);
    c.lineTo(x-w*.37,y-h);
    c.lineTo(x+w*.26,y-h);
    c.lineTo(x+w*.26,y-h*.7);
    c.lineTo(x+w,y-h*.7);
    c.lineTo(x+w,y);c.closePath();c.fill();
    return;
  }
  if(cut==='alpine'){
    c.moveTo(x-s*.72,y);c.lineTo(x-s*.4,y-s*.33);c.lineTo(x-s*.52,y-s*.33);
    c.lineTo(x-s*.22,y-s*.59);c.lineTo(x-s*.34,y-s*.59);c.lineTo(x,y-s);
    c.lineTo(x+s*.33,y-s*.59);c.lineTo(x+s*.21,y-s*.59);c.lineTo(x+s*.55,y-s*.33);
    c.lineTo(x+s*.40,y-s*.33);c.lineTo(x+s*.72,y);c.closePath();c.fill();
    return;
  }
  if(cut==='dune'){
    c.moveTo(x-s,y);c.quadraticCurveTo(x-s*.21,y-s*.83,x+s,y-s*.15);
    c.quadraticCurveTo(x+s*.04,y+s*.06,x-s,y);c.fill();
    return;
  }
  // Forest crowns / miniature fair-tent peaks read as a flat stitched silhouette.
  if(cut==='festival'){
    c.moveTo(x-s*.82,y);c.quadraticCurveTo(x-s*.9,y-s*.37,x-s*.61,y-s*.41);
    c.quadraticCurveTo(x-s*.34,y-s*.47,x,y-s);
    c.quadraticCurveTo(x+s*.34,y-s*.47,x+s*.61,y-s*.41);
    c.quadraticCurveTo(x+s*.9,y-s*.37,x+s*.82,y);c.closePath();c.fill();
    return;
  }
  c.moveTo(x-s,y);c.bezierCurveTo(x-s*1.15,y-s*.45,x-s*.53,y-s*.74,x-s*.24,y-s*.59);
  c.bezierCurveTo(x-s*.12,y-s*1.03,x+s*.5,y-s*.93,x+s*.59,y-s*.59);
  c.bezierCurveTo(x+s*.98,y-s*.70,x+s*1.12,y-s*.25,x+s,y);c.closePath();c.fill();
}

function paintStrip(c:CanvasRenderingContext2D, length:number, x:number,y:number,
  angle:number, side:number, colors:Swatch) {
  const [ground,fold,far,ornament,thread,cut]=colors;
  c.save();c.translate(x,y);c.rotate(angle);
  c.beginPath();c.rect(0,0,length,apron);c.clip();
  const shade=c.createLinearGradient(0,0,0,apron);
  shade.addColorStop(0,ground);shade.addColorStop(.38,fold);shade.addColorStop(1,far);
  c.fillStyle=shade;c.fillRect(0,0,length,apron);
  // Low contrast folds and seam. No gameplay-colored marker within the boundary.
  for(const [i,depth] of [54,79,155,248].entries()){
    c.strokeStyle=i===1?thread:ornament;
    c.globalAlpha=i===1?.39:i===0?.38:.14;
    c.lineWidth=i===1?6.5:i===0?14:5;
    c.setLineDash(i===1?[9,18]:[]);
    c.beginPath();c.moveTo(0,depth);c.lineTo(length,depth);c.stroke();
  }
  c.setLineDash([]);
  const count=Math.ceil(length/102);
  for(let layer=0;layer<2;layer++){
    c.globalAlpha=layer?.22:.29;
    c.fillStyle=layer?ornament:far;c.strokeStyle=layer?ornament:thread;c.lineWidth=7;
    for(let i=-1;i<=count;i++){
      const x=(i+layer*.65)*101+hash(i,side)*43;
      const size=29+hash(i,side+4)*(layer?26:53);
      const at=layer?573:385;
      mark(c,x,at+hash(i,side+8)*70,size,cut,i);
    }
  }
  // Fine warp picked out farther than the map rim, baked into the same texture.
  c.globalAlpha=.095;c.strokeStyle=thread;c.lineWidth=2.1;c.beginPath();
  for(let i=31;i<length;i+=19){c.moveTo(i,108);c.lineTo(i+14,apron);}
  c.stroke();c.restore();
}

// One 8-triangle ring geometry; there are no pixels or vertices above the
// playable plane. Add to terrain so its standard lifecycle handles removal.
export function createR14Backdrop(game: Game) {
  const colors=swatches[game.mapId];
  if(!colors || game.mapId==='bedroom') return undefined; // authored bedroom apron already fills this role
  const {w,h}=game.map, outW=w+2*apron,outH=h+2*apron;
  const art=document.createElement('canvas');
  const ratio=832/Math.max(outW,outH);
  art.width=Math.ceil(ratio*outW);art.height=Math.ceil(ratio*outH);
  const c=art.getContext('2d')!;
  c.scale(art.width/outW,art.height/outH);c.translate(apron,apron);
  c.fillStyle=colors[0];c.fillRect(-apron,-apron,outW,outH);
  paintStrip(c,outW,w+apron,0,Math.PI,0,colors);
  paintStrip(c,outW,-apron,h,0,1,colors);
  paintStrip(c,h,0,0,Math.PI*.5,2,colors);
  paintStrip(c,h,w,h,-Math.PI*.5,3,colors);
  const mill=game.mapId==='spool' && !game.training && w===2848;
  if(mill){
    c.save();
    millApronWaterPath(c,9); c.fillStyle='#5c705b';c.fill();
    millApronWaterPath(c,3); c.fillStyle='#a09471';c.fill();
    c.globalCompositeOperation='destination-out';millApronWaterPath(c);c.fill();
    c.restore();
  }
  const weave=game.mapId==='skerries' ? packEastWeave(art,game.map,apron) : undefined;
  const texture=new THREE.CanvasTexture(art);
  texture.colorSpace=THREE.SRGBColorSpace;
  const positions:number[]=[],uvs:number[]=[],indices:number[]=[];
  function quad(x0:number,z0:number,x1:number,z1:number){
    const i=positions.length/3;
    for(const [x,z] of [[x0,z0],[x0,z1],[x1,z0],[x1,z1]]){
      positions.push(x,-3.5,z);
      uvs.push((x+apron)/outW,1-(z+apron)/outH);
    }
    indices.push(i,i+1,i+2,i+2,i+1,i+3);
  }
  quad(-apron,-apron,w+apron,0);quad(-apron,h,w+apron,h+apron);
  quad(-apron,0,0,h);
  if(weave){
    for(let s=0;s<weave.slots;s++){
      const i=positions.length/3;
      for(const [j,k] of [[0,0],[0,1],[1,0],[1,1]]){
        positions.push(w+j*weave.band,-3.5*j,(s+k)*weave.unitHeight);
        uvs.push(...weave.uv(s,j,k));
      }
      indices.push(i,i+1,i+2,i+2,i+1,i+3);
    }
    quad(w+weave.band,0,w+apron,h);
  } else quad(w,0,w+apron,h);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map:texture,toneMapped:false,alphaTest:mill ? .42 : 0}));
  mesh.name='terrain-r14-fabric-backdrop';
  return mesh;
}
