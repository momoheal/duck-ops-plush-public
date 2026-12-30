import type { GameMap, RaidMapId, SceneryProp, Solid } from './map';
import { polishIndustryEast } from './industry-east-polish';

type Route={w:number;p:number[]};
type Bed={x:number;y:number;w:number;h:number;style:'stone'|'garden'|'quay'|'forge'|'festival'|'nursery'|'dune'|'snow'|'tarmac'|'royal'};
type Prop=[SceneryProp['kind'],number,number,number,number];
type Realm={edge:number;entry:number;roads:Route[];beds:Bed[];props:Prop[];pond?:{x:number;y:number;r:number};description:string};
const r=(w:number,...p:number[]):Route=>({w,p});
const b=(style:Bed['style'],x:number,y:number,w:number,h:number):Bed=>({x,y,w,h,style});
/** Authored east districts: independent route topology, genuine large zones, and
 * deliberate building/landmark clearances. Coordinates are in the real map space.
 * The farm's verified mill river and archipelago's plane-only island are excluded. */
export const EAST_REALMS:Partial<Record<RaidMapId,Realm>>={
  island:{edge:3200,entry:1968,description:'Town: connected boulevard, fenced civic gardens and a south delivery lane',
    roads:[r(76,3100,1968,3504,1968,3622,1968),r(64,3250,832,3480,832,3480,1230,3600,1390,3600,1714,3530,1764,3340,1764,3250,1714),r(58,3600,1714,3622,1968),r(52,3480,832,3480,665)],
    beds:[b('garden',3215,110,450,635),b('stone',3238,872,188,574),b('stone',3492,862,170,405),b('garden',3230,1460,125,177),b('stone',3522,1780,140,155)],
    props:[['fountain',3450,455,1.55,0],['bench_park',3320,470,1.18,0],['bench_park',3577,470,1.18,0],['royal_flowerbed',3290,586,1.2,0],['royal_flowerbed',3545,586,1.2,0],['street_lamp',3580,910,1.25,0],['park_snack_stall',3340,1005,1.08,0],['street_lamp',3320,1320,1.25,0],['park_toy_stall',3330,1155,1.08,0],['bench_park',3550,1060,1.1,0],['crate_stack',3575,2240,.9,0]]},
  harbor:{edge:2920,entry:1104,description:'Harbor: broad cargo apron and stepped quay, north staging rows and southern pier service road',
    roads:[r(84,2800,830,2820,1104,3310,1104),r(76,3310,1104,3310,702,3275,675,2970,675),r(58,3020,352,3140,352,3140,430,3310,440,3310,702)],
    beds:[b('quay',2930,95,442,235),b('quay',2938,385,176,205),b('quay',3157,465,196,190),b('quay',2938,740,319,310),b('quay',2950,1172,403,360)],
    props:[['crate_stack',3150,210,1.35,0],['cargo_net',3000,265,1.1,0],['container_truck',3300,230,1.0,0],['crate_stack',3015,800,1.12,0],['crate_stack',3160,824,1.18,0],['barrels',3018,952,1.05,0],['rope_coil',3200,960,.92,0],['crate_stack',3022,1248,1.0,0],['crane',3310,1468,1.2,Math.PI/2],['barrels',3020,1432,.92,0]]},
  foundry:{edge:3080,entry:1232,description:'Foundry: linked heavy industrial aprons, long service alley, staggered machining bays',
    roads:[r(86,2780,1232,2980,1232,3406,1232),r(60,3360,420,3360,650,3310,720,3310,1232),r(58,3180,464,3180,620,3360,620)],
    beds:[b('forge',3090,380,200,214),b('forge',3092,690,176,482),b('forge',3328,700,149,486),b('forge',3100,1394,154,282),b('forge',3335,1300,140,360)],
    props:[['factory_conveyor',3410,805,1.08,Math.PI/2],['factory_press',3410,1000,1.08,0],['factory_switchboard',3410,1115,1.05,0],['ingot_stack',3170,1000,1.12,0],['metal_workbench',3170,845,.87,0],['metal_workbench',3157,1572,1.0,0],['plant_stack',3410,1605,1.15,0],['gear_cluster',3178,1670,1.0,0]]},
  playland:{edge:3600,entry:1104,description:'Playland: tea pavilion and garden promenade with continuous dawn-park grass, separate old Moon Theater and south flower grove',
    roads:[r(76,3500,1040,3500,1104,3990,1104),r(66,3990,1104,4005,980,4005,730,3970,505,3900,394,3800,394,3710,505,3660,730,3700,965,3790,1104),r(56,3500,760,3660,730),r(52,3810,394,3810,274)],
    beds:[],
    props:[['park_wishing_pool',3850,745,2.0,0],['park_teacup',3820,558,1.55,0],['park_teacup',3830,910,1.55,0],['park_flowerbed',3660,315,1.0,0],['park_flowerbed',3990,315,1.0,0],['park_popcorn',4000,1225,.9,0],['bench_park',3665,1425,1.12,0],['bench_park',3960,1435,1.12,0],['park_ribbon_tree',3760,1680,1.2,0],['park_macaron',3980,1698,.93,0],['park_flowerbed',3860,1510,1.2,0],['park_flowerbed',3638,1640,.95,0]]},
  hatchery:{edge:3000,entry:1152,description:'Hatchery: winding nursery approach with broad moss and flower beds, tied to existing nursery south',
    roads:[r(64,2570,1010,2570,1136,2668,1138,2810,1140,2900,1152,3358,1152),r(56,3358,1152,3330,920,3220,820,3180,660,3290,512,3290,335,3140,335),r(48,3000,512,3080,512,3180,660)],
    beds:[b('nursery',3015,100,410,370),b('nursery',3030,550,124,486),b('nursery',3280,567,142,294),b('nursery',3020,1412,407,83)],
    props:[['hatchery_rose_garden',3215,190,1.0,0],['plush_mushroom_house',3100,405,1.1,0],['nest_cluster',3085,725,1.1,0],['plush_mushroom_house',3070,940,1,0],['egg_nest',3365,630,1.0,0],['spore_pod',3357,782,1.2,0],['berry_bush',3045,430,.8,0],['berry_bush',3090,1450,.9,0],['thorn_bush',3390,1418,.84,0]]},
  desert:{edge:2900,entry:1024,description:'Desert: sandstone excavation and caravan cisterns on continuous golden sand, without trees',
    roads:[r(76,2600,1040,2800,1024,3354,1024),r(54,3354,1024,3354,790,3295,650,3290,425,3185,345,3000,384),r(46,3000,384,3000,660,3060,805,3130,850,3100,1024)],
    beds:[b('dune',2920,78,500,230),b('dune',3050,430,226,341),b('dune',2920,1080,490,241),b('dune',2930,1770,480,202)],
    pond:{x:3155,y:625,r:80},
    props:[['sphinx_plush',3155,188,1.1,0],['obelisk_plush',2960,168,1.25,0],['obelisk_plush',3350,168,1.25,0],['obelisk_plush',3092,490,1.1,0],['obelisk_plush',3216,490,1.1,0],['pot_stack',3216,783,.86,0],['oasis_tent',2998,910,1.1,0],['desert_market',3300,1180,1.08,0],['pot_stack',3338,1280,.8,0],['sand_dune_plush',3180,1855,1.8,0]]},
  outpost:{edge:3200,entry:1104,description:'Outpost: long winter patrol artery with linked shelter yards and a southern snowfield',
    roads:[r(76,2820,970,2850,1104,3100,1104,3622,1104),r(68,3622,1104,3580,930,3580,400,3300,400),r(56,3622,1104,3600,1410,3600,1690,3460,1825)],
    beds:[b('snow',3220,80,455,272),b('snow',3228,1190,114,340),b('snow',3375,1460,152,410),b('snow',3230,1900,420,270)],
    props:[['frost_bunker',3330,220,1.2,0],['frost_bunker',3545,220,1.25,0],['snow_drift',3290,1340,1.35,0],['frost_bunker',3330,1510,1.0,0],['crate_stack',3540,1950,.76,0],['barrels',3540,2060,.85,0],['snow_drift',3600,2160,.8,0]]},
  airbase:{edge:2700,entry:752,description:'Airbase: genuine apron and broad taxi lane, hangar bays, no cloned loop',
    roads:[r(74,2500,1100,2600,1000,2600,752,3090,752),r(92,2640,192,3130,192,3130,690,3090,752),r(60,2800,192,2800,545,2960,752)],
    beds:[b('tarmac',2707,242,389,322),b('tarmac',2720,78,375,110),b('tarmac',2840,580,253,118),b('tarmac',2740,993,420,65),b('snow',3060,1200,92,460)],
    props:[['transport_plane',2980,476,.85,Math.PI/2],['fuel_tank',2875,840,.92,0],['antenna_mast',3060,95,1.0,0],['snow_drift',3100,1250,1.1,0],['ice_crystal',3100,1640,1.0,0]]},
  mausoleum:{edge:3400,entry:1968,description:'Palace: restrained formal outer promenade, no change to main palace axis or gate',
    roads:[r(76,3300,1968,3590,1968),r(60,3590,650,3590,1968)],
    beds:[b('royal',3420,190,355,755),b('royal',3420,1212,236,310),b('royal',3420,1598,236,208),b('royal',3430,2400,340,593)],
    props:[...([460,720,1010,1300,1590,1815,2200,2490,2780].flatMap(y=>[['palace_topiary',3468,y,1.08,0],['palace_topiary',3710,y,1.08,0]]) as Prop[]),...([590,870,1150,1450,1700,2330,2630].flatMap(y=>[['royal_flowerbed',3468,y,.83,Math.PI/2],['royal_flowerbed',3710,y,.83,Math.PI/2]]) as Prop[])]},
};

type Box={x:number;y:number;hw:number;hh:number};
const overlaps=(a:Box,b:Box,pad=0)=>Math.abs(a.x-b.x)<a.hw+b.hw+pad&&Math.abs(a.y-b.y)<a.hh+b.hh+pad;
const solidBox=(s:Solid):Box=>s.t===0?{x:s.x+s.w/2,y:s.y+s.h/2,hw:s.w/2,hh:s.h/2}:{x:s.x,y:s.y,hw:s.r,hh:s.r};
/** Exact segment versus expanded AABB; a long broad asset does not need
 * a fictitious circular exclusion zone along its short side. */
function segmentHitsBox(ax:number,ay:number,bx:number,by:number,box:Box,pad:number){
  const dx=bx-ax,dy=by-ay;
  let lo=0,hi=1;
  for(const [a,d,min,max] of [[ax,dx,box.x-box.hw-pad,box.x+box.hw+pad],[ay,dy,box.y-box.hh-pad,box.y+box.hh+pad]]){
    if(Math.abs(d)<1e-9){if(a<min||a>max)return false;continue;}
    const t0=(min-a)/d,t1=(max-a)/d;
    lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));
    if(lo>hi)return false;
  }
  return true;
}
function roadNear(map:GameMap,p:Box,pad=8,ignore=-1){return map.roads.some((r,i)=>{
  if(i===ignore)return false;
  for(let n=0;n+3<r.length;n+=2)if(segmentHitsBox(r[n],r[n+1],r[n+2],r[n+3],p,(map.roadWidths?.[i]??60)/2+pad))return true;
  return false;
});}
type Footprint=(p:SceneryProp)=>Box;
type Room={name:string;x:number;y:number;w:number;h:number;style:'wood'|'tile'|'concrete';roof?:'flat'|'rounded'|'sawtooth'};
const ROOMS:Partial<Record<RaidMapId,readonly Room[]>>={
  island:[{name:'花园茶屋',x:3230,y:140,w:195,h:192,style:'wood'},{name:'东街小铺',x:3468,y:140,w:168,h:192,style:'tile'}],
  harbor:[{name:'东岸货仓',x:2940,y:1190,w:190,h:290,style:'concrete'}],
  foundry:[{name:'东联装配间',x:3098,y:730,w:140,h:330,style:'concrete',roof:'flat'}],
  playland:[{name:'糖果茶会厅',x:3650,y:104,w:320,h:170,style:'wood'}],
  outpost:[{name:'冬巡补给屋',x:3340,y:1880,w:235,h:240,style:'wood',roof:'rounded'}],
  airbase:[{name:'邮航检修机库',x:2850,y:260,w:218,h:130,style:'concrete',roof:'rounded'}],
};
export function finalEastRealm(map:GameMap,id:RaidMapId,move:number,propBox:Footprint):GameMap {
  const spec=EAST_REALMS[id];
  if(!spec)return map;
  const index=map.roads.findIndex(p=>p.length===4&&p[0]===spec.edge-100&&p[1]===spec.entry&&p[3]===spec.entry);
  if(index<0||!map.roadWidths)return map; // do not touch alternate maps/training
  map.roads.splice(index,3,...spec.roads.map(a=>a.p.slice()));
  map.roadWidths.splice(index,3,...spec.roads.map(a=>a.w));
  // Decorative edge trees only came from the old generic expansion.
  // Industrial pads now continue the built area, not a fake forest windbreak.
  if(id==='harbor'||id==='foundry'||id==='airbase')map.trees=map.trees.filter(t=>t.solid||t.x<map.w-78);
  // The eastern desert beyond the original map edge is treeless; remove data and collision together.
  if(id==='desert'){
    const removed=map.trees.filter(t=>t.x>=spec.edge);
    map.trees=map.trees.filter(t=>t.x<spec.edge);
    map.solids=map.solids.filter(s=>!(s.kind==='tree'&&removed.some(t=>s.x===t.x&&s.y===t.y)));
  }
  // Entire authored landscape is visible from the standard game camera. Keep
  // large pieces collision-backed, with a conservative visual/shoulder reserve.
  let next=map.solids.reduce((a,s)=>Math.max(a,s.id),0)+1;
  const fits=(box:Box,ignoreRoad=-1)=>box.x-box.hw>spec.edge-4&&box.y-box.hh>15&&box.x+box.hw<map.w-15&&box.y+box.hh<map.h-15
    &&!roadNear(map,box,12,ignoreRoad)
    &&!map.tracks.some(y=>Math.abs(box.y-y)<box.hh+35)
    &&!map.solids.some(s=>s.kind!=='bound'&&overlaps(box,solidBox(s),14))
    &&!map.props.some(p=>overlaps(box,propBox(p),12))
    &&!map.trees.some(t=>overlaps(box,{x:t.x,y:t.y,hw:t.r,hh:t.r},10));
  for(const room of ROOMS[id]??[]){
    const {x,y,w,h,style,name,roof}=room,T=18,GAP=100,cx=x+w/2;
    // Test the entire outer structure against actual map obstacles, roads, and tree crowns.
    if(!fits({x:cx,y:y+h/2,hw:w/2+2,hh:h/2+2},id==='playland'?index+3:-1))continue;
    const wall=(x:number,y:number,w:number,h:number)=>{if(w<=0||h<=0)return;map.solids.push({id:next++,t:0,x,y,w,h,r:0,f:move|2|4,kind:'wall',v:0,stamp:0,dead:false,hp:0});};
    wall(x,y,T,h);wall(x+w-T,y,T,h);
    for(const yy of [y,y+h-T]){wall(x,yy,(w-GAP)/2,T);wall(cx+GAP/2,yy,(w-GAP)/2,T);}
    map.floors.push({name,x:x+T,y:y+T,w:w-2*T,h:h-2*T,type:style,roofed:true,wallInset:T,roofStyle:roof,
      doors:[{x:cx,y:y+T/2,width:GAP,hw:GAP/2,hh:46,horizontal:true},
        {x:cx,y:y+h-T/2,width:GAP,hw:GAP/2,hh:46,horizontal:true}]});
  }
  if(spec.pond){const p=spec.pond;if(fits({x:p.x,y:p.y,hw:p.r,hh:p.r})){
    map.water.push(p);map.solids.push({id:next++,t:1,x:p.x,y:p.y,r:p.r,w:0,h:0,f:move,kind:'water',v:0,stamp:0,dead:false,hp:0});
  }}
  for(const [kind,x,y,scale,rot] of spec.props){
    const prop={kind,x,y,scale,rot};
    const box=propBox(prop);
    if(!fits(box))continue;
    // The original rose garden is traversable between its low planted beds;
    // preserve that convention rather than invent an invisible garden wall.
    if(kind==='hatchery_rose_garden'){map.props.push({...prop,solid:false});continue;}
    map.props.push(prop);
    map.solids.push({id:next++,t:0,x:x-box.hw,y:y-box.hh,w:box.hw*2,h:box.hh*2,r:0,f:move,kind:'asset',v:0,stamp:0,dead:false,hp:0});
  }
  // The old generic boundary trees were decorative, but never allow their
  // silhouettes to overlap an authored lane at the new outer edge.
  map.trees=map.trees.filter(t=>t.solid||t.x<spec.edge||!roadNear(map,{x:t.x,y:t.y,hw:t.r*.8,hh:t.r*.8},1));
  return polishIndustryEast(map,id,move,propBox);
}

type Poly=readonly (readonly [number,number])[];
function polygon(c:CanvasRenderingContext2D,ps:Poly){c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
function field(c:CanvasRenderingContext2D,ps:Poly,color:string,finish:'stone'|'boards'|'industrial'|'asphalt'){
  c.save();polygon(c,ps);c.fillStyle=color;c.fill();c.clip();
  const xmin=Math.min(...ps.map(p=>p[0])),xmax=Math.max(...ps.map(p=>p[0])),ymin=Math.min(...ps.map(p=>p[1])),ymax=Math.max(...ps.map(p=>p[1]));
  const row=finish==='boards'?24:finish==='asphalt'?84:finish==='industrial'?60:45;
  c.strokeStyle=finish==='boards'?'#68574455':finish==='industrial'?'#59564d55':'#77756939';
  c.lineWidth=finish==='boards'?1.7:1.1;c.beginPath();
  for(let y=ymin+row,j=0;y<ymax;y+=row,j++){
    c.moveTo(xmin,y);c.lineTo(xmax,y);
    for(let x=xmin+row/2+(j%2)*row/2;x<xmax;x+=finish==='boards'?126:row){c.moveTo(x,y-row);c.lineTo(x,y);}
  }c.stroke();
  c.restore();
}
function organic(c:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,color:string,seed=1){
  c.save();c.translate(x,y);c.scale(rx,ry);
  const gr=c.createRadialGradient(0,0,.10,0,0,1);gr.addColorStop(0,color+'dc');gr.addColorStop(.67,color+'a8');gr.addColorStop(1,color+'00');c.fillStyle=gr;
  c.beginPath();for(let i=0;i<=50;i++){const a=i/50*Math.PI*2,f=.94+.04*Math.sin(a*5+seed)+.05*Math.cos(a*3-seed);const px=Math.cos(a)*f,py=Math.sin(a)*f;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fill();c.restore();
}
function bloomPatch(c:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,seed:number,colors:string[]){
  // Low-density loose flower meadow, never a rigid rectangular textile pad.
  c.save();for(let i=0;i<44;i++){
    const a=i*2.399963+seed,rr=Math.sqrt((i+.5)/44),u=x+Math.cos(a)*rx*rr,v=y+Math.sin(a)*ry*rr;
    c.fillStyle='#587a5375';c.beginPath();c.ellipse(u,v+4,8,4,a,0,Math.PI*2);c.fill();
    c.fillStyle=colors[i%colors.length];for(let n=0;n<5;n++){const a=n*Math.PI*2/5;c.beginPath();c.ellipse(u+3.4*Math.cos(a),v+3.4*Math.sin(a),3.8,2.5,a,0,Math.PI*2);c.fill();}
    c.fillStyle='#f7d38e';c.beginPath();c.arc(u,v,2,0,Math.PI*2);c.fill();
  }c.restore();
}
function laneMark(c:CanvasRenderingContext2D,ps:Poly,color='#e9d8a5',w=3,dash=[12,10]){
  c.save();c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=w;c.strokeStyle=color;c.setLineDash(dash);c.lineJoin='round';c.stroke();c.restore();
}
export function paintEastRealm(c:CanvasRenderingContext2D,id:RaidMapId,map:GameMap){
  const realm=EAST_REALMS[id];if(!realm||map.w<=realm.edge)return;
  switch(id){
    case 'island':
      // Continuous market square behind the existing main street rather than two disconnected pads.
      field(c,[[3130,795],[3450,795],[3590,850],[3690,1070],[3690,1590],[3550,1790],[3190,1790],[3200,1400],[3150,1070]],'#bfb59a','stone');
      organic(c,3390,422,310,390,'#8fa565',4);organic(c,3560,492,192,320,'#96b16b',1);
      bloomPatch(c,3295,594,75,78,1,['#dfc88c','#f3d2a0']);bloomPatch(c,3575,595,75,76,3,['#e7bc99','#d5d5a9']);
      organic(c,3360,2300,230,110,'#80975e',8);organic(c,3630,2170,75,145,'#869e60',2);
      bloomPatch(c,3610,2280,72,75,5,['#ddb07c','#d8d58a']);break;
    case 'harbor':
    case 'foundry':
      // Keep the original biome ground; only the actual industrial concrete floors
      // are rendered later, with the same material as the older yards.
      break;
    case 'playland':
      // The existing parkDawn canvas already fills the entire map in a continuous
      // gradient. Do NOT paint a second colored lawn or rectangular pavement here.
      // Small flower beds are stitched into that original lawn with the same
      // subtle shaded grass as the old lower theater lawn.
      for(const [x,y,rx,ry,k] of [[3655,318,45,45,1],[4010,318,42,45,6],[3805,558,65,52,2],[3848,900,86,50,4],[3658,1443,72,82,5],[3960,1455,72,68,3],[3780,1610,101,92,11],[3980,1650,59,100,7]]) {
        organic(c,x,y,rx*1.18,ry*1.28,'#8ea66b',k);
        bloomPatch(c,x,y,rx,ry,k,['#edb9b6','#eac479','#f2dcac']);
      }
      break;
    case 'hatchery':
      // Forest edge extends naturally into rose/mushroom nursery, no green carpet.
      organic(c,3010,430,265,515,'#789a62',3);organic(c,3300,410,180,490,'#8cae6c',5);organic(c,3100,965,190,300,'#708e53',2);
      organic(c,3390,1010,100,280,'#83a267',9);organic(c,3160,1510,245,435,'#8aab68',11);
      for(const [x,y,rx,ry,k] of [[3090,160,65,80,1],[3365,230,68,90,3],[3070,690,65,135,5],[3340,700,70,114,2],[3090,1430,92,70,7]])
        bloomPatch(c,x,y,rx,ry,k,['#e6a0a2','#e4c379','#c9d5a5']);break;
    case 'desert':
      // Match the original #d7af6d fleece: only a narrow, warm wet-sand bank
      // around actual water. No olive garden dye or discrete terrain panels.
      c.save();c.translate(3155,625);
      const bank=c.createRadialGradient(0,0,78,0,0,108);
      bank.addColorStop(0,'#ae855d90');bank.addColorStop(.40,'#bb975c60');bank.addColorStop(1,'#d7af6d00');
      c.fillStyle=bank;c.beginPath();c.arc(0,0,108,0,Math.PI*2);c.fill();c.restore();
      // Diffused dry sand folds, continuous across the former boundary.
      for(const [x,y,rx,ry,k] of [[2930,176,190,109,4],[3170,195,240,140,3],[2860,510,135,96,5],[3340,295,92,120,2],[2930,1840,200,130,8],[3170,1850,240,132,7]])
        organic(c,x,y,rx,ry,'#cda368',k);
      // Excavation stone apron edge is a sparse embroidered ground marking,
      // not a separate hard-coloured polygon or a fake road.
      c.save();c.strokeStyle='#ad825565';c.lineWidth=2;c.setLineDash([5,7]);
      c.beginPath();c.moveTo(2985,266);c.quadraticCurveTo(3155,306,3330,266);c.stroke();c.restore();break;
    case 'outpost':
      // Snow is continuous with the old map. Only subtle packed service strips.
      organic(c,3460,260,260,200,'#9dbbc6',1);organic(c,3480,1550,250,430,'#afcdd6',4);
      field(c,[[3290,1830],[3600,1830],[3630,2135],[3290,2140]],'#b9cbd0','stone');
      laneMark(c,[[3325,1850],[3575,1850]],'#eaf1edac',3,[10,9]);
      organic(c,3560,1990,220,155,'#e9f0ef',3);organic(c,3270,2040,165,155,'#dbe8e8',8);
      laneMark(c,[[3270,365],[3580,365]],'#f4fbf8ad',2,[9,10]);break;
    case 'airbase':
      // Airfield apron connects the runway's right end to a real rounded-roof service hangar.
      field(c,[[2470,738],[2600,670],[2650,195],[2770,145],[3145,145],[3145,775],[3060,850],[2470,850]],'#939da2','asphalt');
      laneMark(c,[[2530,790],[2680,745],[3090,745]],'#e9dbaf',5,[24,12]);
      laneMark(c,[[2760,235],[3100,235],[3100,660]],'#e9dbafbe',3,[22,12]);
      organic(c,3070,1570,130,270,'#d0e0df',2);organic(c,3130,1050,80,230,'#c3d6dc',5);break;
    case 'mausoleum':
      // Formal planted outer promenade, outside the palace wall. Keep old axis/entrances untouched.
      organic(c,3580,585,250,520,'#87936b',1);organic(c,3580,2670,245,470,'#87936b',3);
      for(const x of [3468,3710]){
        organic(c,x,1110,70,780,'#82966b',x);organic(c,x,2490,70,420,'#82966b',x);
        for(const y of [590,870,1150,1450,1700,2330,2630]){
          c.fillStyle='#78936c';c.beginPath();c.ellipse(x,y,36,72,0,0,Math.PI*2);c.fill();
          bloomPatch(c,x,y,33,54,y/100,['#d9b3a2','#e1d9a6']);
        }
      }break;
  }
  // The legacy hatchery uses its own winding paths. Draw only the new east lanes.
  if(id==='hatchery'){
    c.save();c.lineJoin='round';c.lineCap='round';
    for(const route of realm.roads){
      c.beginPath();for(let i=0;i<route.p.length;i+=2)i?c.lineTo(route.p[i],route.p[i+1]):c.moveTo(route.p[i],route.p[i+1]);
      for(const [w,color] of [[route.w+7,'#99805577'],[route.w,'#d9ba89'],[route.w-10,'#e5cd9f']] as const){c.lineWidth=w;c.strokeStyle=color;c.stroke();}
      c.lineWidth=2.2;c.strokeStyle='#bc9268';c.setLineDash([5,10]);c.stroke();c.setLineDash([]);
    }c.restore();
  }
}

