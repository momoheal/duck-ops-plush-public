import type { DistrictStamp, DistrictState, RaidDistrict } from './district-contract';

const TAU=Math.PI*2;
const CREAM='#ffe4a7', THREAD='#ffefcc', GOLD='#e9ac53', INDIGO='#253754', TEAL='#4a9182', PINK='#c45f64', OAK='#855848', CORD='#4c3648';

const layout={
  bedroom:{x:1802,y:965,rx:176,ry:124, bench:[1587,1045], signal:[1980,875]},
  town:{x:1998,y:2000, press:[1898,1962], belt:[1999,1964], rack:[2180,2022]},
} as const;
const toyWind='district-bedroom-rail-wind', toyGo='district-bedroom-rail-go';
const postSort='district-island-parcel-sort', postGo='district-island-parcel-send';

function traceRound(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){
  c.beginPath(); c.roundRect(x,y,w,h,r);
}
function paintToy(c:CanvasRenderingContext2D){
  const {x,y,rx,ry}=layout.bedroom;
  const steps=256;
  // Same ellipse and tangent as the locomotive. Offsets follow the normal,
  // so rail spacing stays aligned with the wheel centers through the curves.
  const path=Array.from({length:steps+1},(_,i)=>{
    const a=i/steps*TAU,cos=Math.cos(a),sin=Math.sin(a);
    const speed=Math.hypot(ry*cos,rx*sin);
    return {x:x+rx*cos,y:y+ry*sin,nx:ry*cos/speed,ny:rx*sin/speed};
  });
  const span=[0];
  for(let i=1;i<=steps;i++)span.push(span[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y));
  const length=span[steps];
  function point(d:number){
    let i=1;
    while(i<steps&&span[i]<d)i++;
    const a=path[i-1],b=path[i],t=(d-span[i-1])/(span[i]-span[i-1]);
    return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,nx:a.nx+(b.nx-a.nx)*t,ny:a.ny+(b.ny-a.ny)*t};
  }
  function rail(side:number,start:number,end:number,dy:number){
    c.beginPath();
    const a=point(start),b=point(end);
    c.moveTo(a.x+a.nx*side,a.y+a.ny*side+dy);
    for(let i=1;i<steps;i++)if(span[i]>start&&span[i]<end){
      const p=path[i];c.lineTo(p.x+p.nx*side,p.y+p.ny*side+dy);
    }
    c.lineTo(b.x+b.nx*side,b.y+b.ny*side+dy);
  }
  c.save();
  // Each rounded sleeper casts its own contact shadow. There is no filled
  // base beneath or inside the railway: the original room floor remains visible.
  for(let i=0;i<56;i++){
    const p=point((i+.5)*length/56);
    c.save();
    c.translate(p.x,p.y+1);
    c.rotate(Math.atan2(p.ny,p.nx));
    traceRound(c,-16,-2,32,8,2.8); c.fillStyle='#37211966'; c.fill();
    traceRound(c,-16,-4,32,7,2.6); c.fillStyle='#795044'; c.fill();
    traceRound(c,-15,-4,30,5.2,2.2); c.fillStyle=i%4===0?'#cea778':'#b98862'; c.fill();
    c.restore();
  }
  for(const side of [-10,10]){
    c.lineCap='round';
    rail(side,0,length,1.3); c.lineWidth=6.6; c.strokeStyle='#49312b84';c.stroke();
    for(let i=0;i<8;i++){
      const a=i*length/8+.7,b=(i+1)*length/8-.7;
      c.lineCap='butt';
      rail(side,a,b,.55); c.lineWidth=5.1; c.strokeStyle='#88583f';c.stroke();
      rail(side,a,b,-.40); c.lineWidth=3.5; c.strokeStyle='#e1b783';c.stroke();
      rail(side,a,b,-1.05); c.lineWidth=.9; c.strokeStyle='#f4d5a2';c.stroke();
    }
  }
  c.restore();
}
function local(s:DistrictStamp,x:number,y:number,a:number):DistrictStamp{
  const co=Math.cos(a),si=Math.sin(a);
  return (kind,u,v,z,w,h,d,color,yaw=0,alpha=1,pitch=0,roll=0)=>s(kind,x+u*co-v*si,y+u*si+v*co,z,w,h,d,color,yaw+a,alpha,pitch,roll);
}
function bench(s:DistrictStamp,u:number,v:number,w:number,d:number,col:string){
  for(const x of [-w*.42,w*.42])for(const y of [-d*.31,d*.31]){
    s('plushBlock',u+x,v+y,13,8,26,9,OAK);
    s('plushBlock',u+x,v+y,3,11,6,12,CORD);
  }
  s('plushBlock',u,v,25,w+5,9,d+4,'#442a3b');
  s('plushPanel',u,v,29,w+5,7,d+4,col);
  s('plushPanel',u,v-d*.46,34,w+3,7,4,CREAM);
  s('plushPanel',u,v+d*.46,29,w+3,4,4,GOLD);
}
function bobbin(s:DistrictStamp,x:number,y:number,z:number,d:number,c:string){
  s('drum',x,y,z,d*.73,d*.93,d*.73,c);
  for(const dz of [-d*.44,d*.44])s('plushRound',x,y,z+dz,d,3.5,d,CREAM);
  s('drum',x,y,z+d*.48,d*.30,2,d*.30,OAK);
}
function locomotive(raw:DistrictStamp,x:number,y:number,yaw:number){
  const s=local(raw,x,y,yaw);
  s('plushRound',1,1,1,50,1.5,29,'#52364c',0,.5);
  for(const u of [-13,5,18])for(const v of [-10,10]){
    s('horizontalDrum',u,v,7,12,12,5.5,INDIGO);
    s('horizontalDrum',u,v*1.22,7,6,6,3,GOLD);
  }
  s('plushPanel',1,0,12,45,5,22,'#ab5a55');
  s('plushBlock',-11,0,24,14,21,20,PINK);
  s('plushPanel',-11,0,35,19,4,23,TEAL);
  for(const v of [-10,10])s('plushBlock',-10,v,25,8,8,3,INDIGO);
  s('horizontalDrum',7,0,24,18,18,29,'#ca7569',Math.PI/2);
  s('horizontalDrum',19,0,24,15,15,6,'#e8c39b',Math.PI/2);
  s('drum',17,0,30,7,8,7,CORD);
  s('plushRound',17,0,35,10,3.8,10,GOLD);
  s('plushRound',22,-3,24,5,6,5,THREAD);
  s('plushPanel',24,0,13,8,4,20,CREAM);
}
function wagon(raw:DistrictStamp,x:number,y:number,yaw:number){
  const s=local(raw,x,y,yaw);
  s('plushRound',0,0,1,35,1.5,25,'#52364c',0,.50);
  for(const u of [-9,9])for(const v of [-9,9])s('horizontalDrum',u,v,6,10,10,5,INDIGO);
  s('plushPanel',0,0,10,33,5,20,PINK);
  s('plushBlock',0,0,16,28,9,19,TEAL);
  s('plushPanel',0,0,20,29,4,20,CREAM);
  s('plushPanel',-4,0,24,12,9,11,'#dc7a72');
  s('plushPanel',-4,0,29,2.3,1.8,12,THREAD);
  s('plushRound',8,1,25,12,12,12,'#efe092');
}
let toyStart:number|undefined;
function drawToy(s:DistrictStamp,state:DistrictState){
  const {x,y,rx,ry,bench:[bx,by],signal:[sx,sy]}=layout.bedroom;
  const wind=state.reaction?.id===toyWind?state.reaction.age:undefined;
  const wound=state.visited(toyWind)||wind!==undefined;
  const launching=state.reaction?.id===toyGo?state.reaction.age:undefined;
  const running=state.visited(toyGo)||launching!==undefined;
  // Continue from the activation frame, but reset when a fresh raid has no visits.
  if (!running) toyStart=undefined;
  else if(toyStart===undefined||state.t<toyStart) toyStart=state.t;
  const moving=running&&!state.quiet?Math.max(0,state.t-(toyStart??state.t)):0;
  // Low station edge outside the loop. The open track runs past its platform.
  const stationX=1805,stationY=811;
  s('plushBlock',stationX,stationY,4,58,8,18,'#725356');
  s('plushPanel',stationX,stationY,9,59,4,19,'#c69b75');
  s('plushPanel',stationX,stationY+9,11,60,3,3,'#efc994');
  for(const dx of [-19,0,19])s('plushPanel',stationX+dx,stationY,11,2,1,15,'#966859');
  s('plushPanel',stationX+5,stationY-3,15,28,5,9,'#64867a');
  for(const dx of [-7,17])s('plushBlock',stationX+dx,stationY-3,11,3,7,6,'#805e52');
  s('plushRound',stationX-20,stationY,14,10,9,10,'#be7b76');
  // The separate western wind-up shed has an elevated awning and spares.
  bench(s,bx,by,86,42,'#cc996d');
  for(const dx of [-39,39]){
    s('plushBlock',bx+dx,by-12,39,8,69,8,OAK);
    s('plushRound',bx+dx,by-13,71,10,9,11,CREAM);
  }
  s('gable',bx,by-15,76,91,17,42,'#9a6168');
  s('plushPanel',bx,by+6,71,93,7,7,'#e6b987');
  for(let i=-2;i<=2;i++)s('plushRound',bx+i*17,by+10,68,19,7,8,i%2?'#aa6e70':'#f0cfa7');
  for(const [dx,dy,col] of [[-25,-28,'#bd617a'],[3,-32,TEAL],[28,-29,'#e2a564']] as const)
    s('plushBlock',bx+dx,by+dy,8,17,16,18,col);
  // Track-side waiting benches and a loading platform do not interrupt floor travel.
  // Orient the whole bench along the tangent, with its back outside the loop.
  const benchAngle=Math.atan2(layout.bedroom.ry*Math.cos(-.83755),-layout.bedroom.rx*Math.sin(-.83755));
  const waitingBench=local(s,1937,846,benchAngle);
  for(const dx of [-15,15])waitingBench('plushBlock',dx,0,7,7,14,20,OAK);
  waitingBench('plushPanel',0,0,14,43,5,16,'#edb97f');
  for(const dx of [-15,15])waitingBench('plushBlock',dx,-6.5,18,4,10,4,OAK);
  waitingBench('plushPanel',0,-7,25,43,14,4,'#9d695d');
  s('plushBlock',1930,1094,11,43,22,31,'#4c6885');
  s('plushPanel',1930,1094,24,46,5,34,CREAM);
  s('plushRound',1930,1094,26,29,6,22,'#aa7965');
  s('plushPanel',1930,1091,30,22,7,14,'#e5c59e');
  s('plushPanel',1930,1091,35,4,2,15,'#b65d62');
  local(s,bx-21,by-6,.14)('plushPanel',0,0,36,35,2.8,23,TEAL);
  s('plushPanel',bx-24,by-3,39,21,2,6,CREAM,-.17);
  bobbin(s,bx+27,by+8,43,15,'#d27371');
  s('plushPanel',bx+34,by-14,37,14,3,10,INDIGO);
  const a=wound?(wind!==undefined&&!state.quiet?Math.min(6,wind*14):.16):-.64;
  local(s,bx+2,by-8,a)('plushPanel',9,0,47,26,5,6,GOLD);
  s('drum',bx+2,by-8,40,15,13,15,OAK);
  s('plushRound',bx+2+18*Math.cos(a),by-8+18*Math.sin(a),49,8,8,8,GOLD);
  s('plushBlock',sx,sy,10,23,20,23,INDIGO);
  s('plushPanel',sx,sy,21,27,5,27,'#9b6d69');
  s('plushBlock',sx,sy,40,7,32,7,'#ba865d');
  s('plushRound',sx,sy,56,17,17,13,CORD);
  s('plushRound',sx,sy+4,57,10,10,9,running?'#92d498':wound?'#f8c06d':'#b74b57');
  s('plushPanel',sx,sy+2,67,19,5,14,CREAM);
  function at(q:number){return [x+Math.cos(q)*rx,y+Math.sin(q)*ry,Math.atan2(ry*Math.cos(q),-rx*Math.sin(q))] as const;}
  const p=.53+moving*.59;
  locomotive(s,...at(p));
  wagon(s,...at(p-.30));
}
function envelope(c:CanvasRenderingContext2D,x:number,y:number,c0:string){
  traceRound(c,x-12,y-8,24,16,3);
  c.fillStyle=c0;c.fill();c.lineWidth=1.5;c.strokeStyle='#8e6872';c.stroke();
  c.beginPath();c.moveTo(x-11,y-7);c.lineTo(x,y+1);c.lineTo(x+11,y-7);c.stroke();
  c.fillStyle='#bd616c';c.beginPath();c.arc(x,y,2.7,0,TAU);c.fill();
}
function paintTown(c:CanvasRenderingContext2D){
  c.save();
  // Long station apron made of planks, tied to the existing building edge.
  c.beginPath();c.moveTo(1745,1948);c.lineTo(2229,1948);c.lineTo(2252,1971);
  c.lineTo(2252,2031);c.lineTo(2212,2043);c.lineTo(1862,2043);c.lineTo(1837,2005);c.lineTo(1745,2005);c.closePath();
  c.fillStyle='#a77654';c.fill();c.strokeStyle='#7a5945';c.lineWidth=4;c.stroke();c.clip();
  for(let i=0;i<8;i++){
    const y=1947+i*12;
    c.fillStyle=['#c89467','#af805b','#d4a77b'][i%3];c.fillRect(1737,y,520,11);
    c.lineWidth=.9;c.strokeStyle='#f3d7a78e';c.beginPath();c.moveTo(1739,y+2);c.lineTo(2251,y+2);c.stroke();
    for(let j=0;j<11;j++){
      const x=1723+j*53+(i%2)*24;c.fillStyle='#78533c';c.fillRect(x,y+2,1.5,7);
    }
  }
  c.strokeStyle='#edce93';c.lineWidth=3;c.setLineDash([12,5]);c.beginPath();c.moveTo(1859,2030);c.lineTo(2227,2030);c.stroke();c.setLineDash([]);
  envelope(c,1877,2017,'#f5d8aa');envelope(c,2210,2017,'#f5d8aa');
  c.restore();
}
function parcel(raw:DistrictStamp,x:number,y:number,z:number,w:number,c:string,a:number,sealed:boolean){
  const s=local(raw,x,y,a);
  s('plushBlock',0,0,z,w,w*.54,w*.71,c);
  s('plushPanel',0,0,z+w*.28,w+1,2.5,w*.72,'#d69c6d');
  s('plushPanel',0,0,z+w*.34,3.5,1.7,w*.74,THREAD);
  s('plushPanel',w*.25,-w*.16,z+w*.34,w*.37,2,w*.23,CREAM);
  s('plushRound',w*.32,-w*.19,z+w*.40,3,2,3,sealed?'#72a285':'#b6545d');
}
function drawTown(s:DistrictStamp,state:DistrictState){
  const {press:[px,py],belt:[bx,by],rack:[rx,ry]}=layout.town;
  const sortAge=state.reaction?.id===postSort?state.reaction.age:undefined;
  const sendAge=state.reaction?.id===postGo?state.reaction.age:undefined;
  const sorted=state.visited(postSort)||sortAge!==undefined;
  const sent=state.visited(postGo)||sendAge!==undefined;
  // Station canopy is broken into bays to preserve readable, real walk-under gaps.
  for(const [x,y] of [[1810,1950],[1930,1928],[2151,1939],[2222,1966]] as const){
    s('plushBlock',x,y,30,10,61,11,'#365e59');
    s('plushBlock',x,y,4,15,8,16,'#7e614e');
    s('plushRound',x,y,60,15,8,15,CREAM);
  }
  for(const [x,y,w] of [[1870,1938,133],[2187,1949,88]] as const){
    s('plushPanel',x,y,62,w,9,35,'#30665f');
    s('plushPanel',x,y+15,65,w+3,7,6,CREAM);
    s('gable',x,y,75,w+8,24,40,'#4a887e');
    for(const dx of [-w*.36,-w*.12,w*.12,w*.36])s('plushPanel',x+dx,y+19,55,4,10,4,'#dcab70');
    s('plushRound',x,y+19,57,9,12,8,'#fbe1a6');
  }
  // Passenger bench and baggage cages shape the public and working edges.
  for(const [x,y] of [[1790,1967],[2227,1991]] as const){
    for(const dx of [-16,16])s('plushBlock',x+dx,y,8,8,16,18,CORD);
    s('plushPanel',x,y,16,47,5,19,'#e0aa71');
    s('plushPanel',x,y-7,27,46,18,5,'#7b553d');
  }
  for(const [dx,dy,col] of [[3,-9,'#bc8274'],[-18,-7,'#cfab72'],[18,-5,'#7e9b8e']] as const)
    parcel(s,2160+dx,1950+dy,8,17,col,-.14,true);
  bench(s,px,py,61,36,'#bf875f');
  // Cloth tabletop, packets and a hand stamp. The seal changes on sorting.
  s('plushPanel',px-11,py+4,34,27,3.2,22,'#6a9f96');
  parcel(s,px-11,py+3,39,19,'#d59a7c',.09,sorted);
  s('plushPanel',px+14,py-4,35,24,4.4,20,CORD);
  const press=sortAge!==undefined&&!state.quiet?Math.sin(Math.min(1,sortAge*4)*Math.PI)*9:0;
  s('plushBlock',px+14,py-4,44-press,10,16,10,'#855e50');
  s('plushRound',px+14,py-4,56-press,16,11,15,PINK);
  s('plushBlock',px-21,py-12,48,5,25,4,INDIGO);
  s('plushPanel',px-16,py-12,60,17,9,4,'#e0a75e');
  s('plushPanel',px-15,py-14,60,10,3,1.5,THREAD);
  // Low rollers between the station workbench and the track-side trolley.
  for(const u of [-42,42])s('plushBlock',bx+u,by,11,14,23,27,OAK);
  s('plushPanel',bx,by,24,114,6,30,CORD);
  s('plushPanel',bx,by,28,112,4,27,'#779c8f');
  for(const d of [-12,12])s('plushPanel',bx,by+d,30,114,4,3,CREAM);
  for(let i=-4;i<=4;i++)s('plushPanel',bx+i*12,by,30,5,3,19,i%3===0?'#dfaa73':'#ad806b');
  if(sorted&&!sent){
    const a=sortAge!==undefined&&!state.quiet?Math.min(.95,sortAge*1.22):.95;
    parcel(s,bx-49+86*a,by,38,20,'#dfab79',0,true);
  }
  for(const dx of [-17,17]){
    s('horizontalDrum',rx+dx,ry+11,7,13,10,13,INDIGO);
    s('horizontalDrum',rx+dx,ry+13,7,5.7,10,5.7,GOLD);
  }
  s('plushPanel',rx,ry,13,54,7,29,CORD);
  s('plushPanel',rx,ry,17,49,5,27,TEAL);
  for(const dx of [-18,18])s('plushBlock',rx+dx,ry,28,8,22,25,CREAM);
  s('plushPanel',rx,ry-12,38,47,5,7,'#e1bd8f');
  if(sent){
    const k=sendAge!==undefined&&!state.quiet?Math.min(1,sendAge*3):1;
    parcel(s,bx+38+(rx-bx-38)*k,by+(ry-by)*k,38+5*Math.sin(k*Math.PI),25,'#deb085',.1,true);
  } else parcel(s,rx+9,ry-4,24,16,'#c59076',-.22,false);
  s('plushPanel',rx+30,ry+3,3,22,6,20,CORD);
  s('plushBlock',rx+30,ry+3,31,7,58,7,OAK);
  s('plushRound',rx+30,ry+3,60,21,23,16,INDIGO);
  s('plushRound',rx+30,ry+10,60,12,12,8,sent?'#a9dc95':sorted?'#ffd27e':'#b95764');
  s('plushPanel',rx+30,ry+7,73,24,5,20,CREAM);
}
export const cozyDistricts:readonly RaidDistrict[]=[
  {
    mapId:'bedroom',id:'toy-rail-workbench',x:1750,y:957,margin:329,
    entry:[1508,1092],
    test:[{key:'d',target:1567},{interact:toyWind},{key:'s',target:1123},
      {key:'d',target:1768},{key:'w',target:955},{key:'d',target:1934},
      {key:'w',target:904},{interact:toyGo},{key:'a',target:1855},
      {key:'w',target:786},{key:'d',target:1956}],
    blockers:[{x:1546,y:1029,w:82,h:39},{x:1776,y:802,w:58,h:18},{x:1968,y:865,w:21,h:20},{x:1908,y:1081,w:42,h:26}],
    points:[
      {id:toyWind,x:1575,y:1090,kind:'crank',flavorOnly:true,effect:{x:1587,y:1038,z:51},
        labelZH:'给玩具火车上发条',labelEN:'Wind the toy train',
        linesZH:['发条满了。东边的小红灯还得拨绿，列车才能过站。','慢一点，发条还有劲呢。'],
        linesEN:['Wound up. Flip the red signal on the east side to let the train through.','Easy. There’s still some wind in it.'],
        compactZH:'发条上好了，去东边切换信号灯。',compactEN:'Wound up. Switch the signal on the east side.'},
      {id:toyGo,x:1952,y:899,kind:'signal',flavorOnly:true,requiresVisit:toyWind,effect:{x:1980,y:875,z:59},
        labelZH:'放行玩具列车',labelEN:'Release the toy train',
        lockedZH:'信号空亮也没用。先去西南边棚下给列车上发条。',lockedEN:'A green light won’t wind the spring. Try the shed to the southwest.',
        linesZH:['绿灯，小车开动了！它沿床边送一份小礼物。','嘘，这班车是轻手轻脚的。'],
        linesEN:['Green light. The little train is off with a present for the bed.','Shh. This is the tiptoe express.'],
        compactZH:'绿灯亮了，玩具列车开始绕行。',compactEN:'Green light. The toy train is rolling.'},
    ],
    paint:paintToy,draw:drawToy,
  },
  {
    mapId:'island',id:'station-parcel-platform',x:layout.town.x,y:layout.town.y,margin:336,
    entry:[1768,1977],
    test:[{key:'s',target:2086},{key:'d',target:1882},{key:'w',target:2021},{interact:postSort},
      {key:'d',target:1983},{key:'s',target:2057},{key:'d',target:2180},{interact:postGo},
      {key:'d',target:2240},{key:'w',target:1933}],
    blockers:[{x:1870,y:1947,w:57,h:29},{x:1947,y:1952,w:103,h:22},{x:2156,y:2011,w:52,h:21}],
    points:[
      {id:postSort,x:1893,y:2014,kind:'stamp',flavorOnly:true,effect:{x:1912,y:1958,z:53},
        labelZH:'给站台包裹盖戳分拣',labelEN:'Stamp and sort the parcels',
        linesZH:['这只是寄给南站的。盖上车站戳，它就能滑到装货车那边。','车票和包裹都怕坐错车。'],
        linesEN:['This one is for South Station. The postmark sends it down the sorting belt.','Parcels hate the wrong train as much as passengers do.'],
        compactZH:'包裹盖好戳，去东头装上月台小车。',compactEN:'Stamped. Load it onto the east trolley.'},
      {id:postGo,x:2180,y:2050,kind:'signal',flavorOnly:true,requiresVisit:postSort,effect:{x:2210,y:2025,z:61},
        labelZH:'把盖戳包裹装到车上',labelEN:'Load the stamped parcel',
        lockedZH:'这托车只收盖戳的包裹。到西边分拣台盖戳。',lockedEN:'The trolley only takes stamped parcels. Use the sorting bench to the west.',
        linesZH:['绿灯亮了，包裹已经装车。下一站，南站！','小小一件，也有人等它到站。'],
        linesEN:['Green signal. The parcel is on the trolley. Next stop, South Station!','Even a little parcel has someone waiting for it.'],
        compactZH:'包裹装上车，发车灯亮绿。',compactEN:'Parcel loaded. The signal is green.'},
    ],
    paint:paintTown,draw:drawTown,
  },
];

