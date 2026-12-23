/**
 * Duck Town / Button & Bell. The civic crest, lakeside inn and farmers'
 * market share one trim palette, not a single red warehouse roof.
 * Geometry is in building-local coordinates. Plans are made once, then use
 * the same instanced felt meshes (including the cutaway opacity) as the shell.
 */
import type { Floor, GameMap } from './map';

type Shape = 'plushBlock'|'plushPanel'|'plushRound'|'distantRound'|'distantBlock'|'drum'|'disc'|'squarePyramid'|'gable'|'horizontalDrum';
type Part = [Shape, number, number, number, number, number, number, string, number?, number?, number?];
type Stamp = (...args:Part)=>void;
const butter = '#ffefc2', ink = '#473039', honey = '#f7b859', leaf = '#49826a', jade = '#2c6467';
const rose = '#c94b51', navy = '#3d5873', pine = '#374f48', berry = '#a83a49';
const styles:Record<string,[string,string,string]> = {
 '湖畔小屋':['#27817d','#30706f','#dbaf68'], '船屋':['#426c8e','#345774','#f0bf76'],
 '农舍':['#cf7044','#bb583f','#deab65'], '红色谷仓':['#bb3f33','#a93635','#f5bb69'],
 '便利店':['#458573','#306b65','#ffca84'], '车站':['#387778','#345e64','#efb465'],
 '民居A':['#ce6245','#bc564a','#efb874'], '民居B':['#428a82','#367575','#e5af66'],
 '民居C':['#a44d60','#904553','#efb477'], '民居D':['#587e90','#496875','#eaba81'],
 '一号仓库':['#596e80','#476071','#daa85d'], '二号仓库':['#496c75','#425963','#d99846'],
 '工具棚':['#ae6146','#9a4c37','#e3a969'],
};
const plans = new WeakMap<Floor,Map<string,Part[]>>();
function replay(f:Floor, key:string, stamp:Stamp, make:(part:Stamp)=>void){
 let cache=plans.get(f);if(!cache)plans.set(f,cache=new Map());
 let parts=cache.get(key);
 if(!parts){const seq:Part[]=[];make((...row)=>seq.push(row));cache.set(key,parts=seq);parts=seq;}
 for(const row of parts)stamp(...row);
}
export function townRoofColour(f:Floor){
 const [roof,rib,ridge]=styles[f.name]??['#b93f36','#c94b40','#e88f66'];
 return {roof,rib,ridge};
}
function leaves(p:Stamp,x:number,y:number,z:number,mirror:number,scale=1){
 p('distantRound',x,y,z,14*scale,8*scale,10*scale,leaf,0,0,mirror*.45);
 p('distantRound',x+mirror*5*scale,y+1,z-3*scale,8*scale,6*scale,9*scale,'#91ac56',0,0,-mirror*.43);
}
function flowerbox(p:Stamp,x:number,y:number,z:number,wide:number,col:string){
 p('plushBlock',x,y,z,wide,8,10,'#a45c47');
 p('plushBlock',x,y,z+4,wide+3,3,12,'#efa468');
 for(let i=-1;i<=1;i++){
  const px=x+i*wide*.30;
  leaves(p,px,y,z+7,i||1,.93);
  p('distantRound',px-2,y+3,z+11+(i?0:2),7,7,7,i?butter:col);
  p('distantRound',px-2,y+5,z+13+(i?0:2),3.5,3,3.5,honey);
 }
}
function beak(p:Stamp,x:number,y:number,z:number,k:number){
 p('plushRound',x,y,z,31*k,29*k,19*k,'#ffc249');
 for(const side of [-1,1]){
  p('distantRound',x+side*6*k,y+8*k,z+3*k,3.3*k,4.1*k,3.4*k,ink);
  p('distantRound',x+side*9*k,y+8*k,z-1.5*k,5*k,3.8*k,2.6*k,'#f18c5c');
 }
 p('plushRound',x,y+10*k,z-2*k,12*k,6*k,9*k,'#dc6a36');
 p('distantRound',x-3*k,y,z+13*k,6*k,10*k,6*k,'#ffe274',0,0,.43);
}
function present(p:Stamp,x:number,y:number,z:number,k:number,c:string,ribbon:string){
 const b:Stamp=(s,u,v,t,w,h,d,tint,yaw=0,a=0,r=0)=>p(s,x+u*k,y+v*k,z+t*k,w*k,h*k,d*k,tint,yaw,a,r);
 b('plushBlock',0,0,15,48,30,42,c);
 b('plushBlock',0,0,30,52,9,46,c);
 b('plushBlock',0,0,17.5,9,36,47,ribbon);
 b('plushBlock',0,0,17.5,53,36,8,ribbon);
 for(const side of [-1,1]){
  b('plushRound',side*8,0,41,19,13,14,ribbon,0,0,side*.5);
  b('distantRound',side*9,5,42,9,6,6,c,0,0,side*.5);
 }
 b('plushRound',0,2,39,10,10,12,ribbon);
}
function wheat(p:Stamp,x:number,y:number,z:number,k:number){
 p('plushBlock',x,y,z,2.6*k,31*k,3*k,honey);
 for(let i=0;i<3;i++)for(const s of [-1,1]){
  p('distantRound',x+s*5*k,y,z+(i*7-5)*k,6*k,12*k,5*k,i%2?'#f9b64a':butter,0,0,-s*.77);
 }
 p('distantRound',x,y,z+15*k,6*k,12*k,6*k,honey);
}
function awning(p:Stamp,x:number,y:number,z:number,width:number,c:string){
 const count=7;
 for(let j=0;j<count;j++){
  const tint=j%2?butter:c,u=x+(j-3)*width/count;
  p('plushPanel',u,y,z,width/count+1,5,23,tint,0,.34);
  p('distantRound',u,y+10,z-5,width/count+1,11,6,tint);
 }
}
export function townRoof(f:Floor, width:number, depth:number, eaves:number, rise:number, stamp:Stamp){
 replay(f,'roof',stamp,p=>{
  const span=width/2, front=depth/2, ridge=eaves+rise, slope=Math.atan2(rise,span);
  const farm=f.name==='红色谷仓', store=f.name==='便利店', shed=f.name.includes('仓库');
  const palette=townRoofColour(f);
  // Double-rolled bias binding and just one line of heavy running stitches.
  for(const side of [-1,1]){
   const angle=-side*slope;
   p('plushBlock',side*span*.5,front+1,eaves+rise*.5+4,Math.hypot(span,rise)+4,6,8,palette.ridge,0,0,angle);
   const n=Math.max(3,Math.round(span/20));
   for(let j=0;j<n;j++){
    const t=(j+.5)/n;
    p('distantBlock',side*span*t,front+4,eaves+rise*(1-t)+6,10,2.6,3,butter,0,0,angle);
   }
  }
  if(farm){
   // Raised louvred lantern and the duck-shaped copper weather vane.
   const cy=-21;
   p('plushBlock',0,cy,ridge+9,56,41,52,'#ffe2a3');
   p('plushBlock',0,cy+27,ridge+14,37,24,3,pine);
   for(const z of [7,14,21])p('plushBlock',0,cy+29,ridge+z,38,3.5,5,'#cc8e59');
   p('plushBlock',0,cy,ridge+30,70,7,67,'#86453d');
   p('squarePyramid',0,cy,ridge+46,71,31,68,jade);
   p('drum',0,cy,ridge+70,4,24,4,honey);
   p('plushBlock',0,cy,ridge+74,46,3,4,honey);
   p('plushRound',-4,cy,ridge+84,23,13,10,honey);
   p('plushRound',4,cy,ridge+90,12,12,10,butter);
   p('plushRound',11,cy,ridge+89,8,4,6,'#e6923a');
   p('distantRound',5,cy+5,ridge+91,2.5,2.5,2.5,ink);
   p('distantRound',-14,cy,ridge+88,14,7,7,honey,0,0,-.53);
   // Structural banding reads as a barn at play distance rather than another red box.
   p('plushBlock',0,front+1,eaves+2,width-15,6,7,'#98513d');
   for(const side of [-1,1])p('plushBlock',side*52,front+1,eaves+18,60,5,6,'#a6694a',0,0,side*.48);
   p('disc',0,front+4,eaves+22,43,43,6,'#754d3d');
   p('disc',0,front+7,eaves+22,37,37,6,jade);
   wheat(p,0,front+10,eaves+21,.78);
  } else if(store){
   // The shop's hanging bread sign and candy-striped valance stay above its opening.
   p('plushBlock',0,front+3,ridge-24,73,22,7,'#28605e');
   p('plushRound',0,front+7,ridge-23,45,17,14,'#ed9f4a');
   for(const x of [-10,0,10])p('distantBlock',x,front+14,ridge-21,3,10,2,butter,0,0,-.5);
   const gate=f.doors?.find(d=>d.horizontal&&d.y>f.y+f.h-20);
   if(gate)awning(p,gate.x-f.x-f.w/2,front-3,47,100,rose);
  } else if(shed){
   p('plushBlock',0,front+1,eaves+18,53,32,5,navy);
   const count=f.name.startsWith('一')?1:2;
   for(let i=0;i<count;i++)p('plushBlock',(i-(count-1)*.5)*12,front+4,eaves+18,6,21,4,butter,0,0,-.16);
  } else if(f.name!=='车站'){
   const z=eaves+rise*.40;
   p('disc',0,front+2,z,26,26,6,'#99533e');
   p('disc',0,front+5,z,20,20,5,butter);
   p('disc',0,front+7,z,16,16,5,'#597f88');
   p('distantBlock',0,front+10,z,16,2,2,butter);
   p('distantBlock',0,front+10,z,2,16,2,butter);
   const bx=span*.46,by=-depth*.19,base=ridge-rise*.46;
   p('plushBlock',bx,by,base+17,26,52,25,'#985543');
   p('plushBlock',bx,by,base+38,33,8,31,'#ca8154');
   p('plushBlock',bx,by,base+43,21,3,19,'#593f3d');
   for(let j=0;j<2;j++)p('distantBlock',bx+(j?3:-5),by+12.5,base+18+9*j,13,4,2,'#e3946b');
  }
 });
}

/** Red-roof clocktower. Its solid is still the Town Hall underneath; every
 * visible layer is roof-local and follows the hall's existing cutaway fade. */
export function townClockTower(p:Stamp){
 const cy=-12, faceY=46, faceZ=201, pitch=Math.PI*.40;
 const tiltSin=Math.sin(pitch), tiltCos=Math.cos(pitch);
 const clay='#bb5647', shadowRed='#984739', scarlet='#c76751', linen='#fff0c7';
 p('plushBlock',0,cy,140,120,18,110,'#bb8f62');
 p('plushBlock',0,cy,169,105,57,96,'#eee0b9');
 p('plushBlock',0,cy,164,112,7,100,'#d0a26d');
 p('plushBlock',0,cy,202,100,76,93,clay);
 // Wide contrasting eave step seats the terracotta roof on the upper storey.
 p('plushBlock',0,cy,243,119,9,108,shadowRed);
 p('plushBlock',0,cy,246,114,5,105,'#e5b17d');
 p('squarePyramid',0,cy,270,111,49,101,scarlet);
  p('plushBlock',0,cy-50,208,25,32,5,'#b9855c');
 for(const side of [-1,1]){
  const x=side*42;
  p('plushBlock',x,35,198,7,64,7,'#e3ad79');
  // Dark sky-blue textile louvres on the two shoulders, facing side streets.
  p('plushBlock',side*49,cy-6,202,7,31,37,'#d6a676');
  p('plushBlock',side*53,cy-6,202,4,25,29,navy);
  for(const z of [196,203,210])p('distantBlock',side*55,cy-6,z,2.6,2.3,29,'#f6d6a5');
 }
 // Five widely spaced running stitches on the cream eave ribbon.
 for(const x of [-36,-18,0,18,36])p('distantBlock',x,cy+52.5,246,7,2.4,2.5,linen);
 p('drum',0,cy,304,3.2,30,3.2,'#906943');
 p('plushRound',0,cy,302,13,12,13,honey);
 p('plushPanel',13,cy,319,24,13,4,clay);
 p('distantBlock',14,cy+2.3,323,16,2.3,2,linen);
 p('plushRound',0,cy,327,6,6,6,honey);
 // Face is inclined slightly upwards so it stays legible in the playing
 // camera. Apply the same plane to its ticking, woollen hands and axle.
 const here=(u:number,v:number,n:number)=>[u,faceY-v*tiltCos+n*tiltSin,faceZ+v*tiltSin+n*tiltCos] as const;
 p('drum',...here(0,0,-2.0),86,7,86,'#844b42',0,pitch);
 p('drum',...here(0,0,.7),84,7,84,honey,0,pitch);
 p('drum',...here(0,0,3.3),74,4,74,navy,0,pitch);
 p('drum',...here(0,0,5.45),67,1.7,67,linen,0,pitch);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6, r=28.5;
  const main=i%3===0;
  p('distantBlock',...here(r*Math.cos(a),r*Math.sin(a),7),main?7.2:4.2,1.45,main?3.65:2.25,navy,-a,pitch);
 }
 // Ten past ten, shorter hour hand versus the long minute hand.
 const hand=(a:number,l:number,w:number)=>{
  const u=Math.cos(a)*l/2, v=Math.sin(a)*l/2;
  p('plushBlock',...here(u,v,8.1),l,2.6,w,navy,-a,pitch);
 };
 hand(Math.PI*5/6,17.2,4.8); hand(Math.PI/6,24.2,3.5);
 p('drum',...here(0,0,9.55),7,2.1,7,honey,0,pitch);
}

export function townCivic(f:Floor,stamp:Stamp){
 replay(f,'street',stamp,p=>{
  const s=f.h/2;
  if(f.name==='市政厅'){
   // Ribbon-trimmed portico and window boxes beneath the roof tower.
   p('plushBlock',0,s+20,67,137,8,4,navy);
   p('plushBlock',0,s+13,6.5,58,1.4,26,rose);
   for(const side of [-1,1]){
    p('plushBlock',side*26,s+13,7,2,1.5,26,butter);
    p('plushBlock',side*96,s+7,46,92,4,10,'#e0be84');
    p('plushBlock',side*124,s-4,108,19,30,4,navy);
    p('distantBlock',side*124,s-1,108,9,9,3,honey,0,0,.78);
    flowerbox(p,side*110,s+9,51,52,rose);
    // Paired office skylights on the roof, framed with stitched twill.
    const xx=side*98;
    p('plushBlock',xx,-15,139,53,7,93,'#90473e');
    p('plushBlock',xx,-15,142,45,6,85,'#e8d2a3');
    p('plushPanel',xx,-15,146,40,4,80,'#649699');
    p('distantBlock',xx,-15,148,3,3,81,butter);
    for (const u of [-19,0,19])p('distantBlock',xx,-15+u,148,41,3,3,butter);
   }
   p('disc',0,s+24,72,37,37,6,'#eeb05d');
   p('disc',0,s+27,72,30,30,5,navy);
   beak(p,0,s+31,72,.68);
  } else {
   // Festive rooftop window display. Two existing roof boxes are reused as
   // stepped plinths, with the larger package centred on the old sign fascia.
   p('plushBlock',0,-5,99,f.w-20,6,f.h-26,'#4c8b89');
   for(const side of [-1,1]){
    p('plushBlock',side*(f.w*.5-16),-4,105,7,10,f.h-27,'#ffd388');
    p('plushBlock',0,side*(f.h*.5-14)-4,105,f.w-25,10,7,'#ffd388');
   }
   p('plushBlock',0,-7,106,22,8,f.h-31,'#f9d595');
   p('plushBlock',0,-7,106,f.w-38,8,25,'#f9d595');
   // The eaves and presents are above terrain shadows; tuck darker felt
   // under the packages so that the separate parcels don't seem to hover.
   for (const [x,y,w,d] of [[0,-16,112,100],[-78,-42,68,58],[72,34,69,58]]) {
    p('distantRound',x+8,y-5,102,w*1.22,2.8,d*1.16,'#3f7778');
    p('distantRound',x+3,y-2,103,w*1.08,2.8,d,'#326569');
   }
   for(const side of [-1,1]){
    for(let j=0;j<9;j++)p('distantBlock',(j-4)*32,side*(f.h*.5-14)-4,110,16,2.4,2.8,butter);
    for(let j=0;j<6;j++)p('distantBlock',side*(f.w*.5-16),j*32-83,110,2.8,2.4,16,butter);
   }
   present(p,0,-16,105,2.07,'#d14d54','#ffca6d');
   present(p,-78,-42,110,1.13,'#704e79','#ffd5a0');
   present(p,72,34,108,1.17,'#f0aa51','#aa3e53');
   // Scalloped valance, a clear central entrance, and displays behind glass.
   for(let i=-4;i<=4;i++)p('plushRound',i*21,s+24,47,22,12,8,i%2?rose:butter);
   p('plushBlock',0,s+6,21,66,43,4,'#3a5a5e');
   for(const side of [-1,1]){
    p('plushBlock',side*33,s+10,22,4,45,5,honey);
    p('plushBlock',side*83,s+6,6,90,10,10,'#eb9361');
    for(let j=0;j<3;j++){
     const u=side*(56+j*25);
     const tint=[rose,'#f7b34b','#3f8e86'][side>0?j:2-j];
     p('plushBlock',u,s+7,16,19,13+(j%2)*6,8,tint);
     p('distantBlock',u,s+12,17,3,15+(j%2)*6,2,butter);
    }
   }
  }
  // Round flower tubs at the four civic lampposts, inside their existing
  // footprint. The foliage is below player knee level and off the door paths.
  const hall=f.name==='市政厅';
  for(const side of [-1,1]){
   const u=hall?(side===1?141:-145):side*130;
   const y=s+25;
   p('drum',u,y,4,24,8,24,'#975b47');
   p('drum',u,y,8,26,4,26,'#e5ab6f');
   for(let j=0;j<4;j++){
    const a=j*Math.PI/2+.61, dx=8*Math.cos(a),dy=8*Math.sin(a);
    p('distantRound',u+dx,y+dy,11,13,9,13,j%2?leaf:'#6f9147');
    p('distantRound',u+dx,y+dy,15,6,6,6,j%2?butter:'#f26c55');
   }
  }
 });
}

export function townFacade(f:Floor,stamp:Stamp){
 replay(f,'porch',stamp,p=>{
  const s=f.h/2;
  const door=f.doors?.find(d=>d.horizontal&&d.y>f.y+f.h-20);
  if(!door||f.name==='车站')return;
  const doorX=door.x-f.x-f.w/2;
  const farm=f.name==='红色谷仓', store=f.name==='便利店';
  const col=townRoofColour(f).rib;
  for(const sign of [-1,1]){
   const edge=doorX+sign*(door.width/2+3);
   p('plushBlock',edge,s+2,20,6,40,6,col);
   p('plushBlock',edge,s+3,6,7,12,7,'#7e5c46');
   if(f.name.includes('仓库')||Math.abs(edge)>f.w/2-65)continue;
   const start=sign<0?-f.w/2:doorX+door.width/2;
   const end=sign<0?doorX-door.width/2:f.w/2;
   const n=end-start>=250?2:1;
   for(let i=0;i<n;i++){
    const wx=start+10+(end-start-20)*(i+.5)/n;
    if(farm){
     for(const side of [-1,1]){
      const u=wx+side*26;
      p('plushBlock',u,s+2,23,10,29,5,col);
      p('distantBlock',u,s+4,21,2.5,24,3,'#f8cb8b',0,0,-.30);
     }
    }
    if(!farm||i===1)flowerbox(p,wx,s+6,5,store?50:38,rose);
   }
  }
 });
}

/** Original wall-mounted items stay in their slots. Tops and wall panels
 * replace dead blank surfaces; the floor, entrances and searchable objects
 * remain free. These assets are emitted only after a roof is lifted. */
export function townRoom(f:Floor,stamp:Stamp){
 replay(f,'inside',stamp,p=>{
  const w=f.w, h=f.h, back=-h/2+17;
  if(f.name==='红色谷仓'){
   // Framing over the ends of load-bearing walls and two work stations.
   for(const x of [-w/2+11,w/2-11,Math.round(w*.18)]) {
    p('plushBlock',x,back,23,12,46,10,'#955536');
    p('plushBlock',x,back+1,42,20,7,12,'#efb369');
    p('distantBlock',x,back+6,22,3,33,2,'#c7864e');
   }
   const x=8;
   p('plushBlock',x,back+6,18,58,9,12,'#8d5939');
   p('plushBlock',x,back+6,23,61,4,15,'#dda962');
   for(let i=0;i<3;i++){
    const px=x-18+18*i, z=i===1?34:32;
    p('plushRound',px,back+5,z,18,18+(i%2)*4,14,i===1?'#dda85a':'#f6d38a');
    p('distantRound',px,back+5,z+8,10,7,9,'#f2c788');
    p('distantBlock',px,back+12,z,9,6,2,jade);
   }
   const right=w*.33;
   p('plushBlock',right,back,26,45,37,5,'#86593b');
   p('plushBlock',right,back+3,26,39,31,3,'#b77949');
   for(const side of [-1,1])p('distantBlock',right,back+6,26,44,4,2,butter,0,0,side*.57);
   p('plushBlock',right,back+6,45,52,5,9,'#eda658');
  }else if(f.name==='市政厅'||f.name==='购物中心'){
   const shop=f.name==='购物中心';
   for(const side of [-1,1]){
    const x=side*77, y=-87;
    if(shop){
     for (let i=-1;i<=1;i++) {
      p('plushBlock',x+i*18,y,30,4,15,16,butter);
      p('plushBlock',x+i*18,y,30,17,15,4,butter);
      p('distantRound',x+i*18,y,38,9,6,6,rose);
     }
     p('plushBlock',x,y+13,12,55,6,4,'#498b89');
    } else {
     p('plushBlock',x,y+12,12,56,12,4,'#2a535f');
     for (const sign of [-1,1])p('distantBlock',x+sign*21,y+15,12,2,9,3,honey);
     p('disc',x,y+14,12,10,10,3,honey);
     for(let j=0;j<3;j++)p('plushBlock',x-16,y+2,24+2.4*j,17,2,13,j===1?berry:butter,j*.1);
     p('drum',x+15,y+1,27,8,10,8,honey);
     for(const i of [-1,1])p('distantBlock',x+15+i*1.8,y+1,36,2,12,2,ink,0,0,i*-.22);
    }
   }
  }else if (f.name==='湖畔小屋') {
   // Printed lakeside panel on the portion of rear wall opposite the window.
   const u=-39;
   p('plushBlock',u,back+1,28,31,25,3,'#945a3b');
   p('plushBlock',u,back+3,28,25,20,2,'#8bc7c5');
   p('plushBlock',u,back+4,22,24,7,2,'#487580');
   p('disc',u+5,back+5,32,7,7,1,honey);
   p('plushRound',u-3,back+5,24,13,4,2,berry);
   p('distantBlock',u-1,back+5,28,2,10,2,butter);
  }
 });
}

type Paint=CanvasRenderingContext2D;
const tau=Math.PI*2;
function rect(c:Paint,x:number,y:number,w:number,h:number,r:number,col:string){
 c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=col;c.fill();
}
function oval(c:Paint,x:number,y:number,rx:number,ry:number,col:string,a=0){
 c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fillStyle=col;c.fill();
}
function thread(c:Paint,col:string,dash:number[]=[],size=1.6){
 c.strokeStyle=col;c.lineWidth=size;c.setLineDash(dash);c.stroke();c.setLineDash([]);
}
function leafStar(c:Paint,x:number,y:number,r:number,base:string,stitch:string){
 c.save();c.translate(x,y);
 for(let i=0;i<8;i++){
  c.rotate(Math.PI/4);oval(c,0,-r*.65,r*.144,r*.28,i%2===0?stitch:base);
 }
 oval(c,0,0,r*.31,r*.31,base);oval(c,0,0,r*.18,r*.18,stitch);c.restore();
}
function rug(c:Paint,x:number,y:number,w:number,h:number,base:string,trim:string){
 c.save(); c.translate(x,y);c.lineCap='round';
 const x0=-w/2,y0=-h/2;
 rect(c,x0+3,y0+4,w,h,8,'#6b412d63');
 for(const s of [-1,1])for(let j=7;j<w-5;j+=6){
  c.beginPath();c.moveTo(x0+j,s*(h/2-3));c.lineTo(x0+j+1,s*(h/2+4));thread(c,trim,[],2.5);
 }
 rect(c,x0,y0,w,h,7,base);thread(c,'#603d2b77',[],2);
 rect(c,x0+4,y0+4,w-8,h-8,5,base);thread(c,trim,[5,5],2);
 rect(c,x0+10,y0+10,w-20,h-20,5,'#ffe8c513');thread(c,trim,[],1.1);
 leafStar(c,0,0,Math.min(w,h)*.34,honey,trim);
 c.restore();
}
function parquet(c:Paint,w:number,h:number){
 c.fillStyle='#ab7951';c.fillRect(0,0,w,h);
 for(let i=0;i<h/21;i++)for(let j=-1;j<w/76;j++){
  const x=j*76+(i%2)*38,y=i*21;
  rect(c,x+1,y+1,74,19,2,['#cb9563','#d19a69','#dba574','#c78c5c'][(i*3+j+5)%4]);
  c.fillStyle='#ffedbd44';c.fillRect(x+5,y+2,66,1.1);
  c.fillStyle='#9050324d';c.fillRect(x+8+i%6,y+13,37+j*2,1.4);
  oval(c,x+6,y+10,1.2,1.2,'#824a39aa');
 }
}
export function paintTownRoom(c:Paint,f:Floor){
 const {x,y,w,h,name}=f, cx=w/2,cy=h/2;
 c.save();c.translate(x,y); c.beginPath();c.rect(12,12,w-24,h-24);c.clip();
 if (name==='红色谷仓'){
  parquet(c,w,h);
  rug(c,w*.345,cy,134,106,jade,butter);rug(c,w*.835,cy,72,92,'#a6553e','#f6d599');
  // Empty soft straw around the room edges. No fake item or collision volume.
  for(const [u,v] of [[56,65],[186,45],[127,211],[338,175],[340,65]]) {
   oval(c,u,v,21,11,'#b67c3880');
   for(let i=0;i<24;i++)oval(c,u+Math.cos(i*2)*i*.87,v+Math.sin(i*3.4)*i*.55,5.5,1.1,i%2?'#ffdb7d':'#e7b35d',i*.62);
  }
 }else if(name==='市政厅'){
  c.fillStyle='#d8c3a0';c.fillRect(0,0,w,h);
  for(let i=0;i<h/30;i++)for(let j=0;j<w/30;j++)rect(c,j*30+1,i*30+1,28,28,2,(i+j)%2?'#e9d5b9':'#f5e5c6');
  rug(c,cx,cy+9,117,h-51,'#984753',butter);
  oval(c,cx,cy-3,49,49,'#31546b');thread(c,honey,[],4);
  oval(c,cx,cy-3,42,42,'#31546b');thread(c,butter,[3,4],1.8);
  c.beginPath();for(const [dx,dy] of [[-27,-15],[-11,-4],[0,-23],[11,-4],[27,-15],[20,12],[-20,12]])c.lineTo(cx+dx,cy+dy);
  c.closePath();c.fillStyle=honey;c.fill();thread(c,butter,[],2);
  rect(c,cx-21,cy+16,42,5,2,honey);
 }else if(name==='购物中心'){
  for(const side of [-1,1])rug(c,cx+side*87,cy+10,94,84,side<0?'#bc625b':'#397e79',butter);
  rug(c,cx,h-48,78,61,'#3e7176',butter);
 }else if(f.type==='wood'||name.startsWith('民居')){
  parquet(c,w,h);
  rug(c,cx,cy+2,w*.5,h*.48,townRoofColour(f).rib,butter);
 }else if(name==='便利店'){
  rug(c,cx+44,cy+7,99,75,'#437d76',butter);
 }
 c.restore();
}
/** Stitched appliqués on the existing terrain texture. No separate overlays,
 * no random-number consumption, no additional obstacles or frame uploads. */
export function paintTownSquare(c:Paint,map:GameMap){
 c.save();c.lineCap='round';
 for(const pad of map.pads){
  if(pad.type!=='plaza')continue;
  const {x,y,w,h}=pad, cx=x+w/2,cy=y+h/2;
  rect(c,x+5,y+5,w-10,h-10,12,'#edc09245');thread(c,jade,[],5);
  rect(c,x+12,y+12,w-24,h-24,9,'#f5e4bd35');thread(c,butter,[8,7],2.6);
  for(const side of [-1,1]){
   for(const v of [-1,1])leafStar(c,cx+side*(w*.5-40),cy+v*(h*.5-35),17,'#527d74',butter);
  }
  oval(c,cx,cy,76,76,'#447e7b');thread(c,butter,[],4);
  oval(c,cx,cy,69,69,'#43716e');thread(c,'#fce4a8',[4,6],2);
  for(let j=0;j<24;j++){
   const a=j*tau/24;
   oval(c,cx+57*Math.cos(a),cy+57*Math.sin(a),8,4,j%2?butter:honey,a+.39);
  }
 }
 postTrail(c);
 for(const p of map.props){
  if(p.kind!=='street_lamp')continue;
  oval(c,p.x,p.y,14,14,'#65574266');
  oval(c,p.x,p.y,10,10,'#86755a');thread(c,'#f1c37c',[],2.5);
 }
 for(const f of map.floors){
  if(!f.roofed||f.name==='车站')continue;
  const d=f.doors?.find(d=>d.horizontal&&d.y>f.y+f.h-20);
  if(!d)continue;
  const {x,width}=d,y=f.y+f.h, col=f.name==='市政厅'?berry:f.name==='购物中心'?jade:townRoofColour(f).rib;
  const depth=f.name==='市政厅'?44:29;
  rect(c,x-width*.43+2,y+3,width*.86,depth,5,'#5c392e55');
  rect(c,x-width*.43,y,width*.86,depth,5,col);
  rect(c,x-width*.43+3,y+3,width*.86-6,depth-6,4,col);thread(c,butter,[4,4],1.4);
  for(const j of [-1,0,1])oval(c,x+j*10,y+depth-13,3,4.5,j===0?honey:butter,j*.49);
 }
 c.restore();
}


// The Thread Post uses the north-west seat's footprint. No new scenery or
// collision data: the same route to the fountain stays clear on old saves.
const postX = 1790, postY = 1340;
function postEnvelope(p:Stamp,x:number,y:number,z:number,k:number) {
 // A three-dimensional folded flap with one red wax button. Tilt it back a
 // little for the high gameplay camera so the letter is readable at 1x.
 const tilt = -.43;
 const add=(s:Shape,u:number,v:number,t:number,w:number,h:number,d:number,c:string,roll=0)=>
  p(s,x+u*k,y+(v*Math.cos(tilt)+t*Math.sin(tilt))*k,z+(t*Math.cos(tilt)-v*Math.sin(tilt))*k,
    w*k,h*k,d*k,c,0,tilt,roll);
 add('plushBlock',0,0,0,36,23,6,'#832e41');
 add('plushBlock',0,2,0,34,21,5,'#ffebba');
 for(const side of [-1,1]){
  add('distantBlock',side*7.6,4.7,3.4,18,1.8,1.6,'#b26337',side*.52);
  add('distantBlock',side*10,4.6,-5.1,11,1.5,1.2,'#d39c60',-side*.5);
 }
 add('disc',0,5.2,-1,8,8,2.2,berry);
 add('disc',0,6.2,-1,5.5,5.5,1.6,'#f76652');
}
function spool(p:Stamp,x:number,y:number,z:number,c:string) {
 for(const t of [1.3,13.7])p('drum',x,y,z+t,14,2.6,14,'#f4ab5c');
 p('drum',x,y,z+7.5,11.8,11,11.8,c);
 p('drum',x,y,z+15,4.5,.8,4.5,ink);
 for(const t of [5,8,11])p('drum',x,y,z+t,12.4,1.1,12.4,c===rose?'#ef7760':'#ffee9c');
}
function makeThreadPost(p:Stamp){
 const turquoise='#288884',pineInk='#224b52',cream='#ffdfa1';
 // Post counter and an open window. The scalloped canopy overhangs the feet.
 p('plushBlock',0,0,3,56,6,30,pineInk);
 p('plushBlock',0,0,13,51,17,27,turquoise);
 p('plushBlock',0,-11,32,50,38,6,pineInk);
 p('plushBlock',0,1,21,57,3,31,'#c57c45');
 p('plushBlock',0,1,23,57,3,31,cream);
 for(const side of [-1,1]){
  p('plushBlock',side*23,3,36,5,31,18,jade);
  p('plushBlock',side*23,11,35,4,30,4,cream);
  p('drum',side*23,11,26,5.8,4,6,honey);
  p('drum',side*23,11,46,5.8,4,6,honey);
 }
 p('plushBlock',0,13.8,13,26,7.5,3,honey);
 p('plushBlock',0,15.2,13,22,3.8,2,ink);
 // A tiny clerk peers over the counter, flanked by two bobbins.
 beak(p,0,13,32,.57);
 p('plushRound',0,10,40,17,6,13,navy);
 p('plushBlock',0,16,39,14,2,4,pineInk);
 p('disc',0,16,41,4.2,4.2,1.5,honey);
 spool(p,-15.5,9,24,rose);
 spool(p,15.5,9,24,honey);
 // Soft red postman's cap silhouette. Running stitches double as the trail
 // in the ground cloth, and the large sealed letter reads even without text.
 p('plushBlock',0,0,50,62,6,37,berry);
 p('plushBlock',0,-1,54,62,7,36,rose);
 p('plushBlock',0,-2,57,53,5,31,'#ed6758');
 for(let i=-3;i<=3;i++){
  p('plushRound',i*8.5,17,49,10,8,6,i%2===0?rose:butter);
  p('distantBlock',i*8.4,17.8,54,4.2,1.8,2.3,cream);
 }
 postEnvelope(p,0,1,65,1);
 // A bell on an outboard brass arm. Its silhouette sits clear of the window.
 p('plushBlock',-31,1,50,18,3,4,cream);
 p('drum',-37,1,46,3,8,3,ink);
 p('plushRound',-37,1,40,12,14,12,honey);
 p('drum',-37,1,36,15,3,15,'#ffd568');
 p('plushRound',-37,1,33,5,5,5,'#ae4a2e');
}
function makePostBench(p:Stamp,base:string){
 // Round padded seats in the same livery as the kiosk; keep open sight
 // lines across the lawn and don't imply an extra interactable chest.
 for(const side of [-1,1]){
  p('plushBlock',side*21,0,8,6,16,17,ink);
  p('plushBlock',side*21,-7,22,5,21,6,ink);
  p('plushBlock',side*25,0,20,5,8,22,'#dea564');
 }
 p('plushBlock',0,1,15,55,4,21,'#e0a66a');
 p('plushBlock',0,2,19,48,6,18,base);
 p('plushBlock',0,-8,28,55,14,7,base);
 p('plushBlock',0,-8,35,56,3.5,7,'#ffdc97');
 for(const dx of [-15,0,15])p('disc',dx,-4,28,3.5,3.5,2,honey);
}
function planOf(draw:(p:Stamp)=>void){
 const parts:Part[]=[];
 draw((...a)=>parts.push(a));
 return parts;
}
const postKiosk = planOf(makeThreadPost);
const postSeats = [planOf(p=>makePostBench(p,jade)),planOf(p=>makePostBench(p,berry))];
export function townPostProp(prop:{kind:string,x:number,y:number},stamp:Stamp){
 if(prop.kind!=='bench_park'||(prop.x!==postX&&prop.x!==1960)||(prop.y!==postY&&prop.y!==1490))return false;
 const seq=prop.x===postX&&prop.y===postY?postKiosk:postSeats[prop.x===postX?1:0];
 for(const row of seq)stamp(...row);
 return true;
}
function postTrail(c:Paint){
 c.save();
 c.translate(postX,postY);
 // From the west lip of the fountain's round mat to the post. Nothing
 // projects into the route: all thread and shadow sit in the baked atlas.
 rect(c,-31,-12,62,49,9,'#8b472c5a');
 rect(c,-30,-13,60,48,9,'#9b3644');thread(c,'#702f36',[],2);
 rect(c,-26,-6,52,37,6,'#b33e46');thread(c,butter,[4,4],1.9);
 c.beginPath();
 c.moveTo(16,83);
 c.bezierCurveTo(-2,86,-38,75,-23,67);
 c.bezierCurveTo(-12,61,-8,80,-19,79);
 c.quadraticCurveTo(-14,55,0,32);
 thread(c,'#80412a',[8,7],5.2);
 thread(c,'#ffd46b',[8,7],3.3);
 for(const side of [-1,1]){
  c.beginPath();c.moveTo(-3,37);c.lineTo(-4+side*8,48+side*3);
  thread(c,'#80412a',[],6);thread(c,'#ffda70',[],3.5);
 }
 c.restore();
}

