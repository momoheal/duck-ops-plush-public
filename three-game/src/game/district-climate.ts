import type { DistrictStamp, DistrictState, RaidDistrict } from './district-contract';

const S='district-desert-shade', P='district-desert-pump', V='district-desert-pour';
const F='district-outpost-frost', T='district-outpost-tune', G='district-outpost-signal';
const TAU=2*Math.PI;
type Pt=readonly [number,number];
function ribbon(c:CanvasRenderingContext2D,xy:readonly Pt[],color:string,w:number,dash:number[]=[]){
  c.beginPath();xy.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.setLineDash(dash);c.stroke();c.setLineDash([]);
}
function island(c:CanvasRenderingContext2D,xy:readonly Pt[],color:string){
  c.beginPath();xy.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.closePath();c.fillStyle=color;c.fill();
}
function dot(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=color;c.fill();
}
function beam(p:DistrictStamp,x:number,y:number,z:number,x2:number,y2:number,z2:number,r:number,color:string){
  const flat=Math.hypot(x2-x,y2-y);
  p('plushBlock',(x+x2)/2,(y+y2)/2,(z+z2)/2,Math.hypot(flat,z2-z),r,r,color,Math.atan2(y2-y,x2-x),1,0,-Math.atan2(z2-z,flat));
}
function pulse(s:DistrictState,id:string){return s.quiet||s.reaction?.id!==id?0:Math.max(0,1-s.reaction.age/1.3);}
const camelArc:readonly Pt[]=[[3155,1321],[3149,1398],[3032,1402],[2940,1420],[2920,1510],[2954,1596],[3074,1638],[3216,1657],[3280,1658],[3336,1601],[3338,1477],[3312,1410],[3228,1393]];
const desert:RaidDistrict={
  mapId:'desert',id:'caravan-terraces',x:3120,y:1536,margin:360,entry:[3148,1318],
  test:[{key:'s',target:1437},{key:'a',target:2940},{interact:S},{key:'s',target:1589},{key:'d',target:3040},{interact:P},
    {key:'s',target:1669},{key:'d',target:3270},{interact:V},{key:'d',target:3330},{key:'w',target:1396},{key:'a',target:3150},{key:'w',target:1320}],
  blockers:[
    {x:2852,y:1384,w:25,h:25},{x:3004,y:1384,w:24,h:25},
    {x:2860,y:1458,w:33,h:78},{x:2902,y:1538,w:15,h:20},
    {x:2966,y:1515,w:151,h:44},{x:3117,y:1492,w:65,h:58},{x:3186,y:1470,w:57,h:52},
    {x:3070,y:1564,w:75,h:48},{x:3168,y:1615,w:135,h:29},{x:3211,y:1691,w:19,h:33},
    {x:3297,y:1691,w:19,h:33}
  ],
  points:[
    {id:S,x:2940,y:1400,kind:'crank',flavorOnly:true,labelZH:'展开驼队歇脚棚的遮阳帆',labelEN:'Unfurl the caravan sail',
      linesZH:['好了。沿矮岩绕到背阴处，下面就是石蓄水池。'],linesEN:['Take the sheltered path around the ridge to its stone cistern.'],effect:{x:2940,y:1395,z:81}},
    {id:P,x:3040,y:1589,kind:'water',flavorOnly:true,requiresVisit:S,lockedZH:'先打开北边歇脚棚的帆。',lockedEN:'Open the northern shelter sail first.',
      labelZH:'给石蓄水池压水',labelEN:'Prime the terrace cistern',linesZH:['水已入池。顺铜管向南，再走到东面的饮水院。'],linesEN:['The cistern is full. Follow the pipe south to the eastern court.'],effect:{x:3093,y:1590,z:37}},
    {id:V,x:3270,y:1649,kind:'crank',flavorOnly:true,requiresVisit:P,lockedZH:'先给西边石池补水。',lockedEN:'Prime the western cistern first.',
      labelZH:'打开驼队饮水槽的放水阀',labelEN:'Release water to the troughs',linesZH:['东院水槽接通了。从陶壶塔旁边的干路就能回去。'],linesEN:['Both troughs are fed. The dry path by the jar tower leads back.'],effect:{x:3282,y:1632,z:30}}
  ],
  paint(c){
    // Existing terrace lies on the same continuous sandcloth as the western map.
    // Diffuse flecks and compressed sand only; no hard-edged rug-shaped region.
    for(const [x,y,rx,ry,shade] of [[2940,1490,190,170,'#b3865f'],[3180,1520,205,187,'#b98e62'],[3160,1680,180,120,'#d9b47a']] as const){
      c.save();c.translate(x,y);c.scale(rx,ry);
      const tint=c.createRadialGradient(0,0,.12,0,0,1);
      tint.addColorStop(0,shade+'50');tint.addColorStop(.55,shade+'28');tint.addColorStop(1,shade+'00');
      c.fillStyle=tint;c.fillRect(-1,-1,2,2);c.restore();
    }
    // Compressed caravan footpath in the original brown/golden road palette.
    ribbon(c,camelArc,'#ac79544a',64);ribbon(c,camelArc,'#ad744d92',53);
    ribbon(c,camelArc,'#cfaa7670',44);ribbon(c,camelArc,'#b3885660',1.5,[11,10]);
    for(const [x,y,w,h,a] of [[3000,1530,96,23,.19],[3100,1508,106,28,-.17],[3198,1493,89,27,-.13]] as const){
      dot(c,x,y+6,w,h,'#af7b5b',a);dot(c,x,y,w,h*.8,'#c99167',a);
    }
    for(let i=0;i<26;i++){
      const u=i/25;dot(c,2870+452*u,1673+Math.sin(u*5.2)*38,6+i%4,2.5,'#b9835c',u*.5);
    }
    const lay:readonly Pt[]=[[3033,1627],[3108,1629],[3170,1658],[3310,1657]];
    ribbon(c,lay,'#c89358',3);ribbon(c,lay,'#e8c080',1.4,[5,7]);
    for(const x of [3228,3255,3282,3309])dot(c,x,1708,10,5,'#b9845c');
  },
  draw(p,s){
    const shade=s.visited(S),water=s.visited(P),fed=s.visited(V);
    const oak='#7e4e37',brass='#d2a46e',gold='#f4cd91',teal='#397f78',clay='#ba6c4d',stone='#b88662';
    // Full-size textile caravan gate. Roof ribs, anchored cords and posts have independent silhouettes.
    for(const x of [2864,3016]){
      p('plushRound',x,1394,5,35,10,31,'#ab734f');
      p('plushBlock',x,1394,45,12,90,13,oak);
      p('plushRound',x,1394,91,20,14,20,brass);
      beam(p,x,1393,65,x<2900?x+19:x-19,1393,81,7,oak);
      beam(p,x,1398,78,x,1438,2,2.2,brass);
    }
    p('plushBlock',2940,1395,80,164,11,11,oak);
    p('plushRound',2940,1396,86,156,11,12,'#446f68');
    if(shade)for(let i=0;i<9;i++){
      const x=2874+16.5*i;
      p('plushPanel',x,1371,85,18,7,59,i%3===0?clay:i%3===1?teal:gold,0,1,-.10,0);
      p('plushRound',x,1344,79,15,11,9,i%2?gold:clay);
    }
    // Densely layered spun-rock ridge; this makes the east/west routes two different elevations visually.
    for(const [x,y,w,h,d] of [[2877,1490,38,33,74],[3012,1537,92,49,44],[3080,1534,86,65,42],[3147,1518,71,43,53],[3216,1493,66,56,51]] as const){
      p('plushRound',x,y,9,w+7,16,d+5,'#a87557',.12);
      p('plushRound',x,y,h*.46,w,h,d,stone,.17);
      p('plushRound',x+1,y-5,h*.76,w*.68,h*.41,d*.71,'#cc9970',.17);
      p('plushRound',x-4,y-7,h*.91,w*.45,7,d*.41,'#e0af80',.17);
    }
    // Dry sandstone chips replace the green branch-shaped dressing.
    for(const [x,y] of [[2897,1495],[2940,1540],[3010,1502],[3138,1478],[3237,1510],[3307,1508],[3190,1747]] as const){
      p('plushRound',x,y,5,16,10,13,'#b5835d',.29);
      p('plushRound',x+10,y+5,3,11,6,8,'#cba070',-.25);
    }
    // Work-downstone cistern pavilion. Stone courses wrap a recessed painted water volume.
    p('plushRound',3106,1588,7,87,13,54,'#9b6c51');
    p('drum',3106,1588,17,77,20,46,stone);
    p('disc',3106,1588,27,60,2.3,35,water?'#5aa79c':'#775744');
    for(let layer=0;layer<2;layer++)for(let i=0;i<12;i++){
      const a=TAU*(i+layer*.5)/12;
      p('plushRound',3106+33*Math.cos(a),1588+20*Math.sin(a),20+layer*8,16,9,12,layer?'#dec49d':'#af805f',a*.4);
    }
    if(water)p('disc',3101,1588,28.4,26+10*pulse(s,P),1,15,'#b4ded0',0,.46);
    p('plushBlock',3087,1574,34,10,31,12,teal);
    beam(p,3087,1574,47,3073,1574,51+8*pulse(s,P),5,brass);
    p('plushRound',3073,1574,52+8*pulse(s,P),12,10,10,clay);
    for(const [x,y,z,xx,yy,zz] of [[3140,1592,24,3154,1592,22],[3154,1592,22,3154,1625,19],[3154,1625,19,3224,1625,17],[3224,1625,17,3291,1625,16]] as const)beam(p,x,y,z,xx,yy,zz,6,brass);
    for(const x of [3189,3276]){
      p('plushBlock',x,1629,5,73,10,27,'#955938');
      p('plushBlock',x,1629,13,68,7,26,clay);
      p('plushPanel',x,1628,17,54,3,16,fed?'#60b2a0':'#815745');
      for(const d of [-1,1]){p('plushBlock',x,1629+d*12,17,65,8,6,stone);p('plushRound',x+d*31,1629,17,8,8,23,stone);}
    }
    p('plushRound',3251,1625,26,10,9,10,fed?'#a1dcbd':clay);
    if(fed&&!s.quiet)for(let i=0;i<6;i++){
      const f=(s.t*1.5+i*.21)%1;p('distantRound',3271+18*f,1626,21+4*Math.sin(f*Math.PI),4,4,4,'#b8e9d3',0,.7);
    }
    for(const [x,y,n] of [[3220,1704,45],[3307,1704,59],[3250,1721,24],[3320,1720,23],[2897,1362,26],[3001,1356,30]] as const){
      p('plushRound',x,y,n*.45,n*.62,n*.9,n*.54,clay);
      p('drum',x,y,n*.83,n*.42,n*.17,n*.38,gold);
      p('disc',x,y,n*.94,n*.31,1,n*.25,'#7b5845');
      if(n>40)for(let k=0;k<8;k++)p('distantRound',x-9+k*2.6,y+6,n*.55,2.5,3,2,gold);
    }
  },
};

const snowLoop:readonly Pt[]=[[3300,480],[3350,488],[3382,529],[3356,580],[3344,698],[3356,751],[3400,787],[3440,883],[3415,944],[3300,948]];
const outpost:RaidDistrict={
  mapId:'outpost',id:'aurora-pass',x:3384,y:701,margin:310,entry:[3300,474],
  test:[{key:'d',target:3354},{key:'s',target:521},{interact:F},{key:'s',target:739},{key:'d',target:3405},{interact:T},
    {key:'s',target:855},{key:'d',target:3464},{interact:G},{key:'s',target:947},{key:'a',target:3300},{key:'w',target:474}],
  blockers:[
    {x:3377,y:460,w:71,h:65},{x:3384,y:587,w:80,h:55},
    {x:3413,y:664,w:53,h:52},{x:3449,y:800,w:30,h:32},
    {x:3352,y:814,w:20,h:24},{x:3412,y:878,w:25,h:32},
  ],
  points:[
    {id:F,x:3354,y:521,kind:'rustle',flavorOnly:true,labelZH:'在避风棚边擦净风向标',labelEN:'Brush ice off the shelter vane',
      linesZH:['山风偏西。绕过积雪丘，在山坳里调天线。'],linesEN:['Wind from the west. Go around the drift and tune the aerial.'],effect:{x:3390,y:509,z:49}},
    {id:T,x:3402,y:739,kind:'radio',flavorOnly:true,requiresVisit:F,lockedZH:'先去北侧棚边看风向。',lockedEN:'Check the northern shelter vane first.',
      labelZH:'在雪丘背风面校准天线',labelEN:'Tune the aerial from the lee',
      linesZH:['信号稳了。南下到观测口，在那里发出灯语。'],linesEN:['Signal clear. Send the light code at the south lookout.'],effect:{x:3424,y:684,z:52}},
    {id:G,x:3450,y:867,kind:'signal',flavorOnly:true,requiresVisit:T,lockedZH:'还没校准天线。',lockedEN:'Tune the aerial first.',
      labelZH:'点亮山口高空灯标',labelEN:'Light the pass beacon',
      linesZH:['高空灯亮了。往南走，沿原来的雪道绕回去。'],linesEN:['The beacon is lit. Follow the old snow road back from the south.'],effect:{x:3464,y:817,z:101}}
  ],
  paint(c){
    const patch:readonly Pt[]=[[3332,442],[3390,425],[3467,456],[3501,547],[3483,640],[3470,728],[3508,814],[3491,914],[3429,952],[3330,932],[3304,842],[3321,745],[3315,677],[3327,552]];
    island(c,patch,'#adc8d4');
    island(c,[[3341,458],[3391,446],[3450,467],[3481,547],[3462,633],[3448,722],[3484,814],[3475,896],[3424,928],[3335,904],[3325,846],[3343,721],[3331,640],[3341,542]],'#d9e7e9');
    const drift:readonly Pt[]=[[3372,585],[3401,556],[3453,557],[3485,592],[3463,664],[3475,697],[3429,725],[3382,680],[3371,639]];
    island(c,drift,'#b8cdd9');dot(c,3432,637,60,74,'#d5e6ed',-.13);
    ribbon(c,snowLoop,'#8ba9be',43);ribbon(c,snowLoop,'#c4d9e4',36);ribbon(c,snowLoop,'#dcecf1',27);
    ribbon(c,snowLoop,'#9bb4c3',1.9,[7,12]);
    ribbon(c,[[3344,700],[3378,676],[3405,649],[3458,660],[3486,712]],'#cedee7',11);
    for(let i=0;i<26;i++){const x=3347+i%5*28+Math.sin(i)*5,y=539+i*14;dot(c,x,y,3+i%3,1.3,i%3?'#e5eef0':'#aebfc5',-.4);}
  },
  draw(p,s){
    const thaw=s.visited(F), tune=s.visited(T), lit=s.visited(G);
    const snow='#e8f4f4',ice='#a1c6d9',dark='#33465c',cloth='#4d758e',copper='#d9a56d',fir='#4f8a82';
    // Three-sided shelter with snow-bearing rafters and amber cloth behind the open entrance.
    p('plushBlock',3412,491,4,79,8,69,'#7d9fad');
    for(const x of [3380,3445]){
      p('plushBlock',x,470,27,9,53,10,dark);
      p('plushBlock',x,516,26,10,51,10,dark);
      p('plushBlock',x,490,54,10,10,66,cloth);
    }
    p('plushBlock',3413,468,32,68,41,7,cloth);
    p('plushPanel',3412,487,61,79,12,62,snow,0,1,-.10);
    p('plushPanel',3412,486,53,73,7,62,'#67899e',0,1,-.10);
    p('plushBlock',3411,479,14,62,16,18,'#aa795c');
    p('plushRound',3411,479,22,48,6,13,'#d8a870');
    for(const x of [3392,3416,3437])p('plushRound',x,513,36,7,12,8,thaw?'#f2bd78':'#b1c6cd');
    p('plushBlock',3390,509,31,6,44,7,dark);
    for(let i=0;i<3;i++){
      const a=(thaw?.48:0)+i*TAU/3;beam(p,3390,509,51,3390+Math.cos(a)*17,509+Math.sin(a)*17,51,3,'#98bdcb');
      p('distantRound',3390+Math.cos(a)*19,509+Math.sin(a)*19,51,10,8,8,thaw?fir:snow);
    }
    // The drift and boulders break the visual lane. Winter strata remain visible against the snow.
    for(const [x,y,w,d,h] of [[3414,611,78,53,34],[3445,621,46,46,29],[3439,687,58,48,28],[3362,826,25,27,16]] as const){
      p('plushRound',x,y,6,w,d/4,d,'#91b3c7',.24);
      p('plushRound',x,y,h*.48,w*.92,h,d*.84,ice,.22);
      p('plushRound',x-4,y-3,h*.8,w*.78,h*.51,d*.76,snow,.21);
    }
    p('plushBlock',3425,684,8,30,15,26,dark);
    p('plushBlock',3425,684,29,7,44,7,cloth);
    p('dish',3425,684,54,41,18,38,tune?fir:'#7793a9',tune?.53:-.49,1,.61,.26);
    p('plushRound',3425,684,61,8,8,8,copper);
    // High signal mast with independent braces, alternating wrap and a light chamber.
    p('plushBlock',3464,816,7,30,13,28,dark);
    p('plushBlock',3464,816,49,10,93,10,cloth);
    for(const sx of [-1,1]){
      beam(p,3464+sx*11,816,11,3464,816,35,5,dark);
      beam(p,3464,816+sx*11,11,3464,816,36,5,dark);
    }
    for(let h=23;h<92;h+=15)p('plushBlock',3464,816,h,13,7,13,h%2===0?ice:copper);
    p('plushBlock',3464,816,91,31,10,27,dark);
    p('plushRound',3464,816,104,25,25,23,lit?'#95e0b7':'#7c9eaf');
    p('plushPanel',3464,816,118,32,6,30,snow);
    p('plushBlock',3424,893,10,28,21,29,dark);
    p('plushPanel',3424,889,26,24,16,5,lit?'#3b887f':'#637c8a',0,1,-.2);
    if(lit)for(let i=0;i<5;i++){
      const a=i/5,move=s.quiet?0:Math.sin(s.t*2+a*5);
      p('distantRound',3454+i*5,812,103+move,7,5,6,'#c8f7d8',0,.84);
    }
    for(const [x,y] of [[3353,569],[3350,696],[3377,752],[3403,814],[3469,900],[3376,925]] as const){
      p('plushBlock',x,y,8,5,15,5,dark);
      p('plushRound',x,y,15,8,7,8,snow);
    }
  },
};

export const climateDistricts:readonly RaidDistrict[]=[desert,outpost];

