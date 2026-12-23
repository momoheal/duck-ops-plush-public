import { paintMillFarmland } from './mill-branch';
import type { GameMap, SceneryProp } from './map';

// The broad delivery road joins both doors. A narrow path circles the stables
// and orchard; its openings lead north to the mill and south to the threshing floor.
export function meadowPaths() {
  return {
    roads: [
      [160,165,160,400,191,585,160,855,600,855,986,855,1210,855,1530,855,1820,855,2200,855,2220,1180,2200,1620],
      [160,855,181,1090,144,1320,158,1506,308,1619,700,1644,1160,1640,1510,1610,1890,1640,2200,1620],
      [986,855,952,1110,958,1350,988,1500,1160,1640],
      [1210,855,1195,600,1200,480],
      [1530,855,1347,1010,1354,1230,1590,1263,1880,1232,2080,1266,2216,1264],
      [2200,855,2160,672,2160,580],
    ],
    widths: [76,56,52,50,50,48],
    water: [{x:700,y:1462,r:82},{x:2249,y:247,r:87}],
  };
}

type Rect = { x: number; y: number; hw: number; hh: number };
type OnRoad = (map: GameMap, x: number, y: number, w: number, h: number) => boolean;

// Each tuft sits on the same piece of cloth in the WebGL and Canvas renderers.
// Keep low plants non-blocking and tall crowns out of the action silhouettes.
export function edgeMeadow(map: GameMap, onRoad: OnRoad, bounds: (p: SceneryProp) => Rect, rnd: () => number) {
  const safe = [...map.spawns, ...map.spawns.map(({chick:[x,y]}) => ({x,y})),
    ...map.enemySpots, ...map.reinforce, ...map.extractions];
  if (map.rescue) safe.push(map.rescue);
  const assets = map.props.map(bounds);
  const free = (x:number, y:number, w:number, h:number, margin:number) =>
    x-w>=18 && x+w<=map.w-18 && y-h>=18 && y+h<=map.h-18 &&
    !onRoad(map,x,y,w,h) &&
    !map.floors.some(f=>x+w>f.x-16 && x-w<f.x+f.w+16 && y+h>f.y-18 && y-h<f.y+f.h+24) &&
    !safe.some(p=>Math.hypot(p.x-x,p.y-y)<margin+Math.max(w,h)) &&
    !map.water.some(p=>Math.hypot(p.x-x,p.y-y)<p.r+Math.max(w,h)+13) &&
    !map.solids.some(s=>s.t===0 && x+w>s.x && x-w<s.x+s.w && y+h>s.y && y-h<s.y+s.h) &&
    !assets.some(p=>Math.abs(x-p.x)<p.hw+w+5 && Math.abs(y-p.y)<p.hh+h+5);

  // Planted banks at the edge of the map; clear trails around each pond.
  for (const [cx,cy,rx,ry,n] of [
    [67,526,50,356,8], [80,1284,44,350,6], [300,289,48,214,5],
    [726,61,383,44,11], [1330,83,311,48,10], [1870,56,266,31,7],
    [2325,620,56,290,8], [2320,1140,42,235,5], [2297,1730,77,46,4],
    [125,1708,90,55,5], [2050,1740,151,39,4], [792,1510,50,46,3],
    [915,480,31,242,4], [1500,420,32,180,5], [2008,695,95,40,3],
    [442,1412,48,82,4], [344,712,84,39,4], [1978,1406,84,56,4],
  ]) {
    for(let j=0, placed=0;j<n*9 && placed<n;j++) {
      const x=cx+(2*rnd()-1)*rx, y=cy+(2*rnd()-1)*ry, r=16+rnd()*19;
      if(!free(x,y,r+9,r+14,87) || map.trees.some(t=>Math.hypot(x-t.x,y-t.y)<r+t.r+15)) continue;
      map.trees.push({x,y,r,kind:'broadleaf',solid:false,v:rnd()*7});
      placed++;
    }
  }

  // Don't let outdoor grass punch through the workshop floors, trail, or crest.
  map.decor=map.decor.filter(p=>!onRoad(map,p.x,p.y,3,3) &&
    Math.hypot(p.x-1197,p.y-1182)>151 &&
    !map.floors.some(f=>p.x>f.x-6 && p.x<f.x+f.w+6 && p.y>f.y-6 && p.y<f.y+f.h+6) &&
    !map.extractions.some(e=>Math.hypot(p.x-e.x,p.y-e.y)<e.r));
  for(const {x,y,r} of map.water) {
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12;
      if(Math.cos(3*a+y)<-.12)continue;
      for(let j=0;j<3;j++) {
        const u=x+Math.cos(a)*(r+12)+rnd()*12,v=y+Math.sin(a)*(r+12)+rnd()*9;
        if(!free(u,v,3,3,28))continue;
        map.decor.push({x:u,y:v,s:6+rnd()*4,c:i%4,t:j===0?4:6,rot:a});
      }
    }
  }
  // Low flower baskets sit on either side of the broad conservatory aisle.
  // These remain flush with the ground and do not add collision.
  for(const [x,y] of [[1760,301],[1832,301],[1640,546],[1968,544],[722,544],[794,544]]) {
    map.props.push({kind:'cropBed',x,y,scale:.38,rot:0,solid:false});
  }
  for (const [cx,cy,rx,ry,angle] of patches) {
    const ca=Math.cos(angle),sa=Math.sin(angle);
    const rows=Math.max(1,Math.round(ry/35)), cols=Math.max(1,Math.round(rx/66));
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const dx=((i+.5)/cols-.5)*rx*1.85, dy=((j+.5)/rows-.5)*ry*1.76;
      if(Math.pow(dx/rx,4)+Math.pow(dy/ry,4)>.66) continue;
      const x=cx+dx*ca-dy*sa,y=cy+dy*ca+dx*sa,scale=Math.min(.78,rx/cols/101,ry/rows/53);
      const tuft:SceneryProp={kind:'cropBed',x,y,scale,rot:angle,solid:false};
      const {hw,hh}=bounds(tuft);
      if(!free(x,y,hw-6,hh-3,27)||map.trees.some(t=>Math.abs(x-t.x)<hw+t.r && Math.abs(y-t.y)<hh+t.r)) continue;
      assets.push(bounds(tuft));
      map.props.push(tuft);
    }
  }
  // Only visual instances: no solid, nav or interaction entry is added.
  map.wheatPlants = wheatBanks.flatMap(({x,y,span,rows,spacing,seed}) => {
    const plants: WheatPlant[] = [];
    for(let row=0;row<rows;row++) {
      const length=wheatLength(span,row,rows);
      for(let i=0;i<=Math.floor(length/11);i++) {
        const f=seed+row*137+i*13;
        const dx=-length/2+5+i*11+2.9*Math.sin(f*1.91);
        if(dx>length/2-4) continue;
        const px=x+dx, py=y+wheatRow(dx,span,row,rows,spacing)+3.1*Math.sin(f*.47);
        if(!free(px,py,9,10,9) || map.trees.some(t=>Math.hypot(t.x-px,t.y-py)<t.r+16) ||
          map.containers.some(c=>Math.hypot(c.x-px,c.y-py)<32)) continue;
        plants.push({x:px,y:py,h:22+9*(.5+.5*Math.sin(f*2.71)),tone:Math.abs(f)%5,seed:f});
      }
    }
    return plants;
  });
  return map;
}

export type WheatPlant = {x:number;y:number;h:number;tone:number;seed:number};
// Each bank is a single hand-cut blanket; curved rows taper into the ends.
const wheatBanks=[
  {x:545,y:969,span:676,rows:5,spacing:28,seed:17},
  {x:1165,y:130,span:558,rows:5,spacing:31,seed:71},
] as const;
const wheatLength=(span:number,row:number,n:number)=>span*(1-.075*Math.abs(row-(n-1)/2));
const wheatRow=(dx:number,span:number,row:number,n:number,spacing:number)=>
  (row-(n-1)/2)*spacing + 11*Math.sin(dx/(span*.46)+.4)+4*Math.cos(dx/(span*.24)+row*.21);

const grain=['#f9cc68','#ffe398','#ecaf48','#ffd579','#efbe60'];
const husk=['#ca8a35','#e1a038','#b9782f','#d39436','#c58b39'];
export function paintWheatVolume(plants:readonly WheatPlant[],
  visible:(x:number,y:number,margin:number)=>boolean,t:number,
  stamp:(shape:'distantRound'|'distantBlock',x:number,y:number,z:number,w:number,h:number,d:number,
    color:string,angle:number,alpha:number,pitch:number,roll:number)=>void) {
  for(const {x,y,h,tone,seed} of plants) {
    if(!visible(x,y,32)) continue;
    // One travelling gust, with a small local variation, rather than all tufts pivoting in sync.
    const curl=t===0?0:Math.sin(t*2.25-x*.014-y*.009)*.15+Math.sin(t*3.1+seed)*.025;
    for(const side of [-1,1]){
      const z=h*(side===1?1:.77), lean=.22*side+curl, px=x+side*2.5, py=y+side*2.0;
      stamp('distantBlock',px+lean*z*.43,py,z*.47,2.3,z,2.4,husk[tone],0,1,0,-lean);
      const head=px+lean*z;
      stamp('distantRound',head,py,z,7.7,13.6,5.3,grain[tone],0,1,0,-lean);
      stamp('distantRound',head-2.0,py+1.25,z-2.5,5.1,7.6,3.8,husk[(tone+1)%5],0,1,0,.32-lean);
    }
  }
}

function paintWheatRidges(c:CanvasRenderingContext2D) {
  for(const {x,y,span,rows,spacing} of wheatBanks) {
    const half=span/2, hy=rows*spacing/2+10;
    c.save();c.translate(x,y);
    // A stitched shadow and a warm backing form one coherent field, not planter boxes.
    const outline=(pad:number)=>{
      const w=half-pad,h=hy-pad;
      c.beginPath();c.moveTo(-w,-5);
      c.bezierCurveTo(-w,-h*.92,-w*.54,-h*.96,-w*.20,-h*.94);
      c.bezierCurveTo(w*.28,-h*1.08,w*.94,-h*.91,w,-8);
      c.bezierCurveTo(w*1.01,h*.75,w*.75,h*.95,w*.29,h*.98);
      c.bezierCurveTo(-w*.18,h*.99,-w*.94,h*.80,-w,-5);c.closePath();
    };
    outline(0);c.fillStyle='#a36b39';c.fill();
    outline(3);c.fillStyle='#e0af5b';c.fill();
    outline(7);c.fillStyle='#bd8646';c.fill();c.clip();
    c.lineCap='round';
    for(let j=0;j<rows;j++){
      const len=wheatLength(span,j,rows)/2;
      const ribbon=(shift:number,shade:string,w:number)=>{
        c.beginPath();
        for(let i=0;i<=26;i++){const dx=-len+10+(2*len-20)*i/26,dy=wheatRow(dx,span,j,rows,spacing)+shift;
          if(i===0)c.moveTo(dx,dy);else c.lineTo(dx,dy);}
        c.lineWidth=w;c.strokeStyle=shade;c.stroke();
      };
      ribbon(2,'#9b6335',22);
      ribbon(-.5,j%2?'#e8b654':'#eec167',21);
      ribbon(-4,'#f4cc78',11);
      for(let dx=-len+13;dx<len-5;dx+=10.4){
        const yy=wheatRow(dx,span,j,rows,spacing);
        c.strokeStyle=(Math.floor(dx*.78+j)%3===0?'#fff0a6':'#d69a43');c.lineWidth=1.5;
        c.beginPath();c.moveTo(dx-2,yy+2);c.quadraticCurveTo(dx-2,yy-2,dx+2,yy-6);c.stroke();
      }
    }
    c.restore();
  }
}

// Irregular, overlapping banks. The last three are the low borders of the flower hill.
const patches = [
  [386,1226,137,129,.13], [688,1336,191,61,-.12],
  [1337,495,117,68,.1], [879,718,119,66,-.13],
  [608,1730,391,57,.015], [1287,1728,265,55,-.026], [1147,1399,139,62,.03],
  [1590,720,115,63,-.09], [1843,966,292,48,.012], [1943,1132,136,52,.03],
  [1531,975,100,50,-.16], [1740,1390,227,123,-.07], [1860,1729,135,52,.078],
] as const;

function meadowCloth(c: CanvasRenderingContext2D, width: number) {
  const tau=Math.PI*2;
  const ellipse=(x:number,y:number,a:number,b:number,color:string,rot=0)=>{
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,a,b,rot,0,tau); c.fill();
  };
  c.save();
  c.beginPath(); c.rect(0,0,width,1800); c.clip();
  // Folded hill contours; low contrast by design so the warm trail reads at phone size.
  for(const [x,y,rx,ry,a] of [[410,385,655,485,-.12],[215,1320,809,576,-.1],[2255,389,806,476,.19],[2040,1430,677,590,-.21]]){
    ellipse(x,y,rx,ry,'#75914955',a);
    ellipse(x,y,rx-17,ry-13,x<1400?'#ccbf5e69':'#99cf8766',a);
    ellipse(x+7,y-32,rx-68,ry-65,x<1400?'#edcc6a46':'#79b9986e',a);
  }
  if (width > 2400) {
    // Continue the original cloth contours through the former map rim.
    // The small oat stitching stays inside the mill court, never on the road.
    for(const [x,y,turn] of [[2500,680,.32],[2648,698,-.35]]) {
      c.save(); c.translate(x,y); c.rotate(turn);
      ellipse(0,5,30,13,'#53683546');
      for(let j=-1;j<=1;j++){
        c.strokeStyle='#ae9556';c.lineWidth=1.6;c.beginPath();c.moveTo(j*10,9);
        c.quadraticCurveTo(j*10-3,1,j*10-2,-10);c.stroke();
        ellipse(j*10-4,-9,2.8,5.1,'#e7c67d',-.39);
        ellipse(j*10+2,-3,2.6,4.6,'#cfaa5a',.42);
      }
      c.restore();
    }
  }
  // Moss and gold piping under the existing water surface. Both ponds are
  // allocated by meadowPaths(), not approximated with a second water mask.
  for(const {x,y,r} of meadowPaths().water) {
    ellipse(x,y,r+23,r+21,'#6484499c');
    ellipse(x,y,r+15,r+15,'#dbc879');
    ellipse(x,y,r+8,r+8,'#f6e3a8');
    for(let i=0;i<17;i++){
      const a=i*tau/17;
      if(Math.cos(3*a+y)>0)continue;
      ellipse(x+Math.cos(a)*(r+19),y+Math.sin(a)*(r+19),10,6,i%2?'#f4e8a7':'#bc9c63',a);
    }
  }
  // A golden ring of ears frames the existing boss clearing. No added collision.
  c.save(); c.translate(1197,1182); c.scale(.87,.87);
  ellipse(0,0,150,150,'#98744577'); ellipse(0,0,144,144,'#e7bc72c4'); ellipse(0,0,123,123,'#b18c58');
  ellipse(0,0,117,117,'#eac985');
  for(let t=0;t<54;t++){
    c.rotate(tau/54); ellipse(0,-134,5.5,2.2,'#ffedbd',-.4);
  }
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    c.strokeStyle='#ba863c'; c.lineWidth=5; c.beginPath(); c.moveTo(-17,93);
    c.quadraticCurveTo(107,41,44,-63); c.stroke();
    for(let j=0;j<6;j++){
      const t=j*.34-.91;
      ellipse(72*Math.cos(t),-75*Math.sin(t),8,15,'#ca943f',-.53-t);
      ellipse(55*Math.cos(t),-62*Math.sin(t),7,13,'#fff0ae',.51-t);
    }
    c.restore();
  }
  c.restore();
  for(const [x,y,rx,ry,a] of patches) {
    c.save(); c.translate(x,y); c.rotate(a);
    const bloom=x>1450;
    const outline=(inset:number)=>{
      c.beginPath();
      const w=rx-inset,h=ry-inset,k=Math.min(w*.46,h*.83);
      c.moveTo(-w+k,-h*.86);
      c.bezierCurveTo(-w*.25,-h*.81,w*.3,-h,w-k,-h*.92);
      c.quadraticCurveTo(w,-h*.9,w,-h+k);
      c.lineTo(w,h-k); c.quadraticCurveTo(w,h,w-k,h*.93);
      c.bezierCurveTo(w*.42,h*.96,-w*.22,h*.84,-w+k,h);
      c.quadraticCurveTo(-w,h,-w,h-k);
      c.lineTo(-w,-h+k); c.quadraticCurveTo(-w,-h,-w+k,-h*.86);
      c.closePath();
    };
    outline(0); c.fillStyle=bloom?'#467b53':'#a96f3a'; c.globalAlpha=.8; c.fill();
    outline(4); c.fillStyle=bloom?'#7cac5e':'#e3ad47'; c.fill();
    const fill=c.createLinearGradient(0,-ry,0,ry);
    fill.addColorStop(0,bloom?'#b0d878':'#ffe586'); fill.addColorStop(1,bloom?'#5a984f':'#d58839');
    outline(10); c.fillStyle=fill; c.fill(); c.strokeStyle='#fff2b8'; c.lineWidth=2.4;
    c.setLineDash([8,8]); c.stroke(); c.setLineDash([]);
    c.clip(); c.globalAlpha=.6;
    for(let v=-ry+20,row=0;v<ry-5;v+=22,row++) {
      const shade=bloom?'#256f4c55':'#92572750';
      c.lineWidth=7; c.strokeStyle=shade;
      c.beginPath(); c.moveTo(-rx,v); c.quadraticCurveTo(0,v+17,rx,v); c.stroke();
      for(let u=-rx+(row%2)*12;u<rx;u+=bloom?30:18){
        const h=v+6-8*(u/rx)**2+2*Math.cos(.25*u);
        if(bloom){
          ellipse(u-3,h,7,4,'#47793e',.5); ellipse(u+3,h-3,7,4,'#4b8b40',-.5);
          const color=['#fee9b7','#f88986','#ecd3ed','#ffbc54'][Math.abs(Math.round(u/30)+row*3)%4];
          for(let i=0;i<5;i++)ellipse(u+4*Math.sin(i*tau/5),h-5+4*Math.cos(i*tau/5),3,3,color);
          ellipse(u,h-5,3,3,'#bc6530');
        }else{
          ellipse(u-3,h-2,3,7,'#f7c458',-.57); ellipse(u+2,h-7,3,7,'#fff09b',.57);
        }
      }
    }
    c.restore();
  }
  paintWheatRidges(c);
  // Small cobbles lead from both short trails to their destinations.
  for(const [x,y,n] of [[1200,427,4],[2158,530,3],[375,785,3],[2010,787,3],[1778,1498,4]]){
    for(let j=0;j<n;j++){
      const u=x+11*(j%2===1?1:-1),v=y+22*j;
      ellipse(u,v+2,16,10,'#88744877',.15);
      ellipse(u,v,15,9,'#ead6a5',.15);
    }
  }
  if (width > 2400) paintMillFarmland(c);
  c.restore();
}

// Terrain3D already bakes to a texture; the fallback redraws every frame.
let cached: HTMLCanvasElement | undefined;
let cachedWidth = 0;
export function paintMeadow(c: CanvasRenderingContext2D, width=2400, cache=false) {
  if(!cache) return meadowCloth(c,width);
  if(!cached || cachedWidth!==width) {
    cached=document.createElement('canvas');
    cached.width=1200; cached.height=900;
    const layer=cached.getContext('2d')!;
    cachedWidth=width;
    layer.scale(cached.width/width,.5); meadowCloth(layer,width);
  }
  c.drawImage(cached,0,0,width,1800);
}
