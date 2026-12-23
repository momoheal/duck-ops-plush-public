import type { DistrictStamp, RaidDistrict } from './district-contract';

const WARM='district-airbase-warm-bank', COLD='district-airbase-frost-bank', BALANCE='district-airbase-calibrate';

function lane(c:CanvasRenderingContext2D,points:readonly (readonly [number,number])[],w:number,color:string) {
  c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
  c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.stroke();
}
function outline(c:CanvasRenderingContext2D,points:readonly (readonly [number,number])[]) {
  c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();
}
const Apron=[[2670,1050],[2720,1017],[2882,1017],[2906,1064],[3053,1064],[3096,1122],[3096,1554],
 [3038,1614],[2903,1614],[2837,1552],[2704,1552],[2660,1508],[2660,1419],[2626,1405],[2626,1332],[2670,1322]] as const;
const walk=[[2850,1018],[2850,1135],[2818,1170],[2822,1245],[2862,1280],[2967,1280],[2987,1311],[2987,1432],
 [2858,1432],[2815,1380],[2630,1380]] as const;
function paint(c:CanvasRenderingContext2D) {
  c.save();
  outline(c,Apron);c.fillStyle='#4e5758';c.fill();
  c.save();outline(c,Apron);c.clip();
  const dyed=c.createLinearGradient(2690,1100,3100,1600);dyed.addColorStop(0,'#82726a');
  dyed.addColorStop(.43,'#778485');dyed.addColorStop(1,'#567584');
  c.fillStyle=dyed;c.fillRect(2620,1010,485,610);
  for(let y=1012,i=0;y<1630;y+=46,i++){
    lane(c,[[2610,y],[3105,y]],1.4,'#b8c5b55d');
    c.setLineDash([1.5,4]);lane(c,[[2610,y+3],[3105,y+3]],1,'#d2dacc72');c.setLineDash([]);
    for(let x=2640+(i%2)*27;x<3100;x+=70)lane(c,[[x,y+1],[x,y+45]],1,'#27384145');
  }
  for(const [x,y,w,h,base,edge] of [[2683,1060,116,181,'#ba765d','#d6a77c'],[2921,1451,137,127,'#7398aa','#a7c8c9']] as const) {
    c.beginPath();c.roundRect(x,y,w,h,18);c.fillStyle=base;c.fill();c.strokeStyle=edge;c.lineWidth=4;c.stroke();
    c.setLineDash([6,5]);c.beginPath();c.roundRect(x+8,y+8,w-16,h-16,13);c.strokeStyle='#fff0ccac';c.lineWidth=1.2;c.stroke();c.setLineDash([]);
  }
  lane(c,walk,40,'#2c424b80');lane(c,walk,34,'#94a3a468');
  c.setLineDash([12,7]);lane(c,walk,2,'#e6e6c3b8');c.setLineDash([]);
  for(const [x,y,turn] of [[2850,1078,0],[2858,1280,-Math.PI/2],[2987,1367,0],[2917,1432,Math.PI/2],[2680,1380,Math.PI/2]] as const) {
    c.save();c.translate(x,y);c.rotate(turn);
    outline(c,[[-10,-5],[0,6],[10,-5],[10,0],[0,11],[-10,0]]);c.fillStyle='#e9dab0';c.fill();c.restore();
  }
  // A thick cable seam explains why the two distant test wings report to the same island.
  lane(c,[[2780,1144],[2803,1196],[2803,1290],[2891,1300],[2910,1352]],5,'#bd673c');
  lane(c,[[2996,1517],[2920,1452],[2920,1406],[2904,1352]],5,'#80d5d1');
  c.restore();outline(c,Apron);c.strokeStyle='#b9b79a';c.lineWidth=3;c.stroke();
  c.setLineDash([6,6]);outline(c,Apron);c.strokeStyle='#f3e5b3';c.lineWidth=1.2;c.stroke();c.restore();
}
function pipe(s:DistrictStamp,x:number,y:number,u:number,v:number,z:number,d:number,col:string) {
  s('plushPanel',(x+u)/2,(y+v)/2,z,Math.hypot(x-u,y-v)+d,d,d,col,Math.atan2(v-y,u-x));
}
function platform(s:DistrictStamp,x:number,y:number,w:number,d:number,c:string) {
  s('plushBlock',x,y,3,w,6,d,'#3c4c51');s('plushPanel',x,y,7,w-7,4,d-7,c);
  for(const k of [-1,1])for(let i=0;i<6;i++)s('plushPanel',x+(i-2.5)*(w/7),y+k*(d/2-7),10,4,1.6,3,'#dccea1');
}
function hotWing(s:DistrictStamp,ready:boolean) {
  const x=2748,y=1125;
  platform(s,x,y,104,126,'#99745f');
  for(const dy of [-46,46])for(const side of [-1,1]){
    const u=x+side*43,v=y+dy;
    s('plushBlock',u,v,11,13,14,15,'#645041');
    s('plushBlock',u,v,47,9,74,9,'#bd8e6d');
    s('plushBlock',u,v,75,12,8,12,'#edc79b');
  }
  // Open slat roof: the machinery is still legible in top-down view.
  for(const side of [-1,1])pipe(s,x+side*44,y-48,x+side*44,y+48,86,7,'#74493f');
  for(let i=-3;i<=3;i++)s('plushBlock',x+i*13,y-43,86,9,6,29,i%2?'#c57a54':'#e3ad72');
  s('plushRound',x,y-5,34,59,49,62,ready?'#ba643c':'#9c5c48');
  for(let i=-2;i<=2;i++)s('plushPanel',x+i*8,y+19,38,3,26,8,ready?'#ffc65f':'#65483f');
  s('plushRound',x,y-8,66,36,15,32,'#de9a64');
  s('plushBlock',x-29,y+37,21,24,26,26,'#82584a');
  s('plushRound',x-29,y+36,38,15,9,15,ready?'#ffd88f':'#967962');
}
function coldWing(s:DistrictStamp,ready:boolean) {
  const x=2987,y=1515;
  platform(s,x,y,112,101,'#76929e');
  for(const i of [-1,1]){
    s('plushBlock',x+i*45,y+10,48,13,86,22,'#466273');
    s('plushRound',x+i*45,y+10,91,15,16,24,'#dcebf0');
    s('plushBlock',x+i*23,y+13,28,36,43,54,'#426c83');
    s('plushRound',x+i*23,y+13,54,36,34,49,'#96c3cc');
    s('plushPanel',x+i*23,y-11,31,27,7,10,ready?'#beefee':'#587886');
  }
  s('plushBlock',x,y+11,77,105,12,16,'#7396a8');
  for(let i=-2;i<=2;i++)s('plushRound',x+i*16,y+10,86,9,5,10,'#d3eded');
  for(let i=0;i<4;i++)s('plushPanel',x-34+i*22,y-31,12,16,5,9,i%2?'#7598a8':'#b3c9c6');
}
function draw(s:DistrictStamp,state:Parameters<RaidDistrict['draw']>[1]) {
  const hot=state.visited(WARM), cold=state.visited(COLD), done=state.visited(BALANCE);
  hotWing(s,hot);coldWing(s,cold);
  pipe(s,2791,1151,2789,1220,10,5,hot?'#df9761':'#8e6c59');
  pipe(s,2939,1505,2917,1450,9,5,cold?'#a8e9e8':'#69899b');
  const x=2909,y=1340;
  platform(s,x,y,67,70,'#758789');
  s('plushBlock',x,y,29,41,39,48,'#37505b');
  s('plushBlock',x,y-4,66,14,68,14,'#627c78');
  s('plushBlock',x,y-4,96,65,12,22,'#597677');
  for(const i of [-1,1]){
    s('plushBlock',x+i*25,y-4,86,10,18,19,'#83998b');
    s('plushRound',x+i*25,y-5,100,16,12,21,(i<0?hot:cold)?(i<0?'#ffd581':'#aef2ee'):'#a6b0a0');
  }
  s('plushPanel',x,y+11,52,43,6,24,'#253b44');
  s('plushRound',x,y+12,58,14,4,14,done?'#dbf392':'#9b9c7a');
  // A real dial between the two towers, with a readable change even when motion is disabled.
  const a=done?Math.PI*.28:0;
  s('plushRound',x,y-3,79,32,31,10,'#acbd9d');
  s('plushPanel',x,y+3,79,22,4,5,done?'#46644e':'#798466',0,1,a);
  if(!state.quiet)for(const [u,v,start,color] of [[2748,1120,hot,'#ffcf91'],[2987,1518,cold,'#c7edf0']] as const){
    if(start)for(let j=0;j<4;j++){
      const f=(state.t*.60+j*.25)%1;
      s('round',u+(j-1.5)*10,v-4,70+f*23,8-f*2,6-f*2,8-f*2,color,0,(1-f)*.43);
    }
  }
  // Low guide studs, set outside the actual travel corridor so neither arrival is fenced in.
  for(const [a,b,tone] of [[2830,1043,'#f0ce86'],[2874,1043,'#f0ce86'],[2670,1356,'#cfdbc0'],
    [2670,1403,'#cfdbc0'],[3022,1390,'#bee5e4'],[3016,1441,'#bee5e4']] as const){
    s('plushRound',a,b,7,11,12,11,'#405a63');s('plushRound',a,b,14,13,5,13,tone);
  }
}

export const finaleDistricts: readonly RaidDistrict[] = [{
  mapId:'airbase',id:'twin-climate-service-apron',x:2864,y:1320,margin:357,entry:[2850,1030],
  blockers:[{x:2697,y:1072,w:100,h:104},{x:2930,y:1470,w:112,h:89},{x:2882,y:1312,w:55,h:57}],
  points:[
    {id:WARM,x:2828,y:1150,kind:'warm',flavorOnly:true,effect:{x:2748,y:1125,z:56},
     labelZH:'给暖区试车架送热',labelEN:'Feed heat to the west test rig',
     linesZH:['西侧上温。沿黄线往下，从东南支路进冷区，不必回头。'],
     linesEN:['West rig is hot. Follow the marked lane to the south-east cold bay.'],compactEN:'Heat on. Follow the lane to the cold bay.'},
    {id:COLD,x:2987,y:1436,kind:'signal',flavorOnly:true,requiresVisit:WARM,effect:{x:2987,y:1515,z:52},
     labelZH:'打开冷区压缩机',labelEN:'Start the frost compressors',lockedZH:'西边热试架还没送热。',lockedEN:'Feed heat to the west rig first.',
     linesZH:['冷区也到位了。回到中间那根双灯校准柱，从南边操作。'],
     linesEN:['Cold bay ready. Approach the twin-light calibration column from the south.'],compactEN:'Cold ready. Use the central column.'},
    {id:BALANCE,x:2897,y:1392,kind:'signal',flavorOnly:true,requiresVisit:COLD,effect:{x:2909,y:1340,z:92},
     labelZH:'给冷热两翼做平衡校验',labelEN:'Balance the hot and cold feeds',
     lockedZH:'两翼都要到位才能校准。',lockedEN:'Both bays must be running first.',
     linesZH:['中间的指针稳住了。西侧横向出口可以直接离开，不用走回北边。'],
     linesEN:['The needle has settled. Take the west cross-exit instead of doubling back.'],compactEN:'Balanced. Exit by the west lane.'},
  ],
  test:[{key:'s',target:1152},{key:'a',target:2828},{interact:WARM},{key:'s',target:1280},
    {key:'d',target:2987},{key:'s',target:1435},{interact:COLD},{key:'a',target:2897},
    {key:'w',target:1395},{interact:BALANCE},{key:'a',target:2635}],
  paint,draw
}];

