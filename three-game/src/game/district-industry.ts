import type { DistrictStamp, RaidDistrict } from './district-contract';

const H1='district-harbor-manifest', H2='district-harbor-balance';
const F1='district-foundry-quench', F2='district-foundry-reclaim';
const teal='#336d70', shade='#204c53', pale='#93beb1', thread='#f9de9a', red='#ad5f54';
const iron='#456575', ink='#2c3e4d', sage='#89b9b3', brass='#dba369';
function rect(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,fill:string){
  c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function lane(c:CanvasRenderingContext2D,p:readonly (readonly [number,number])[],width:number,edge:string,base:string,stitch:string){
  c.save(); c.lineJoin='round';c.lineCap='round';
  c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.lineWidth=width+6;c.strokeStyle=edge;c.stroke();
  c.lineWidth=width;c.strokeStyle=base;c.stroke();
  c.lineWidth=1.5;c.setLineDash([6,8]);c.strokeStyle=stitch;c.stroke();c.restore();
}
function plate(stamp:DistrictStamp,x:number,y:number,z:number,w:number,h:number,d:number,col:string){
  stamp('plushBlock',x,y,z,w,h,d,col);
}
function bollard(s:DistrictStamp,x:number,y:number){
  s('plushRound',x,y,3,23,6,22,'#5b6661');
  s('drum',x,y,13,11,21,11,shade);
  s('plushRound',x,y,24,18,8,17,teal);
  s('drum',x,y,12,14,5,14,'#bf9f6f');
}
function parcel(s:DistrictStamp,x:number,y:number,z:number,w:number,h:number,d:number,col:string){
  s('plushBlock',x,y,z,w,h,d,col);
  for(const dx of [-w*.29,w*.29]){
    s('plushPanel',x+dx,y,z+h*.51,5,2,d+.8,'#d8b683');
    s('plushPanel',x+dx,y+d*.48,z,5,h+1,2,'#caa779');
  }
  s('plushPanel',x,y+d*.51,z+4,w*.35,5,1.4,'#ffe5a9');
}

const harbor:RaidDistrict={
  mapId:'harbor',id:'west-basin-boardwalk',x:729,y:304,margin:355,entry:[522,456],
  test:[{key:'w',target:219},{interact:H1},{key:'d',target:930},{key:'s',target:275},{interact:H2},
    {key:'s',target:522},{key:'a',target:522}],
  points:[
    {id:H1,x:522,y:219,effect:{x:549,y:188,z:31},kind:'inspect',flavorOnly:true,
      labelZH:'核对西港驳船货单',labelEN:'Check the west basin manifest',
      linesZH:['这箱是送去灯塔的。沿水边木栈道走，东头吊机旁有发运手柄。'],
      linesEN:['This crate is for the lighthouse. Follow the waterside boardwalk to the hoist at the east end.']},
    {id:H2,x:930,y:275,effect:{x:979,y:228,z:48},kind:'signal',requiresVisit:H1,flavorOnly:true,
      labelZH:'升起吊货旗，装上驳船',labelEN:'Hoist the crate and flag the barge',
      lockedZH:'先去木栈道西头核对货单。',lockedEN:'Check the manifest at the west end first.',
      linesZH:['绿旗升了！救援货箱悬到船边。往南穿过货巷，就能接回码头主路。'],
      linesEN:['Green flag! The relief crate is hoisted beside the barge. The south cargo lane rejoins the quay road.']},
  ],
  blockers:[{x:553,y:174,w:82,h:23},{x:868,y:178,w:17,h:22},{x:983,y:178,w:18,h:22},{x:956,y:210,w:46,h:25}],
  paint(c){
    // Boardwalk sits ON the existing y=170 basin edge, not on a rectangular offsite rug.
    rect(c,481,170,527,57,6,'#4e6764');
    rect(c,484,171,521,50,4,'#b49a74');
    for(let x=488;x<1003;x+=19){
      rect(c,x,173,16,47,2,(x%3)?'#b49a71':'#c0a582');
      for(const y of [178,213])rect(c,x+3,y,2,2,1,'#776554');
    }
    for(const y of [174,218])rect(c,483,y,520,2,1,'#dcc99c');
    lane(c,[[522,454],[522,220]],50,'#7d8072','#b6af93','#ddd1ab');
    lane(c,[[930,230],[930,513],[900,528],[522,528],[522,500]],53,'#808477','#b6b197','#e2d6b8');
    // Landward staggered lead-in paving and cargo bay delineation around the old freight containers.
    c.lineWidth=2;c.strokeStyle='#ded19d';c.setLineDash([10,7]);
    c.beginPath();c.moveTo(673,226);c.lineTo(673,330);c.lineTo(877,330);c.stroke();c.setLineDash([]);
    for(let j=0;j<4;j++){rect(c,495+j*13,234,8,4,2,'#f3e6b7');rect(c,912+j*11,353,5,4,1,'#f3e6b7');}
  },
  draw(s,{quiet,t,reaction,visited}){
    const sent=visited(H2)||reaction?.id===H2;
    const lift=sent?(quiet?1:(reaction?.id===H2?Math.min(1,reaction.age/.84):1)):0;
    // Low continuous wharf edge with breaks for mooring; each post bears onto land.
    for(const x of [486,643,728,810,857,1004])bollard(s,x,176);
    for(const [x,w] of [[573,128],[686,63],[770,65],[832,35],[1000,8]] as const)
      s('plushBlock',x,173,11,w,4,5,'#7c6e5c');
    // Long harbor customs canopy. Four posts and fixed canopy supports frame the ledger counter.
    for(const x of [552,634])for(const y of [176,196]){
      plate(s,x,y,3,12,6,10,shade);plate(s,x,y,28,8,55,8,teal);
      plate(s,x,y,50,12,4,10,pale);
    }
    plate(s,594,186,56,98,8,36,shade);
    for(let j=0;j<10;j++)s('plushPanel',549+j*10,187,62,10.5,8,43,j%2?'#e8d8b0':red,0,1,-.12);
    plate(s,589,184,15,65,31,22,shade);s('plushPanel',589,186,31,73,6,27,pale);
    s('plushPanel',575,191,35,30,2,18,'#fff0c1',-.1);
    for(let i=0;i<4;i++)s('plushPanel',573,186+i*3,37,18-i,1,1.6,'#9f765b');
    s('plushRound',607,191,36,12,8,10,red);
    // East loading hoist: spans real dry wharf, and its trolley lifts a cargo crate over the basin side.
    for(const x of [875,991]){
      plate(s,x,187,6,20,12,25,shade);plate(s,x,187,51,13,99,13,teal);
      for(let j=0;j<5;j++)s('plushPanel',x,195,24+j*15,14,2,2,j%2?thread:pale);
      s('plushBlock',x+(x<930?10:-10),187,78,8,38,9,pale,0,1,0,x<930?-.5:.5);
    }
    s('plushBlock',933,187,101,133,18,21,shade);
    s('plushPanel',933,187,111,139,6,24,teal);
    for(let i=0;i<10;i++)s('plushPanel',878+i*12,199,103,7,5,2,thread);
    s('plushPanel',933,168,99,118,8,10,shade);
    const xx=916+19*lift, z=25+27*lift;
    s('plushRound',xx,151,93,21,14,10,brass);
    s('plushBlock',xx,152,(93+z)/2,3,93-z,3,'#e9d5ad');
    parcel(s,xx,149,z,47,24,31,'#52798a');
    // A third, clearly separated dock touchpoint: the shipping signal stand at the cargo-alley mouth.
    plate(s,978,224,7,49,14,27,shade);s('plushPanel',978,226,16,43,7,28,pale);
    plate(s,992,220,32,7,40,8,shade);
    s('plushRound',993,220,56,17,10,16,thread);
    const flag=sent?'#78c59b':'#e0a16c';
    s('plushPanel',1003,223,52,23,14,3,flag,0,1,0,sent?0:-.58);
    if(sent&&!quiet) s('distantRound',993,220,62,6,4.3+Math.sin(t*4)*1.1,6,'#c2e7a1',0,.5);
    // Long cargo lane details are set back, leaving its centre clear.
    for(const y of [330,407,481])bollard(s,964,y);
  },
};

const foundry:RaidDistrict={
  mapId:'foundry',id:'cooling-court-circuit',x:3215,y:275,margin:340,entry:[3180,483],
  test:[{key:'w',target:391},{key:'a',target:3039},{key:'w',target:335},{interact:F1},
    {key:'w',target:153},{key:'d',target:3370},{interact:F2},{key:'d',target:3402},{key:'s',target:390},
    {key:'a',target:3180},{key:'s',target:483}],
  points:[
    {id:F1,x:3039,y:335,kind:'crank',effect:{x:3075,y:330,z:42},flavorOnly:true,
      labelZH:'开启冷却循环',labelEN:'Prime the coolant circuit',
      linesZH:['两座塔已经进水。沿西侧走上北边检修道，绕过冷却槽，到东北端检查回流水。'],
      linesEN:['Both towers are primed. Follow the west walk to the northern catwalk, then inspect the return line at its east end.']},
    {id:F2,x:3370,y:153,kind:'inspect',effect:{x:3350,y:204,z:55},requiresVisit:F1,flavorOnly:true,
      labelZH:'确认回流，放行冷却槽',labelEN:'Clear the return-line interlock',
      lockedZH:'先开启西南端的冷却循环。',lockedEN:'Prime the circuit from the southwest first.',
      linesZH:['温度回到蓝区，槽里的成品可以送出了。沿东侧检修道回到南门。'],
      linesEN:['Temperature is in the blue. The finished part can leave the bath. The east walk returns to the south entrance.']},
  ],
  blockers:[{x:3066,y:311,w:34,h:39},{x:3107,y:210,w:76,h:71},{x:3213,y:204,w:90,h:83},
    {x:3084,y:286,w:253,h:37},{x:3330,y:184,w:46,h:32}],
  paint(c){
    // The integrated yard uses brick, paired ring walks and a central machine island.
    rect(c,2999,111,426,325,20,'#84796c');
    rect(c,3004,114,415,317,17,'#989284');
    c.save();c.beginPath();c.roundRect(3004,114,415,317,17);c.clip();
    for(let j=0;j<17;j++)for(let i=0;i<17;i++){
      const x=3003+i*26+(j%2)*13,y=115+j*19;
      rect(c,x,y,24,17,2,((i+73*j)%5===0)?'#a39a87':'#918a7d');
    }
    c.restore();
    lane(c,[[3180,470],[3180,390],[3039,390],[3039,153],[3402,153],[3402,390],[3180,390]],
      45,'#6e7979','#b0ad9b','#e7c58a');
    rect(c,3061,181,299,185,13,'#60696a');
    rect(c,3066,185,287,178,10,'#778287');
    for(const y of [188,352]){c.fillStyle='#dba76d';for(let i=0;i<19;i++)c.fillRect(3077+i*14,y,7,3);}
    for(const x of [3015,3407])for(let y=135;y<419;y+=24)rect(c,x,y,3,10,1,'#d4b886');
  },
  draw(s,{t,quiet,visited,reaction}){
    const cool=visited(F1)||reaction?.id===F1;
    const released=visited(F2)||reaction?.id===F2;
    const stage=released?(quiet?1:reaction?.id===F2?Math.min(1,reaction.age/.9):1):0;
    for(const [x,y,h] of [[3144,245,88],[3257,245,103]]){
      s('plushBlock',x,y,8,79,16,76,ink);
      for(const a of [-25,25])for(const b of [-23,23])plate(s,x+a,y+b,16,13,19,13,iron);
      s('drum',x,y,h*.55,72,h*.85,72,iron);
      s('plushRound',x,y,h*.99,71,31,71,'#6d9c9e');
      for(const f of [.27,.68])s('drum',x,y,h*f,78,7,78,ink);
      s('plushRound',x-10,y,h+13,33,7,32,brass);
      plate(s,x+13,y+37,53,13,43,6,ink);
      s('plushPanel',x+13,y+41,cool?57:44,7,cool?32:10,2,cool?'#ade3d1':'#c29262');
      for(let i=0;i<5;i++)plate(s,x-1,y+40,38+i*8,4,2,2,thread);
      // Bolt-on outlet turns squarely down to the feed manifold.
      plate(s,x,y+39,26,14,16,23,ink);
    }
    for(const x of [3154,3182,3212,3247]){
      s('plushBlock',x,245,56,32,16,17,brass);
      plate(s,x+8,245,56,5,20,21,ink);
    }
    // Working cooling channel and enclosed guide belt: 250 world units and physically backed.
    plate(s,3210,305,8,254,16,38,ink);
    s('plushPanel',3146,305,19,115,5,34,iron);
    s('plushPanel',3146,305,23,99,2,23,cool?'#77bdb2':'#b47d64');
    for(const y of [286,324]){
      plate(s,3210,y,23,251,12,6,iron);
      for(let k=0;k<17;k++)s('plushPanel',3095+k*14,y+1,30,5,2,3,brass);
    }
    for(let k=0;k<13;k++)s('plushRound',3200+k*9,305,21,6,8,26,k%2?ink:'#7b9097');
    const drop=3144+stage*177;
    s('plushRound',drop,305,31,25,8,24,cool?'#65b2bc':'#d99c67');
    for(const x of [-3,3])for(const y of [-3,3])s('distantRound',drop+x,305+y,35,3,2,3,ink);
    // West valve cage and northeast return panel belong to the actual pipe endpoints.
    plate(s,3082,328,13,32,25,34,ink);plate(s,3082,327,31,25,20,24,iron);
    s('plushRound',3082,338,39,22,23,5,brass);
    for(let i=0;i<6;i++){const a=i*Math.PI/3+(cool?.9:0);s('distantRound',3082+Math.cos(a)*8,342,39+Math.sin(a)*8,3,3,3,ink);}
    plate(s,3353,200,15,46,30,34,ink);plate(s,3353,200,37,47,16,30,iron);
    s('plushPanel',3353,201,47,40,4,26,sage);
    for(let i=0;i<3;i++)s('plushRound',3342+i*11,201,51,8,6,8,released?'#a9d99b':i===0?'#d9a264':'#58717a');
    // Settled foreground posts mark the service land, keeping a clean eastern return.
    for(const [x,y] of [[3015,195],[3015,355],[3406,176],[3406,345],[3097,412],[3298,412]]){
      plate(s,x,y,4,11,8,11,ink);plate(s,x,y,16,6,27,6,iron);
      s('plushRound',x,y,30,13,10,12,brass);
    }
    if(cool&&!quiet)for(let i=0;i<4;i++){
      const f=(t*.38+i*.24)%1;s('distantRound',3113+i*20,300,29+f*20,5+f*6,4+f*3,5+f*6,'#b4ded3',0,(1-f)*.37);
    }
  },
};
export const industryDistricts: readonly RaidDistrict[]=[harbor,foundry];
