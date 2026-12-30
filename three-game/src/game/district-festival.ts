/** Two authored, optional districts. All footprints and cue points are world-space.
 * Isolated from rescue, economy, cache progression, the Moonstitch arena and rose-memory. */
import type { RaidDistrict, DistrictStamp, DistrictState } from './district-contract';

const parkLight = 'district-playland-footlights';
const parkShow = 'district-playland-marionette';
const nurseryWater = 'district-hatchery-sluice';
const nurseryBloom = 'district-hatchery-first-bloom';
const tau = 2 * Math.PI;
const cream='#f6ddb1', brass='#dbac5d', oak='#8b6750', ink='#4c424f';

function ribbon(c:CanvasRenderingContext2D,path:readonly (readonly [number,number])[],w:number,shade:string,piping:string) {
  c.save();c.lineJoin='round';c.lineCap='round';
  for(const [thick,color,dash] of [[w+4,'#493c3b48',false],[w,shade,false],[2,piping,true]] as const){
    c.strokeStyle=color;c.lineWidth=thick;c.setLineDash(dash?[3.5,6]:[]);
    c.beginPath();c.moveTo(path[0][0],path[0][1]);for(const [x,y] of path.slice(1))c.lineTo(x,y);c.stroke();
  }
  c.restore();
}
function flower(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string,core:string,petals=5) {
  c.save();c.translate(x,y);c.fillStyle=color;
  for(let i=0;i<petals;i++){
    c.rotate(tau/petals);c.beginPath();c.ellipse(r*.56,0,r*.63,r*.36,0,0,tau);c.fill();
  }
  c.beginPath();c.arc(0,0,r*.31,0,tau);c.fillStyle=core;c.fill();c.restore();
}
function star(s:DistrictStamp,x:number,y:number,z:number,r:number,col:string,turn=0) {
  for(let i=0;i<5;i++){
    const a=i*tau/5+turn;
    s('plushPanel',x+Math.cos(a)*r*.44,y+Math.sin(a)*r*.44,z,r*1.18,2.7,r*.28,col,a);
  }
  s('distantRound',x,y,z,r*.83,2.8,r*.83,col);
}
function band(s:DistrictStamp,x:number,y:number,z:number,w:number,d:number,col:string,count=8) {
  s('plushPanel',x,y,z,w,4,d,col);
  for(let i=0;i<count;i++)s('distantRound',x-w/2+(i+.5)*w/count,y+d*.37,z+2,3.8,1.6,1.5,cream,-.3);
}
function attention(state:DistrictState,id:string) {
  return state.reaction?.id===id || state.visited(id);
}
function propTable(s:DistrictStamp,x:number,y:number,w:number,d:number,body:string,cloth:string) {
  for(const dx of [-1,1])for(const dy of [-1,1])s('plushBlock',x+dx*(w*.39),y+dy*d*.35,11,9,22,9,body);
  s('plushBlock',x,y,25,w,8,d,body);band(s,x,y,30,w*.94,d*.92,cloth,6);
}
function lantern(s:DistrictStamp,x:number,y:number,lit:boolean) {
  s('plushRound',x,y,4,19,7,19,oak);s('plushBlock',x,y,19,6,31,6,ink);
  s('plushRound',x,y,36,16,16,16,lit?'#ffe8a0':'#af947e');s('plushPanel',x,y,43,17,5,17,ink);
  s('distantRound',x,y+6,38,5,4,3,lit?'#fffdea':brass);
}
function thread(s:DistrictStamp,ax:number,ay:number,az:number,bx:number,by:number,bz:number,col:string,d=1.6) {
  const dx=bx-ax,dy=by-ay,dz=bz-az;
  s('plushPanel',(ax+bx)/2,(ay+by)/2,(az+bz)/2,Math.hypot(dx,dy,dz),d,d,col,Math.atan2(dy,dx),1,-Math.atan2(dz,Math.hypot(dx,dy)));
}
function feltDuck(s:DistrictStamp,x:number,y:number,z:number,tint:string,hat:string,t:number) {
  s('plushRound',x,y,z+6,27,19,23,tint);
  s('plushRound',x,y+4,z+18,21,19,19,tint);
  s('plushRound',x,y+13,z+16,13,7,9,'#eb9a4c');
  for(const side of [-1,1]){
    s('distantRound',x+side*4.7,y+10.7,z+21,3.1,4,3.3,'#392f42');
    s('plushRound',x+side*(10+t),y+side*t,z+8,8,10,13,side===-1?tint:'#f8c68b');
    s('plushRound',x+side*7,y+5,z-2,8,4.5,10,'#e9a154');
  }
  s('plushRound',x,y+2,z+27,22,8,19,hat);
  s('distantRound',x,y+2,z+32,8.5,7.5,7.5,cream);
  thread(s,x-7,y,z+8,x-8,y-5,z+64,'#b4a4c5');
  thread(s,x+7,y,z+8,x+8,y-5,z+64,'#b4a4c5');
}
function paintPark(c:CanvasRenderingContext2D) {
  c.save();
  // Let the original dawn-park turf show through to the edge. This is a
  // slight foot-worn grass hint below the stage, not a separate colored pad.
  const y=1595,x=3778;
  c.save();c.translate(x,y);c.scale(226,151);
  const grd=c.createRadialGradient(0,0,.08,0,0,1);
  grd.addColorStop(0,'rgba(220,195,142,.26)');grd.addColorStop(.61,'rgba(195,181,124,.13)');grd.addColorStop(1,'rgba(195,181,124,0)');
  c.fillStyle=grd;c.fillRect(-1,-1,2,2);c.restore();
  for(let row=0;row<3;row++){
    const r=136+row*32;
    c.beginPath();c.ellipse(x,1575,r,r*.62,0,.2,Math.PI-.2);
    c.strokeStyle=['#c4a29090','#d3b19280','#d4bc8a65'][row];c.lineWidth=14;c.stroke();
    c.setLineDash([4,7]);c.strokeStyle='#e6cfa89c';c.lineWidth=1.7;c.stroke();c.setLineDash([]);
  }
  ribbon(c,[[3568,1468],[3574,1550],[3584,1601],[3694,1596],[3783,1596],[3875,1596],[3948,1599]],62,'#d6ba8e','#f5e0acaf');
  ribbon(c,[[3862,1368],[3914,1396],[3955,1457],[3956,1550],[3951,1599]],41,'#d6ba8e','#f5e0acaf');
  // Apron and footlight inlay are the only swathes of purple fabric.
  c.fillStyle='#ad8191';c.beginPath();c.ellipse(3781,1562,106,24,0,0,tau);c.fill();
  for(const [u,v,r] of [[3682,1670,12],[3732,1704,15],[3812,1711,17],[3905,1687,14],[3958,1655,9],[3608,1462,11]]) {
    flower(c,u,v,r,'#c78cacac','#eec777',6);
  }
  c.restore();
}
function drawPark(s:DistrictStamp,state:DistrictState) {
  const lit=attention(state,parkLight), played=attention(state,parkShow);
  const move=!state.quiet&&played ? state.t : 0;
  // True stage volume, but the south front remains open to watch without crossing the riser.
  s('plushBlock',3783,1485,10,186,20,124,'#554463');
  band(s,3783,1486,23,178,116,'#aa766d',15);
  for(let i=0;i<9;i++)s('plushPanel',3710+i*18.2,1486,26,1.5,1,108,'#755b72');
  s('plushBlock',3783,1435,54,184,75,13,'#553752');
  for(let i=0;i<10;i++)s('plushPanel',3704+i*17.4,1443,52,13,68,4,i%2?'#79629b':'#65538c');
  for(const side of [-1,1]){
    s('plushBlock',3783+side*87,1481,63,13,102,16,'#8a555e');
    s('plushBlock',3783+side*87,1451,64,12,100,13,'#64486a');
    s('plushRound',3783+side*87,1481,110,20,16,23,brass);
    for(let k=0;k<6;k++)s('distantRound',3783+side*87,1489,40+k*10,5,3,3,cream);
    s('plushPanel',3783+side*72,1524,34,29,12,25,'#bf8b71',side*.12);
  }
  s('plushBlock',3783,1477,105,186,13,17,'#6d435f');
  band(s,3783,1484,113,186,19,'#c36679',16);
  for(let i=0;i<9;i++)s('plushRound',3710+i*18.3,1491,101,17,15,10,i%2?'#cf7c88':'#a95773');
  s('plushRound',3783,1491,116,47,29,12,'#744a71');
  s('plushRound',3783,1497,118,30,20,6,lit?'#ffbb7d':'#c19672');
  for(let i=0;i<5;i++)s('distantRound',3771+i*6,1501,118,4,4,2,i%2?'#a86576':'#fff0bc');
  for(const side of [-1,1])for(let f=0;f<(played?3:7);f++){
    const x=3783+side*(played ? 67+f*5.7 : 8+f*11.2);
    s('plushRound',x,1500,66+Math.cos(f*.8)*2,played?12:16,64-f*.9,11,
      f%2===0?'#ad5874':'#d07788',side*.03);
    s('plushRound',x,1504,35,12,6,5,'#e7ad8f');
    if(played&&f===1)s('plushRound',x,1504,59,14,5,5,brass);
  }
  for(const side of [-1,1]) {
    const b=3783+side*48;
    s('plushBlock',b,1531,29,26,7,14,'#44384e');
    for(let j=0;j<3;j++)s('distantRound',b+(j-1)*7.1,1533,34,5.6,5,4,
      lit ? (j%2?'#f6a2a2':'#fff1a8') : '#957987');
  }
  // Lights stay on. Pulling the marionette lever opens the curtains and starts the duo.
  if(played) {
    feltDuck(s,3754,1471,35+Math.sin(move*2.7)*4,'#e7af64','#537c8b',Math.sin(move*3)*1.9);
    feltDuck(s,3815,1475,33+Math.sin(move*2.7+1.75)*4,'#df97a1','#624d84',-Math.sin(move*3)*1.9);
    star(s,3783,1532,41,18,'#f4c977',move*.24);
  }
  // Stone bases, railings and seating enclose a real low, open amphitheatre.
  for(const [j,[cx,cy,rad,count]] of [[0,[3783,1575,148,7]],[1,[3783,1575,183,9]],[2,[3783,1575,216,9]]] as const){
    for(let k=0;k<count;k++){
      const a=.39+(Math.PI-.78)*(k+.5)/count, x=cx+Math.cos(a)*rad,y=cy+Math.sin(a)*rad*.70;
      s('plushBlock',x,y,5,27,10,16,j===0?'#b38f75':'#9d866f',a+Math.PI/2);
      s('plushPanel',x,y,11+j,26,5,15,k%2?'#b77787':'#c49193',a+Math.PI/2);
    }
  }
  for(const [x,y] of [[3549,1518],[3649,1468],[3608,1667],[3645,1708],[3916,1681],[3977,1618]] as const){
    s('plushRound',x,y,4,33,7,25,'#9ba16d');
    for(let i=0;i<3;i++)s('distantRound',x+(i-1)*10,y+Math.cos(i)*5,11+2*Math.sin(i),17,13,15,i%2?'#83a161':'#739451');
    for(let i=0;i<3;i++)s('distantRound',x+(i-1)*8,y-3,17,5,5,5,i%2?'#fad794':'#df9d91');
  }
  // Rehearsal shed faces east; near corner remains separate from the stage frontage.
  s('plushBlock',3909,1441,22,53,44,37,'#b99477');
  s('gable',3909,1441,50,62,23,46,'#875774');
  s('plushPanel',3909,1459,16,22,29,4,'#6a4665');
  for(const dx of [-22,22])s('plushBlock',3909+dx,1441,22,6,46,41,'#6f5471');
  s('plushRound',3909,1461,29,24,18,5,'#dbad91');
  star(s,3909,1465,30,8,cream);
  // Separate lighting bench along the open east aisle.
  propTable(s,3907,1541,49,39,'#694e68','#71949a');
  s('plushPanel',3907,1533,39,38,13,20,'#505572');
  for(let i=0;i<4;i++)s('distantRound',3895+i*8,1531,48,4,2.8,4,lit ? (i%2?'#f9acac':'#ffe3a1'):'#a87c8f');
  s('plushRound',3915,1546,38,8,6,8,brass);s('plushBlock',3915,1546,46,3,16,3,oak,.22);
  s('distantRound',3917,1546,54,7,6,6,'#fbbe7e');
  for(const [x,y] of [[3675,1560],[3921,1480],[3700,1697],[3936,1696]] as const)lantern(s,x,y,lit);
  for(const x of [3751,3796,3842]){
    s('plushBlock',x,1692,7,37,13,22,'#915e74');
    band(s,x,1692,15,38,24,'#d99197',4);
  }
}
function paintNursery(c:CanvasRenderingContext2D) {
  c.save();
  // Floodplain meadow, not a detached teal placemat.
  const g=c.createRadialGradient(3150,1940,48,3150,1940,276);
  g.addColorStop(0,'#96aa7a');g.addColorStop(.72,'#a2aa79cc');g.addColorStop(1,'#a2aa7900');
  c.fillStyle=g;c.beginPath();c.ellipse(3138,1744,254,264,.10,0,tau);c.fill();
  ribbon(c,[[3310,1454],[3301,1534],[3310,1630],[3296,1707],[3300,1820],[3244,1910],[3121,1913],[2990,1895],[2974,1788],[2975,1685],[2960,1555],[3011,1455]],48,'#c8b892','#e8dab0b6');
  ribbon(c,[[2984,1656],[3072,1650],[3230,1663],[3295,1650]],48,'#b9ab83','#f1ddab9c');
  const beds:[[number,number,number,number],[number,number,number,number],[number,number,number,number]] = [
    [3034,1715,82,103],[3138,1724,99,119],[3240,1732,60,77],
  ];
  for(const [x,y,w,h] of beds){
    c.fillStyle='#5d7354';c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,16);c.fill();
    c.fillStyle='#948866';c.beginPath();c.roundRect(x-w/2+5,y-h/2+5,w-10,h-10,13);c.fill();
    for(let i=-1;i<=1;i++){
      c.fillStyle='#696b51';c.beginPath();c.ellipse(x+i*w*.24,y,4,h*.39,.05,0,tau);c.fill();
    }
  }
  // Runoff goes around the beds; the lower walk is dry and has a separate way back.
  ribbon(c,[[3248,1549],[3222,1557],[3195,1549],[3172,1548],[3166,1554],[3166,1563]],15,'#466e65','#b0d5bb9c');
  ribbon(c,[[3195,1549],[3191,1562],[3159,1562],[3136,1558],[3073,1558]],14,'#466e65','#b0d5bb9c');
  ribbon(c,[[3253,1574],[3270,1606],[3264,1642],[3252,1678],[3238,1696]],12,'#697a62','#bad0a4');
  ribbon(c,[[3264,1642],[3233,1660],[3215,1686],[3192,1702],[3172,1711]],10,'#65755e','#afc195');
  for(const [x,y,i] of [[2999,1608,0],[3011,1599,1],[3064,1824,2],[3181,1846,1],[3221,1835,0],[3250,1846,2],[3260,1886,1],[3031,1945,2],[3062,1937,0]]) {
    flower(c,x,y,8+i*1.7,['#e3c98b','#edafaa','#cfacbc'][i],'#faf0c6');
  }
  c.restore();
}
function bud(s:DistrictStamp,x:number,y:number,z:number,size:number,col:string,open:boolean,seed:number,move:number) {
  s('plushBlock',x,y,z+5*size,2.2*size,11.5*size,2.2*size,'#50765e');
  s('plushRound',x-3*size,y,z+6.7*size,8*size,2.8*size,4.2*size,'#779f7a',.45);
  s('plushRound',x+4*size,y+1,z+8.7*size,8*size,2.4*size,4.6*size,'#8cac82',-.55);
  if(!open){s('plushRound',x,y,z+13*size,6*size,10*size,6*size,col);return;}
  for(let i=0;i<5;i++){
    const a=i*tau/5+seed+move;
    s('plushRound',x+Math.cos(a)*4.7*size,y+Math.sin(a)*4.7*size,z+13.2*size,9*size,5.6*size,6.8*size,col,a);
  }
  s('distantRound',x,y,z+15.8*size,4.9*size,4.4*size,4.9*size,'#ffe4ab');
}
function drawNursery(s:DistrictStamp,state:DistrictState) {
  const wet=attention(state,nurseryWater), open=attention(state,nurseryBloom);
  const move=state.quiet ? 0 : state.t;
  // Opal shade panels and working felt beds, instead of another rose visit.
  for(const [x,side] of [[3046,-1],[3214,1]] as const){
    for(const y of [1519,1581]){
      s('plushBlock',x,y,30,9,59,9,'#69867b');
      s('plushRound',x,y,61,13,11,13,'#e0dab2');
    }
    s('plushPanel',x-side*13,1549,70,37,5.5,78,'#a6c7a8',0,.90,0,side*.17);
    for(let j=0;j<5;j++){
      s('plushPanel',x-side*12,1517+j*15.2,74,30,2,1.1,'#e3ddad',0,1,0,side*.17);
    }
  }
  s('plushBlock',3130,1522,65,176,6,7,'#627b71');
  for(let j=0;j<7;j++) {
    const x=3059+j*23.6;
    s('plushPanel',x,1513,69,23,4,22,j%2?'#ddc795':'#b0c5a2',0,.9,.12);
    s('distantRound',x,1526,64,6,8,5,j%2?'#cf9a8d':'#e8cd9b');
  }
  for(const [x,y,w,row] of [[3082,1559,52,0],[3140,1558,51,1],[3191,1559,43,2]] as const) {
    s('plushBlock',x,y,6,w,12,35,'#466a61');
    band(s,x,y,13,w,35,wet?'#9c956a':'#a98872',5);
    s('plushPanel',x,y-11,16,w-5,7,4,wet?'#75c6c6':'#7e8869');
    for(let j=0;j<4;j++){
      const d=(j-1.5)*(w/4.8);
      bud(s,x+d,y+2.8,17,.8+(j%3)*.21,['#edaaa9','#ecc584','#b99fc8'][row],open,j*.8,Math.sin(move*1.8+j)*.13);
    }
    s('plushRound',x,y+16,15,w*.72,7,6,row%2?'#cba790':'#b1ab82');
  }
  // Cistern and a visible diverter connected to the bed edges.
  s('plushRound',3249,1546,3,39,5,39,'#55716d');
  s('drum',3249,1546,16,30,29,30,'#6f8b7f');
  s('drum',3249,1546,29,32,5,32,'#e8d3a8');
  s('drum',3249,1546,32,24,2,24,wet?'#72afb6':'#81988c');
  for(const tx of [3233,3220,3204])s('plushPanel',tx,1547,9,15,8,14,'#56716a');
  s('plushBlock',3253,1574,14,15,28,14,'#526e64');
  s('plushRound',3253,1574,29,18,7,18,wet?'#a1d0b3':'#c5a883');
  s('plushPanel',3253,1574,34,20,4,5,wet?'#f2cf8b':'#bd7777',wet?-.68:.52);
  for(const [i,rx] of [3228,3215,3202,3190,3177,3164,3151,3138,3125,3112,3099,3086].entries()) {
    s('plushPanel',rx,1547,12,13,2.1,5,wet?'#66b3b5':'#526e64');
    if(wet)s('distantRound',rx+(state.quiet?0:Math.sin(move*6+i*.9)*3),1547,14.1,6,1.6,2,'#bcedd6');
  }
  for(const [cx,cy,w,h,n,col] of [[3034,1715,82,103,4,'#e6a6ad'],[3138,1724,99,119,5,'#d6b3df'],[3240,1732,60,77,3,'#f2c58b']] as const){
    // Raised banks hem the soil; leave the north-to-south perimeter route open.
    for(const off of [-1,1]){
      s('plushBlock',cx+off*(w/2-3),cy,5,7,10,h-10,'#675f58');
      s('plushBlock',cx,cy+off*(h/2-3),5,w-8,10,7,'#807767');
    }
    for(let j=0;j<n;j++){
      const bx=cx-w*.32+j*w*.64/Math.max(1,n-1),by=cy+((j%2)-.5)*h*.48;
      // Grouped felt leaf and petals for the distant rows; fine 3D petals
      // remain in the model greenhouse and at the notebook.
      for(const yy of [by,by+21]){
        s('distantRound',bx,yy,5,15,8,10,'#72956c',.32);
        s('distantBlock',bx,yy,9,2,12,2,'#4c7457');
        s('distantRound',bx,yy,15,9,8,8,col);
        if(open){s('distantRound',bx,yy,15.5,16,5,13,col);s('distantRound',bx,yy,19,5,3,5,'#f9d797');}
      }
    }
  }
  // Actual illuminated feed branches in the planted reach; never mark the walkway itself as water.
  const feeds=[[[3253,1574],[3270,1606],[3264,1642],[3252,1678],[3238,1696]],[[3264,1642],[3233,1660],[3215,1686],[3192,1702],[3172,1711]]] as const;
  for(const branch of feeds)for(let k=1;k<branch.length;k++){
    const [x,y]=branch[k-1],[u,v]=branch[k];
    thread(s,x,y,1.1,u,v,1.1,wet?'#76b9ae':'#758778',5);
    if(wet) {
      const q=state.quiet?.42:((move*.8+k*.15)%1);
      s('distantRound',x+(u-x)*q,y+(v-y)*q,2.2,7,1.5,4,'#e4ecc4');
    }
  }
  for(const [x,y] of [[3014,1566],[3019,1791],[3020,1957],[3229,1962],[3261,1887],[3323,1754]] as const){
    s('plushRound',x,y,4,34,8,25,'#a2927e');
    s('distantRound',x-8,y+3,7,14,10,15,'#b7a68d');
    s('distantRound',x+8,y-3,8,16,12,13,'#9b9582');
    s('distantRound',x+10,y+4,11,6,5,7,'#7f9d72');
  }
  // Second station is a child's-height gardener journal and specimen tray.
  propTable(s,3118,1918,50,38,'#636e62','#e4c1aa');
  s('plushPanel',3118,1917,36,32,6,21,'#6c8480',-.15);
  s('plushPanel',3111,1916,40,12,3,17,'#f0dfb4',-.15);
  s('plushPanel',3124,1914,40,12,3,17,'#f2e3ba',-.15);
  star(s,3122,1914,43,4.8,open?'#eeb584':'#a492a2');
  for(const x of [3180,3216,3254]) {
    const y=1940+Math.cos(x)*4;
    s('plushRound',x,y,10,29,18,29,'#ad8c74');
    s('plushRound',x,y,19,33,7,33,'#cbb29a');
    s('plushRound',x,y,23,20,3,20,wet?'#8c8065':'#b19675');
    bud(s,x,y,25,1.45,'#ebadb2',open,x,Math.sin(move*2+x)*.11);
  }
  for(const [x,y] of [[3045,1617],[3285,1495],[3301,1948],[3056,1951]] as const)lantern(s,x,y,open);
}

export const festivalDistricts: readonly RaidDistrict[] = [
  {id:'district-playland-puppet-workshop',mapId:'playland',x:3770,y:1578,margin:348,
    entry:[3860,1390],
    blockers:[{x:3690,y:1424,w:186,h:129},{x:3883,y:1519,w:48,h:44},{x:3883,y:1423,w:52,h:37}],
    test:[{key:'d',target:3957},{key:'s',target:1525},{interact:parkLight},
      {key:'s',target:1600},{key:'a',target:3758},{interact:parkShow},{key:'a',target:3585},{key:'w',target:1477}],
    points:[
      {id:parkLight,x:3957,y:1525,z:10,kind:'signal',flavorOnly:true,effect:{x:3907,y:1533,z:48},
       labelZH:'打开木偶台脚灯',labelEN:'Switch on the footlights',linesZH:['一盏、一盏……亮了！从外侧服务道绕进观众席，舞台另一头有牵线杆。'],
       linesEN:['One light, then the next. Follow the service lane to the audience apron. The puppet lever is across the stage.'],
       compactZH:'脚灯亮了，牵线杆在另一头。',compactEN:'Footlights on. Lever across the stage.'},
      {id:parkShow,x:3758,y:1600,z:8,kind:'play',flavorOnly:true,requiresVisit:parkLight,
       effect:{x:3783,y:1529,z:37},labelZH:'拉动牵线杆',labelEN:'Pull the puppet lever',
       lockedZH:'太黑了，先到右手边的工作台打开脚灯。',lockedEN:'It is too dark. Switch on the footlights at the east bench first.',
       linesZH:['幕布开啦！这两只布鸭居然还会谢幕。'],linesEN:['Curtains up! These little cloth ducks even take a bow.'],
       compactZH:'幕布开啦，布鸭会谢幕！',compactEN:'Curtains up. The cloth ducks bow!'},
    ], paint:paintPark,draw:drawPark},
  {id:'district-hatchery-sprout-nursery',mapId:'hatchery',x:3151,y:1728,margin:399,
    entry:[3310,1448],
    blockers:[{x:3049,y:1537,w:166,h:44},{x:3232,y:1528,w:37,h:59},{x:3093,y:1898,w:50,h:41},
      {x:3165,y:1922,w:103,h:38},{x:2993,y:1664,w:82,h:102},
      {x:3089,y:1665,w:98,h:118},{x:3210,y:1694,w:60,h:76}],
    test:[{key:'s',target:1649},{key:'a',target:3260},{key:'w',target:1619},{interact:nurseryWater},
      {key:'d',target:3308},{key:'s',target:1870},{key:'a',target:3119},{interact:nurseryBloom},
      {key:'a',target:2973},{key:'w',target:1482},{key:'d',target:3310}],
    points:[
      {id:nurseryWater,x:3260,y:1618,z:8,kind:'crank',flavorOnly:true,
       effect:{x:3253,y:1574,z:31},labelZH:'扳开育苗槽阀门',labelEN:'Open the nursery sluice',
       linesZH:['分水渠通了。沿右岸过三块苗圃，到下游看哪批种子醒得最快。'],
       linesEN:['The channels are wet. Follow the east bank past three beds to the downstream notebook.'],
       compactZH:'小水渠通了，去记录桌看看。',compactEN:'Channels open. Check the notebook.'},
      {id:nurseryBloom,x:3119,y:1870,z:8,kind:'inspect',flavorOnly:true,requiresVisit:nurseryWater,
       effect:{x:3118,y:1918,z:38},labelZH:'翻看发芽记录',labelEN:'Read the sprout notebook',
       lockedZH:'土还是干的。先扳开东边的阀门。',lockedEN:'The soil is dry. Open the east sluice first.',
       linesZH:['原来芽尖会先冒出一圈软软的粉边。看，今天第一朵开了。'],
       linesEN:['The tips turn pink before they open. Look: the first flowers of the day.'],
       compactZH:'看，今天第一朵开了。',compactEN:'Look, the first flowers opened.'},
    ],paint:paintNursery,draw:drawNursery},
];


