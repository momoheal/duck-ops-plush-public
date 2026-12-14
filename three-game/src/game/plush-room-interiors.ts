import { villageRoom } from './plush-room-village';
import { royalRoom } from './plush-room-royal';
import type { Floor } from './map';
import type { PlushRoomFixture, PlushRoomStyle, PlushRoomWall } from './plush-room-types';
import { industrialRoom } from './plush-room-industrial';

const special=new Set(['缝影鬼屋','空邮机库','鸭后别墅']);
const defaultAssets: readonly PlushRoomFixture[]=[
 {kind:'window',wall:'n',at:.28},{kind:'banner',wall:'n',at:.69},
 {kind:'shelf',wall:'e',at:.3},{kind:'plant',wall:'w',at:.72},
];
const cargoAssets: readonly PlushRoomFixture[]=[
 {kind:'locker',wall:'n',at:.3},{kind:'crate',wall:'n',at:.7},{kind:'shelf',wall:'e',at:.55},
];
const coastAssets: readonly PlushRoomFixture[]=[
 {kind:'window',wall:'n',at:.34},{kind:'shelf',wall:'w',at:.48},
 {kind:'plant',wall:'e',at:.38},{kind:'cabinet',wall:'n',at:.72},
];
const showAssets: readonly PlushRoomFixture[]=[
 {kind:'banner',wall:'n',at:.28},{kind:'banquet',wall:'n',at:.7},{kind:'window',wall:'w',at:.47},{kind:'cabinet',wall:'e',at:.53},
];
const fallback=(map:string,f:Floor):PlushRoomStyle=>{
 const store=/仓|库|柜|补给|燃料/.test(f.name);
 const shop=/售|铺|店|馆|办公室|接待|管理/.test(f.name);
 if(map==='harbor') return {base:shop?'#a08169':'#798682',accent:shop?'#ca8464':'#dbb173',light:'#f5e4b8',dark:'#345657',pattern:store?'bands':'runner',motif:'crate',fixtures:store?cargoAssets:coastAssets};
 if(map==='playland') return {base:store?'#996d7f':'#ddab99',accent:store?'#e1a168':'#9c62a1',light:'#ffe8bb',dark:'#684960',pattern:store?'grid':'tiles',motif:store?'crate':'moon',fixtures:store?cargoAssets:showAssets};
 if(map==='hatchery') return {base:shop?'#bb8d77':'#9c9872',accent:shop?'#93a67c':'#c98572',light:'#ffe3a6',dark:'#526556',pattern:shop?'tiles':'runner',motif:'egg',fixtures:shop?coastAssets:defaultAssets};
 return {base:store?'#9b8877':'#ab8b6d',accent:store?'#cc996a':'#6d997a',light:'#f4dfad',dark:'#4c645d',pattern:store?'bands':'runner',motif:store?'crate':'leaf',fixtures:store?cargoAssets:defaultAssets};
};

type Anchor={x:number;y:number;yaw:number;kind:PlushRoomFixture['kind'];tint?:string;scale:number};
type RoomPlan={style:PlushRoomStyle; anchors:Anchor[];variant:number};
const plans=new WeakMap<Floor,RoomPlan|null>();
const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x));
const cross=(wall:PlushRoomWall)=>wall==='e'||wall==='w';
const anchored=(f:Floor,style:PlushRoomStyle,map:string)=>{
 const anchors:Anchor[]=[];
 const occupied:Record<PlushRoomWall,number[]>={n:[],s:[],e:[],w:[]};
 const wallDepth=map==='island'&&f.wallInset===undefined?22:Math.min(9,(f.wallInset??12)*.55);
 for(const [i,part] of style.fixtures.entries()){
  const wall=part.wall??(['n','w','e','s'] as const)[i%4];
  const axis=cross(wall), length=axis?f.h:f.w;
  const scale=clamp(length/130,.57,1);
  const mid=clamp(part.at??.5,.13,.87);
  const nearDoor=(t:number)=>f.doors?.some(d=>{
   const side=axis?(d.x<f.x+f.w*.5?'w':'e'):(d.y<f.y+f.h*.5?'n':'s');
   if(d.horizontal===axis || wall!==side)return false;
   const u=(axis?d.y-f.y:d.x-f.x);
   return Math.abs(t-u)<=d.width*.53+26*scale;
  })??false;
  const offsets=[0,.14,-.14,.26,-.26,.39,-.39];
  for(const delta of offsets){
   const t=length*(mid+delta);
   if(t<19*scale||t>length-19*scale||nearDoor(t)||occupied[wall].some(v=>Math.abs(v-t)<36*scale))continue;
   occupied[wall].push(t);
   anchors.push({x:axis?(wall==='w'?f.x+wallDepth:f.x+f.w-wallDepth):f.x+t,
    y:axis?f.y+t:(wall==='n'?f.y+wallDepth:f.y+f.h-wallDepth),
    yaw:wall==='n'?0:wall==='e'?Math.PI*.5:wall==='s'?Math.PI:Math.PI*1.5,
    kind:part.kind,tint:part.tint,scale});
   break;
  }
 }
 return anchors;
};

export function getPlushRoomPlan(f:Floor,map:string):RoomPlan|undefined {
 if(plans.has(f))return plans.get(f)??undefined;
 if(!f.roofed||!f.doors?.length||special.has(f.name)||/鸭后.*别墅/.test(f.name)){
  plans.set(f,null);return undefined;
 }
 const style=industrialRoom(map,f.name,f.type)??royalRoom(map,f.name,f.type)??villageRoom(map,f.name,f.type)??fallback(map,f);
 const variant=Array.from(f.name).reduce((n,c)=>((n*31)^c.charCodeAt(0))>>>0,5)%5;
 const plan={style,variant,anchors:anchored(f,style,map)};
 plans.set(f,plan);
 return plan;
}

function sew(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number) {
 const q=Math.max(0,Math.min(r,w*.5,h*.5));
 c.beginPath();c.moveTo(x+q,y);c.lineTo(x+w-q,y);c.quadraticCurveTo(x+w,y,x+w,y+q);c.lineTo(x+w,y+h-q);c.quadraticCurveTo(x+w,y+h,x+w-q,y+h);c.lineTo(x+q,y+h);c.quadraticCurveTo(x,y+h,x,y+h-q);c.lineTo(x,y+q);c.quadraticCurveTo(x,y,x+q,y);c.closePath();
}
function badge(c:CanvasRenderingContext2D,k:PlushRoomStyle['motif'],x:number,y:number,r:number) {
 c.save();c.translate(x,y);c.scale(r,r);c.lineWidth=.07;c.beginPath();
 if(k==='leaf'){c.moveTo(-.62,.5);c.quadraticCurveTo(-.89,-.46,.67,-.58);c.quadraticCurveTo(.64,.73,-.62,.5);c.moveTo(-.65,.53);c.lineTo(.48,-.37);}
 else if(k==='gear'){for(let i=0;i<16;i++){const a=i*Math.PI/8,rr=i%2?.64:.86;const px=Math.cos(a)*rr,py=Math.sin(a)*rr;if(i)c.lineTo(px,py);else c.moveTo(px,py);}c.closePath();c.moveTo(.27,0);c.arc(0,0,.27,0,Math.PI*2);}
 else if(k==='wing'){c.moveTo(-.78,.24);c.quadraticCurveTo(.04,-.66,.76,-.37);c.quadraticCurveTo(.53,.24,-.23,.54);c.quadraticCurveTo(-.32,.24,-.78,.24);c.moveTo(-.4,.19);c.lineTo(.43,-.29);}
 else if(k==='crown'){c.moveTo(-.72,.5);c.lineTo(-.86,-.46);c.lineTo(-.36,-.1);c.lineTo(0,-.65);c.lineTo(.36,-.1);c.lineTo(.86,-.46);c.lineTo(.72,.5);c.closePath();}
 else if(k==='moon'){c.moveTo(.27,-.72);c.quadraticCurveTo(-.85,-.94,-.77,.17);c.quadraticCurveTo(-.57,.96,.55,.72);c.quadraticCurveTo(-.35,.1,.27,-.72);}
 else if(k==='gem'){c.moveTo(0,-.85);c.lineTo(.68,-.2);c.lineTo(.46,.53);c.lineTo(0,.83);c.lineTo(-.46,.53);c.lineTo(-.68,-.2);c.closePath();c.moveTo(-.68,-.2);c.lineTo(.68,-.2);}
 else if(k==='egg'){c.ellipse(0,.04,.54,.76,0,0,Math.PI*2);c.moveTo(-.52,.13);c.lineTo(-.19,-.07);c.lineTo(.02,.17);c.lineTo(.24,-.12);c.lineTo(.48,.04);}
 else{c.rect(-.61,-.61,1.22,1.22);c.moveTo(-.61,-.17);c.lineTo(.61,-.17);c.moveTo(-.18,-.61);c.lineTo(-.18,.61);}
 c.stroke();c.restore();
}

export function paintPlushRoomFloor(c:CanvasRenderingContext2D,f:Floor,map:string) {
 const p=getPlushRoomPlan(f,map);if(!p)return;
 const {style:s,variant}=p;
 const {x,y,w,h}=f, pad=clamp(Math.min(w,h)*.08,5,18);
 const rx=x+pad,ry=y+pad,rw=w-2*pad,rh=h-2*pad;
 if(rw<24||rh<24)return;
 c.save();
 sew(c,rx,ry,rw,rh,Math.min(12,pad));c.clip();
 const base=c.createLinearGradient(rx,ry,rx+rw,ry+rh);
 base.addColorStop(0,s.base);base.addColorStop(1,s.dark);
 const alpha=c.globalAlpha; c.globalAlpha=alpha*.52;c.fillStyle=base;c.fillRect(rx,ry,rw,rh);
 c.globalAlpha=alpha;
 const centerX=x+w*.5,centerY=y+h*.5;
 const radius=clamp(Math.min(w,h)*.19,12,52);
 c.lineWidth=1;c.strokeStyle=s.light+'72';c.setLineDash([3,5]);
 if(s.pattern==='grid'||s.pattern==='tiles'){
  const step=19+variant*4;const tile=s.pattern==='tiles';
  for(let row=0;row<Math.ceil(rh/step);row++)for(let col=0;col<Math.ceil(rw/step);col++){
   if(tile&&(row+col)%2===0){c.fillStyle=s.accent+'36';c.fillRect(rx+col*step,ry+row*step,step,step);}
  }
  for(let a=step;a<rw;a+=step){c.beginPath();c.moveTo(rx+a,ry);c.lineTo(rx+a,ry+rh);c.stroke();}
  for(let a=step;a<rh;a+=step){c.beginPath();c.moveTo(rx,ry+a);c.lineTo(rx+rw,ry+a);c.stroke();}
 }else if(s.pattern==='bands'){
  c.fillStyle=s.accent+'5c';
  for(let i=1;i<4;i++)c.fillRect(rx,ry+rh*i/4-1.4,rw,2.8);
 }else if(s.pattern==='runner'){
  const bigger=rw>=rh;
  const bw=bigger?rw*.84:rw*.55,bh=bigger?rh*.55:rh*.84;
  const sx=centerX-bw*.5,sy=centerY-bh*.5;
  c.fillStyle=s.accent+'8c';sew(c,sx,sy,bw,bh,Math.min(12,bw*.11,bh*.1));c.fill();
  c.strokeStyle=s.light+'b0';sew(c,sx+3,sy+3,bw-6,bh-6,Math.min(8,bw*.1,bh*.09));c.stroke();
 }else{
  const r=radius*1.45;c.fillStyle=s.accent+'90';c.beginPath();c.ellipse(centerX,centerY,Math.min(r,rw*.28),Math.min(r,rh*.33),0,0,Math.PI*2);c.fill();c.stroke();
 }
 c.setLineDash([]);c.strokeStyle=s.light+'cc';
 if(s.pattern==='medallion'||s.pattern==='runner')badge(c,s.motif,centerX,centerY,radius*.75);
 else{
  badge(c,s.motif,rx+radius*.77,ry+radius*.74,radius*.43);
  badge(c,s.motif,rx+rw-radius*.77,ry+rh-radius*.74,radius*.43);
 }
 c.setLineDash([4,5]);c.strokeStyle=s.light+'8d';
 sew(c,rx+1,ry+1,rw-2,rh-2,Math.min(9,pad-1));c.stroke();
 c.restore();
}

type InteriorShape='block'|'plushBlock'|'smooth'|'drum'|'plushPanel';
type InteriorStamp=(shape:InteriorShape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw:number)=>void;

// Mounts lie within the existing wall thickness. Walkable space and hitboxes stay unchanged.
export function showPlushRoomFixtures(f:Floor,map:string,stamp:InteriorStamp) {
 const p=getPlushRoomPlan(f,map);if(!p)return;
 for(const v of p.anchors){
  const {yaw,kind,scale}=v,{style:s}=p,color=v.tint??s.accent;
  const ca=Math.cos(yaw),sa=Math.sin(yaw);
  const part=(shape:InteriorShape,u:number,d:number,z:number,w:number,h:number,thick:number,col:string)=>
    stamp(shape,v.x+(u*ca-d*sa)*scale,v.y+(u*sa+d*ca)*scale,z*scale,w*scale,h*scale,thick*scale,col,yaw);
  if(kind==='plant'){
   part('drum',0,2,16,13,12,11,color);part('smooth',-3,2,28,9,17,8,'#83a878');part('smooth',4,3,26,8,11,7,'#669875');
  }else if(kind==='window'){
   part('plushBlock',0,1,37,32,28,5,s.dark);part('block',0,4,37,26,22,4,'#97bcb6');
   part('block',0,7,37,2,23,2,s.light);part('block',0,7,36,26,2,2,s.light);
   part('plushBlock',0,8,23,35,4,10,color);
  }else if(kind==='banner'){
   part('block',0,3,49,30,4,7,s.light);part('plushPanel',0,6,34,23,24,4,color);
   part('plushBlock',0,9,35,14,3,2,s.light);part('plushBlock',0,9,35,3,14,2,s.light);
  }else if(kind==='console'){
   part('plushBlock',0,2,25,33,12,12,s.dark);part('plushBlock',0,5,38,28,21,7,color);
   part('block',0,9,39,19,12,3,'#b2d5b9');part('block',-5,10,39,3,7,1,'#345e52');
   part('block',1,10,39,3,5,1,'#62967b');part('block',6,10,38,3,3,1,'#f4ce85');
  }else if(kind==='locker'||kind==='cabinet'){
   part('plushBlock',0,2,24,31,26,11,s.dark);part('plushBlock',0,7,26,27,23,5,color);
   part('block',0,10,26,2,22,2,s.light);part('drum',-5,10.5,27,3,4,3,s.light);
   part('drum',5,10.5,27,3,4,3,s.light);
  }else if(kind==='crate'){
   part('plushBlock',0,3,15,27,15,12,color);part('block',0,8,16,3,16,3,s.light);part('block',0,8,16,25,3,3,s.light);
  }else if(kind==='banquet'){
   part('plushBlock',0,2,20,37,8,12,color);part('smooth',-9,2,27,9,3,8,s.light);part('smooth',9,2,27,9,3,8,s.light);
   part('drum',1,2,32,4,10,4,'#f1cd85');
  }else{
   part('plushBlock',0,3,23,34,7,14,color);part('plushBlock',0,2,17,28,7,8,s.dark);
   if(kind==='shelf'){part('plushBlock',-8,5,30,7,8,6,s.light);part('plushBlock',2,5,29,9,6,7,'#9d786f');part('plushBlock',10,5,29,6,7,7,'#729c92');}
  }
 }
}

export function paintPlushRoomFixtures(c:CanvasRenderingContext2D,f:Floor,map:string) {
 const p=getPlushRoomPlan(f,map);if(!p)return;
 for(const v of p.anchors){
  c.save();c.translate(v.x,v.y);c.rotate(v.yaw);c.scale(v.scale,v.scale);
  c.fillStyle=p.style.dark;c.strokeStyle=p.style.light;c.lineWidth=.8;
  sew(c,-17,-4,34,13,3);c.fill();
  c.fillStyle=v.tint??p.style.accent;sew(c,-15,-3,30,10,3);c.fill();c.stroke();
  c.fillStyle=p.style.light;c.fillRect(-9,0,5,3);c.fillRect(3,0,5,3);
  c.restore();
 }
}
