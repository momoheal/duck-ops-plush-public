import { paintSkerriesBeaches } from './skerries-beaches';
import { isAviationAirstrip, paintAviationRunway } from './aviation-island-layout';
import type { GameMap, SceneryProp } from './map';

type Point = [number, number];
export interface Seascape {
  banks: Point[][];
  bridges: SceneryProp[];
  boats: SceneryProp[];
}

// Each island has its own local axes, bays and headlands. Angles use map coordinates.
const islands: [string, number, number, number, number, number][] = [
  ['雏鸭港',434,1080,345,486,.28], ['风车岬',1000,362,426,248,-.21],
  ['空邮岛',1470,1180,528,386,.23], ['北灯岛',2010,404,374,288,-.25],
  ['晚霞灯塔',2700,1100,375,486,-.32], ['归帆湾',2330,1970,515,288,-.16],
  ['南风牧场',783,1970,488,287,.19], ['贝壳礁',1540,2070,198,178,-.42],
  ['潮钟岛',3550,1100,304,344,0],
];

function outline([,x,y,a,b,rot]: typeof islands[number], i:number): Point[] {
  return Array.from({length:144},(_,j)=>{
    const t=j*Math.PI/72;
    const r=1+.114*Math.cos(3*t+i*3)+.069*Math.sin(5*t+i)+.043*Math.sin(8*t-i*2)+.018*Math.cos(13*t+i);
    const u=a*r*Math.cos(t),v=b*r*Math.sin(t);
    return [x+u*Math.cos(rot)-v*Math.sin(rot),y+v*Math.cos(rot)+u*Math.sin(rot)] as Point;
  });
}

// Scan the union of land and rotated deck interiors. The normal broad phase can
// index these thin strips without opening the corners of a diagonal bridge's AABB.
function channels(polys:Point[][],w:number,h:number) {
  const water:GameMap['water']=[];
  const step=10;
  for(let y=step/2;y<h;y+=step){
    const spans:Point[]=[];
    for(const poly of polys){
      const xs:number[]=[];
      for(let i=0;i<poly.length;i++){
        const [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length];
        if((b>y)!==(d>y))xs.push(a+(c-a)*(y-b)/(d-b));
      }
      xs.sort((a,b)=>a-b);
      for(let k=0;k<xs.length;k+=2)spans.push([xs[k],xs[k+1]]);
    }
    let left=0;
    for(const [start,end] of [...spans.sort((a,b)=>a[0]-b[0]),[w,w]]){
      if(start>left)water.push({x:(left+start)/2,y,w:start-left,h:step,r:0});
      left=Math.max(left,end);
    }
  }
  return water;
}

export function makeSeascape(w:number,h:number) {
  const banks=islands.map(outline),decks:Point[][]=[],bridges:SceneryProp[]=[],roads:number[][]=[];
  const join=(a:number,b:number,offset:number,stone=false)=>{
    const [,x,y]=islands[a],[,ex,ey]=islands[b];
    const rot=Math.atan2(ey-y,ex-x),dx=Math.cos(rot),dy=Math.sin(rot);
    const at=(u:number,v=0):Point=>[x+u*dx-(offset+v)*dy,y+u*dy+(offset+v)*dx];
    const hits=(poly:Point[])=>{
      const cuts:number[]=[];
      for(let i=0;i<poly.length;i++){
        const [ax,ay]=poly[i],[bx,by]=poly[(i+1)%poly.length];
        const va=(ay-y)*dx-(ax-x)*dy-offset,vb=(by-y)*dx-(bx-x)*dy-offset;
        if((va>0)!==(vb>0))cuts.push((ax-x)*dx+(ay-y)*dy+va/(va-vb)*((bx-ax)*dx+(by-ay)*dy));
      }
      return cuts;
    };
    const start=Math.max(...hits(banks[a]))-62,end=Math.min(...hits(banks[b]))+62;
    const [cx,cy]=at((start+end)/2),width=stone?146:124,half=width/2-8;
    decks.push([at(start-7,-half),at(end+7,-half),at(end+7,half),at(start-7,half)]);
    bridges.push({kind:stone?'stone_bridge':'wood_bridge',x:cx,y:cy,rot,scale:1,len:end-start,width,solid:false});
    const approach = a === 2 && b === 4 ? [...at(end+18,32), ...at(end+54,58), ...at(end+158,68)] : [...at(end+42,7), ...at(end+85,28)];
    roads.push([...at(start-91,-22), ...at(start-44,-5), ...at(start), ...at(end), ...approach]);
  };
  join(0,1,-42);join(0,2,66,true);join(0,6,34);
  join(1,3,-45,true);join(1,2,55);join(2,3,-46);
  join(3,4,-51,true);join(2,4,73);join(4,5,-51);
  join(6,7,12,true);join(7,5,-28);join(2,6,42,true);
  roads.push([...roads[10].slice(-2),1980,2100,2110,2140,2297,2140]);
  // Keep the existing bridge indices and shoreline seeds stable.
  join(4,8,0,true);
  roads.push([3400,1100,3560,1100,3730,1100,3800,1100]);
  const boats:SceneryProp[]=[];
  const boat=(kind:'rowboat'|'fishing_boat'|'speedboat',x:number,y:number,rot:number,scale:number)=>
    boats.push({kind,x,y,rot,scale,solid:false});
  boat('fishing_boat',882,938,.56,1.32);
  boat('rowboat',305,435,-.7,1.1);
  boat('speedboat',2190,873,-.44,1.16);
  boat('fishing_boat',2160,1445,1.07,1.25);
  boat('rowboat',1330,1710,.94,1.3);
  boat('speedboat',2860,1660,-.65,1.12);
  const zones=islands.map(([name,cx,cy,a,b])=>({name,x:cx-a-35,y:cy-b-35,w:a*2+70,h:b*2+70}));
  return {seascape:{banks,bridges,boats},water:channels([...banks,...decks],w,h),roads,roadWidths:roads.map(()=>65),zones};
}

// Paint once into the terrain atlas. No per-wave meshes or per-frame foam pass.
export function paintSeascape(c:CanvasRenderingContext2D,map:GameMap) {
  const sea=map.seascape;
  if(!sea)return;
  const banks=new Path2D();
  for(const bank of sea.banks){
    banks.moveTo(...bank[0]);
    for(const p of bank)banks.lineTo(...p);
    banks.closePath();
  }
  const wet=new Path2D(banks);
  wet.rect(0,0,map.w,map.h);
  let seed=105;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  c.save();
  c.lineJoin=c.lineCap='round';
  function rim(width:number,color:string){
    c.lineWidth=width;c.strokeStyle=color;c.stroke(banks);
  }
  // Fleece patches and tiny embroidered blossoms under the tree clusters.
  for(const t of map.trees){
    const rad=t.r*2.3;
    const pile=c.createRadialGradient(t.x,t.y,3,t.x,t.y,rad);
    pile.addColorStop(0,'#537638a6');pile.addColorStop(1,'#67954100');
    c.fillStyle=pile;c.fillRect(t.x-rad,t.y-rad,2*rad,2*rad);
    for(let i=0;i<11;i++){
      const a=random()*6.28,r=t.r*(1+random());
      const x=t.x+r*Math.cos(a),y=t.y+r*Math.sin(a);
      c.fillStyle=i%2?'#638f45':'#aac652';
      c.beginPath();c.ellipse(x,y,7,3,a,0,7);c.fill();
      if(i%3===1){
        c.fillStyle=i%2?'#ffecc7':'#ffad7d';
        for(const sign of [-1,1]){
          c.beginPath();c.ellipse(x,y-2,5,2.7,sign*.78,0,7);c.fill();
        }
        c.fillStyle='#dd862d';c.fillRect(x-1.5,y-3.5,3,3);
      }
    }
  }
  // The apron belongs to the spawn, not to the moving plane.
  for(const spot of map.vehicleSpots??[])if(spot.kind==='transport'){
    const p={x:spot.x,y:spot.y,rot:spot.heading+Math.PI/2};
    c.save();c.translate(p.x,p.y);c.rotate(p.rot);
    c.fillStyle='#827c69';c.beginPath();c.roundRect(-115,-162,230,323,34);c.fill();
    c.fillStyle='#a09d83';c.beginPath();c.roundRect(-110,-157,220,313,31);c.fill();
    c.setLineDash([8,6]);c.strokeStyle='#ffe5ad';c.lineWidth=3;c.stroke();
    c.fillStyle='#ffeac1';
    for(let i=-3;i<=3;i++)c.fillRect(i*18-5,-141,10,25);
    for(let j=-3;j<=3;j++)c.fillRect(-3,j*30,6,18);
    c.restore();
  }
  // Thick sand appliqué with a darker hem and a line of hand stitches.
  rim(101,'#9c8653');rim(94,'#e3af70');rim(83,'#f6cd88');rim(49,'#ffdf9e');rim(16,'#fff0c5');
  c.save();c.clip(wet,'evenodd');
  const dye=c.createLinearGradient(0,0,map.w,map.h);
  dye.addColorStop(0,'#26597e');dye.addColorStop(.48,'#21758b');dye.addColorStop(1,'#496887');
  c.fillStyle=dye;c.fillRect(0,0,map.w,map.h);
  rim(319,'#2e889b');rim(226,'#3aa1aa');rim(139,'#55bdbc');rim(72,'#82d5c7');
  rim(33,'#afe3cb');rim(14,'#fff5d4');
  c.setLineDash([12,9,4,6]);rim(24,'#fffae59c');c.setLineDash([]);
  const dusk=c.createLinearGradient(0,0,map.w,0);
  dusk.addColorStop(0,'#7a51b53b');dusk.addColorStop(.58,'#ffda9000');dusk.addColorStop(1,'#ff946e69');
  c.fillStyle=dusk;c.fillRect(0,0,map.w,map.h);
  for(let i=0;i<4400;i++){
    const x=random()*map.w,y=random()*map.h,r=3+random()*13;
    c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y+4,x+r,y-1);
    c.lineWidth=1+random()*2;c.strokeStyle=i%6?'#c5fff641':'#ffedbbab';c.stroke();
    if(i%13===0){c.fillStyle='#fff7ce';c.fillRect(x-1,y-4,2,10);}
  }
  for(const boat of sea.boats){
    c.save();c.translate(boat.x,boat.y);c.rotate(boat.rot);
    for(let i=0;i<3;i++){
      c.beginPath();c.ellipse(0,0,(34+9*i)*boat.scale,(56+10*i)*boat.scale,0,-1.4+i*.52,4.22-i*.35);
      c.strokeStyle=['#16486891','#fff4cb99','#c2ebe57a'][i];c.lineWidth=i?2:7;c.stroke();
    }
    c.restore();
  }
  c.restore();
  for(const bank of sea.banks)for(let i=0;i<bank.length;i++){
    const [x,y]=bank[i],[u,v]=bank[(i+1)%bank.length],a=Math.atan2(v-y,u-x);
    c.save();c.translate(x,y);c.rotate(a);
    c.fillStyle='#9861389e';c.fillRect(0,42,7,2.3);
    c.fillStyle='#fff2c8';c.fillRect(0,40,7,2);
    if(random()<.23){
      const r=2+random()*4;
      c.fillStyle='#b8765691';c.beginPath();c.ellipse(5,24,r+2,r,.4,0,7);c.fill();
      c.fillStyle=i%2?'#f9a184':'#fff1cd';c.beginPath();c.ellipse(5,22,r+1,r,.4,0,7);c.fill();
    }
    if(i%5===0){
      for(let t=0;t<6;t++){
        c.fillStyle=['#70964e','#97b553','#bbce65','#ffd576','#fff2cc','#f78b66'][t];
        c.beginPath();c.ellipse(random()*26,54+random()*13,t<3?7:3,t<3?4:3,random()*3,0,7);c.fill();
      }
    }
    c.restore();
  }
  paintSkerriesBeaches(c,map);
  paintEastLanding(c,sea);
  for (const pad of map.pads) if (isAviationAirstrip(pad)) paintAviationRunway(c,pad);
  c.restore();
}

// Blend only the receiving bank at the east end of the existing stone bridge.
// Clip to the authored dry polygon before drawing: even tiny outer strokes must
// never imply that an existing impassable water strip has become a floor.
function paintEastLanding(c:CanvasRenderingContext2D,sea:Seascape){
  const p=sea.bridges[12],isle=sea.banks[8];
  if (!isle || !p || p.kind!=='stone_bridge' || p.rot!==0 || !p.len || p.y!==1100) return;
  const x=p.x+p.len/2,y=p.y;
  c.save();c.beginPath();c.moveTo(isle[0][0],isle[0][1]);
  for(const [u,v] of isle.slice(1))c.lineTo(u,v);
  c.closePath();c.clip();
  c.beginPath();c.rect(x-14,y-35,96,70);c.clip();
  c.translate(x,y);
  const dye=c.createLinearGradient(-14,0,85,0);
  dye.addColorStop(0,'#d9cfaeaa');dye.addColorStop(.35,'#dfcfabb8');
  dye.addColorStop(.7,'#deb98471');dye.addColorStop(1,'#deb98400');
  c.fillStyle=dye;c.beginPath();c.moveTo(-15,-32);
  c.bezierCurveTo(8,-23,40,-26,79,-14);c.bezierCurveTo(96,-6,88,8,70,15);
  c.bezierCurveTo(36,27,12,24,-15,33);c.closePath();c.fill();
  for(const [u,dy,w] of [[6,-11,20],[17,12,27],[35,-1,28]]){
    c.strokeStyle='#b9966998';c.lineWidth=2.2;c.lineCap='round';
    c.beginPath();c.moveTo(u,dy+3);c.quadraticCurveTo(u+w*.55,dy-1,u+w,dy+3);c.stroke();
    c.strokeStyle='#f2ddaaa9';c.lineWidth=1.3;
    c.beginPath();c.moveTo(u,dy+1);c.quadraticCurveTo(u+w*.55,dy-3,u+w,dy+1);c.stroke();
  }
  c.restore();
}

export function paintDecks(c:CanvasRenderingContext2D,sea:Seascape){
  for(const p of sea.bridges){
    c.save();c.translate(p.x,p.y);c.rotate(p.rot);
    c.fillStyle=p.kind==='stone_bridge'?'#ded6b8':'#bd8957';
    c.fillRect(-p.len!/2,-p.width!/2,p.len!,p.width!);c.restore();
  }
}
