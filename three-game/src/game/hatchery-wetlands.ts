/**
 * Two brook gardens and a loose border of orchard, honey flowers and toadstools.
 * All positions are in the finished 3000x2100 map. Apply after road clearance:
 * bridges, props, foliage colliders and treasure must not be randomly reseated.
 */
import type { GameMap, SceneryProp } from './map';

type Context = CanvasRenderingContext2D;
type Piece = GameMap['water'][number];
type RoadTest = (m:GameMap,x:number,y:number,hw:number,hh:number)=>boolean;
type Envelope = (p:SceneryProp)=>{x:number;y:number;hw:number;hh:number};
const tau=Math.PI*2;

// Centre, radii, lean and embroidery palette. Leave breathing space between
// patches, particularly around the exits, fields and four arrival points.
const groves = [
  [154,162,231,156,-.04,0],[480,113,199,114,.19,1],[750,171,178,118,-.28,0],
  [1113,59,217,88,.06,2],[1541,92,175,121,.19,2],[1854,129,185,116,-.1,0],
  [2203,160,259,160,.28,1],[2592,144,189,131,-.2,2],[2852,236,218,229,.22,0],
  [2706,570,151,126,-.35,1],[2922,750,215,117,1.45,0],[2864,1075,150,125,.7,2],
  [2930,1446,174,112,1.36,1],[2790,1858,263,199,-.76,0],[2420,2026,262,119,.08,1],
  [2084,2005,169,129,-.43,2],[1808,1928,181,127,.31,0],[1466,2019,211,99,-.08,2],
  [952,2030,189,112,.11,1],[611,1907,215,176,-.18,0],[210,1943,217,172,.19,1],
  [128,1663,188,102,.24,2],[80,1282,171,95,1.38,1],[84,860,198,107,1.35,0],
  [250,778,151,107,-.4,2],[155,468,188,131,.66,1],[753,394,123,70,-.16,2],
] as const;

// Carve only into the old rectangles. Each lobe stays entirely to one side of
// the original 64-wide bridge. The new coves can never block an existing route.
const basins = [
  {x:1250,y:330,left:1110,right:1396,h:88,coves:[
    [1110,329,70],[1151,346,57],[1180,312,37],[1396,321,64],[1364,345,59],[1329,313,46],
  ]},
  {x:2250,y:1700,left:2121,right:2387,h:74,coves:[
    [2121,1699,61],[2160,1688,52],[2196,1707,58],[2231,1688,37],[2387,1708,53],[2375,1680,42],
  ]},
] as const;
function softenPonds(m:GameMap){
  let id=m.solids.reduce((top,s)=>Math.max(s.id,top),-1);
  for(const {x,y,left,right,h,coves} of basins){
    const surface=m.water.find(p=>p.x===x && p.y===y && p.w && p.h);
    if(!surface)continue;
    const banks=m.solids.filter(s=>s.kind==='water' && s.t===0 &&
      s.y+s.h/2===y && s.x>=x-surface.w!/2 && s.x+s.w<=x+surface.w!/2);
    if(banks.length!==2)continue;
    Object.assign(surface,{x:(left+right)/2,w:right-left,h});
    for(const s of banks){
      const end=Math.min(s.x+s.w,right);
      s.x=Math.max(s.x,left); s.w=end-s.x; s.y=y-h/2; s.h=h;
    }
    for(const [cx,cy,r] of coves){
      m.water.push({x:cx,y:cy,r});
      m.solids.push({...banks[0],id:++id,t:1,x:cx,y:cy,w:0,h:0,r});
    }
  }
}

export function dressWetlands(m:GameMap,onRoad:RoadTest,envelope:Envelope,rand:()=>number){
  softenPonds(m);
  const homes=[...m.pads,...m.floors];
  const keepClear=[...m.spawns,...m.spawns.map(p=>({x:p.chick[0],y:p.chick[1]})),
    ...m.reinforce,...m.enemySpots,...m.containers];
  const props=m.props.map(envelope);
  const reserved=(x:number,y:number,r:number)=>
    x-r<10||y-r<15||x+r>m.w-10||y+r>m.h-10 || onRoad(m,x,y,r,r) ||
    homes.some(b=>x>b.x-r-22 && x<b.x+b.w+r+22 && y>b.y-r-22 && y<b.y+b.h+r+22) ||
    props.some(b=>Math.abs(x-b.x)<b.hw+r+7 && Math.abs(y-b.y)<b.hh+r+7) ||
    m.trees.some(t=>Math.hypot(x-t.x,y-t.y)<t.r+r+7) ||
    m.extractions.some(t=>Math.hypot(x-t.x,y-t.y)<t.r+r+36) ||
    keepClear.some(p=>Math.hypot(x-p.x,y-p.y)<r+54) ||
    m.water.some(p=>p.w && p.h ? Math.abs(x-p.x)<p.w/2+r+11 && Math.abs(y-p.y)<p.h/2+r+11 :
      Math.hypot(x-p.x,y-p.y)<p.r+r+11);
  for(const [cx,cy,rx,ry,angle,palette] of groves){
    const u=Math.cos(angle),v=Math.sin(angle);
    // Family group: one high canopy, a lower companion, and a cap fairy-ring.
    for(let i=0;i<11;i++){
      const r=i<2 ? 30+rand()*17 : i<5 ? 13+rand()*11 : 6;
      for(let attempt=0;attempt<8;attempt++){
        const a=rand()*tau,k=.15+rand()*.75;
        const dx=Math.cos(a)*rx*k,dy=Math.sin(a)*ry*k;
        const x=Math.round(cx+dx*u-dy*v), y=Math.round(cy+dx*v+dy*u);
        // Leave the new northern footpath clear of even non-solid crowns.
        if(reserved(x,y,r) || (x>629 && x<877 && Math.abs(y-336)<r+24) ||
          (x>1330 && x<1660 && Math.abs(y-208)<r+22))continue;
        if(i<5){
          m.trees.push({x,y,r,v:i<2?Math.floor(rand()*3):palette,kind:i<2?'broadleaf':'mushroom',solid:false});
        }else{
          m.decor.push({x,y,t:i%3===0?0:6,s:5+rand()*3,c:[3,1,0][palette],rot:a});
        }
        break;
      }
    }
  }
  // Anchor rushes in clumps rather than evenly distributed around the edge.
  for(const [x,y,scale] of [
    [1050,275,.94],[1063,264,.67],[1145,269,.7],[1177,266,1.08],[1188,269,.82],
    [1081,400,.81],[1382,250,1.05],[1395,246,.83],[1469,351,.86],[1457,370,.64],
    [2061,1663,.71],[2071,1650,1.04],[2131,1768,.79],[2145,1760,.9],[2229,1760,.69],
    [2357,1633,.9],[2369,1624,.7],[2391,1767,1.02],
  ])m.props.push({kind:'cattail',x,y,scale,rot:0,solid:false});
  return m;
}

function oval(c:Context,x:number,y:number,w:number,h:number,tint:string,angle=0){
  c.beginPath(); c.ellipse(x,y,w,h,angle,0,tau); c.fillStyle=tint; c.fill();
}
function bloom(c:Context,x:number,y:number,r:number,petal:string){
  for(let j=0;j<5;j++){
    const a=j*tau/5;
    oval(c,x+Math.cos(a)*r*.57,y+Math.sin(a)*r*.57,r*.49,r*.33,petal,a);
  }
  oval(c,x,y,r*.39,r*.39,'#e9b558');
  oval(c,x-r*.12,y-r*.12,r*.18,r*.18,'#fff1b2');
}

function hedge(c:Context,cx:number,cy:number,rx:number,ry:number,angle:number,palette:number){
  const [felt,thread,flower]=[
    ['#658c54','#b6ca77','#edb9da'], ['#91a34b','#eddd8b','#fff6cf'], ['#699968','#c3dda0','#ffd4bc'],
  ][palette];
  c.save(); c.translate(cx,cy); c.rotate(angle);
  // Scalloped quilt appliqués. Narrow relief seam, short running stitches.
  c.beginPath();
  for(let j=0;j<=90;j++){
    const a=j*tau/90, k=1+.065*Math.sin(6*a+palette)+.052*Math.cos(9*a);
    c.lineTo(rx*Math.cos(a)*k,ry*Math.sin(a)*k);
  }
  c.closePath(); c.globalAlpha=.43; c.fillStyle=felt; c.fill();
  c.lineWidth=6; c.strokeStyle='#5b824b'; c.globalAlpha=.25; c.stroke();
  c.setLineDash([8,8]); c.lineWidth=2.8; c.strokeStyle=thread; c.globalAlpha=.7; c.stroke();
  for(let j=0;j<25;j++){
    const a=j*2.4+cx*.02, k=.55+.35*Math.abs(Math.sin(j*13+cy));
    const x=rx*Math.cos(a)*k,y=ry*Math.sin(a)*k;
    const r=j%3===0?12:7;
    oval(c,x+4,y+3,r*1.17,r*.48,'#4c784d',-.7);
    oval(c,x-5,y+3,r*.84,r*.4,thread,.72);
    if(j%4===0)bloom(c,x,y-4,r*.86,flower);
  }
  c.restore();
}

function bank(c:Context,pieces:readonly Piece[],pad:number,tint:string){
  c.beginPath();
  for(const {x,y,w,h,r} of pieces){
    if(w && h)c.roundRect(x-w/2-pad,y-h/2-pad,w+2*pad,h+2*pad,pad);
    else {c.moveTo(x+r+pad,y);c.arc(x,y,r+pad,0,tau);}
  }
  c.fillStyle=tint;c.fill();
}

/** Baked before paving, once in each renderer. The trails are decorative,
 * never registered as vehicle roads or used to move a door approach. */
export function paintWetlands(c:Context,m:GameMap){
  c.save();
  for(const [x,y,rx,ry,a,p] of groves)hedge(c,x,y,rx,ry,a,p);
  bank(c,m.water,48,'#79a06988');
  bank(c,m.water,30,'#74956399');
  bank(c,m.water,17,'#dac188ba');
  bank(c,m.water,9,'#b3926dcf');
  c.lineJoin='round'; c.lineCap='round';
  c.beginPath();
  c.moveTo(520,1003); c.bezierCurveTo(540,901,470,824,460,678);
  c.bezierCurveTo(371,310,647,317,832,339);
  c.bezierCurveTo(965,365,1014,202,1159,192); c.quadraticCurveTo(1250,180,1250,243);
  c.moveTo(1250,419); c.quadraticCurveTo(1252,446,1230,469);
  c.moveTo(1231,194); c.bezierCurveTo(1412,229,1727,140,1807,359);
  c.moveTo(2300,1603); c.quadraticCurveTo(2297,1560,2331,1551);
  c.moveTo(2300,1801); c.lineTo(2300,1841);
  for(const [w,color] of [[44,'#99805577'],[38,'#d9ba89'],[28,'#e5cd9f']] as const){
    c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  c.setLineDash([7,13]);c.lineWidth=3;c.strokeStyle='#bc9268';c.stroke();
  // Two little arching herb beds below the sandbags and beside the boat.
  for(const [x,y,a] of [[1102,252,0],[1179,393,-.55],[1363,258,.2],[1458,372,-.7],
    [2173,1770,-.1],[2078,1653,-.55],[2353,1634,-.35],[2396,1771,.4]]){
    for(let i=0;i<9;i++){
      const dx=(i-4)*7,dy=8*Math.sin(i*1.53);
      const px=x+dx*Math.cos(a),py=y+dx*Math.sin(a)+dy;
      oval(c,px,py,9,4,i%2?'#63915c':'#a1b857',i*.9);
      if(i%3===0)bloom(c,px,py-4,7,i===3?'#fff0b5':'#f6c6ce');
    }
  }
  c.restore();
}

export function paintWaterlilies(c:Context){
  c.save(); c.lineWidth=2;
  for(const [x,y,r] of [[1093,319,16],[1149,359,10],[1386,297,14],[1416,348,10],
    [2102,1696,14],[2183,1726,16],[2229,1689,10],[2383,1694,13]]){
    for(const [dx,dy,k] of [[-17,-11,.68],[12,-16,.46],[0,0,1]]){
      const a=(x+dx)*.13;
      oval(c,x+dx,y+dy+3,r*k,r*k*.86,'#316e68',a);
      c.beginPath();c.moveTo(x+dx,y+dy);c.arc(x+dx,y+dy,r*k,a+.3,a+tau-.3);
      c.closePath();c.fillStyle=dx===0?'#97be67':'#70a658';c.fill();
      c.strokeStyle='#cadd88';c.stroke();
    }
    if(r>=13)bloom(c,x+3,y-4,r*.68,'#ffdfdb');
    c.strokeStyle='#b9edd8ab';c.beginPath();c.ellipse(x,y+4,r*1.6,r*1.38,0,.7,2.15);c.stroke();
  }
  c.restore();
}
