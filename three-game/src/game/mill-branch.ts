import { CONTAINER_DEFS } from './data';
import type { Game } from './game';
import type { GameMap, SceneryProp, Solid } from './map';
import { Nav } from './physics';
import { WATER_LEVEL } from './water-shore';
import type { WorldInteractionPoint } from './world-interaction-points';

export const MILL_BELT = 'mill-belt';
export const MILL_CRANK = 'mill-crank';
export const MILL_GATE_KIND = 'mill-branch-gate';
export const MILL_BRANCH_POINTS = [
  {
    id:MILL_BELT, x:2598, y:1040, kind:'inspect', flavorOnly:true,
    effect:{x:2598,y:1017,z:33},
    labelZH:'把水车皮带套回轮槽',labelEN:'Refit the waterwheel belt',
    linesZH:['皮带接好了。沿木栈道绕到北侧，摇开进水闸。'],
    linesEN:['Belt fitted. Follow the boardwalk to the north sluice.'],
    compactEN:'Belt fitted. Take the boardwalk to the sluice.',
  },
  {
    id:MILL_CRANK, x:2624, y:804, kind:'crank', flavorOnly:true,
    effect:{x:2622,y:828,z:30},
    labelZH:'摇手轮打开进水闸',labelEN:'Open the sluice',
    linesZH:['水推着轮子转起来了！北门也升起来了，门外有磨坊主的工具箱。'],
    linesEN:['The waterwheel lifted the north gate. The miller’s toolbox is just outside.'],
    compactEN:'North gate open. Check the miller’s toolbox outside.',
  },
] as const satisfies readonly WorldInteractionPoint[];

const phases = new WeakMap<GameMap, 1|2>();
export const millPhase = (map:GameMap) => phases.get(map) ?? 0;

export function millPointAvailable(g:Game,id:string) {
  if (id!==MILL_BELT && id!==MILL_CRANK) return true;
  return g.mapId==='spool' && millPhase(g.map)===(id===MILL_BELT?0:1);
}

export function resetMillBranch(map:GameMap) {
  const hadPhase=phases.delete(map);
  const gate=map.solids.find(s=>s.kind===MILL_GATE_KIND);
  if(!gate?.dead) return hadPhase;
  gate.dead=false;
  return true;
}

export function millRewardLocked(g:Game,c:{x:number;y:number;type:string}) {
  return g.mapId==='spool' && c.type==='toolbox' && c.x===2516 && c.y===628 && millPhase(g.map)!==2;
}

export function activateMillPoint(g:Game,id:string) {
  if (!millPointAvailable(g,id)) return;
  if (id===MILL_BELT) { phases.set(g.map,1); return; }
  if (id!==MILL_CRANK) return;
  const gate=g.map.solids.find(s=>s.kind===MILL_GATE_KIND);
  if (!gate) return;
  gate.dead=true;
  phases.set(g.map,2);
  // Grid references the original solid, just like the palace gates. Only the
  // navigation passability cache must be rebuilt after this one-way change.
  g.nav=new Nav(g.map.w,g.map.h,g.grid);
  g.nav.compute(g.player.x,g.player.y);
}

const MILL_X=2620, MILL_Y=917;
const FIELD_X=2325, FIELD_Y=1405;
type Water = {x:number;y:number;r:number;w?:number;h?:number};
// Two visibly open reaches share the same surface and collision geometry.
 // The short dry gap is an actual culvert beneath the existing north service lane.
export const MILL_NORTH_RIVER_X=2411, MILL_NORTH_RIVER_WIDTH=60;
export const MILL_RIVER_APRON_LENGTH=830, MILL_RIVER_APRON_LEFT=2162, MILL_RIVER_APRON_WIDTH=345;
export const MILL_RIVER_EDGE_COLOR='#5199a6';
const NORTH_MILL_BANKS = [[0,MILL_NORTH_RIVER_X],[56,2408],[112,2397],[193,2384],
  [269,2392],[343,2416],[426,2410],[480,2413]] as const;
function northMillCenter(y:number) {
  for(let i=1;i<NORTH_MILL_BANKS.length;i++){
    const [v,b]=NORTH_MILL_BANKS[i], [u,a]=NORTH_MILL_BANKS[i-1];
    if(y<=v){const f=(y-u)/(v-u),s=f*f*(3-2*f);return a+(b-a)*s;}
  }
  return 2413;
}
// Overlapping rounded pockets share exact collision and soften the bank without
// making a series of hard rectangular steps in the overhead view.
const MILL_HEADWATER: readonly Water[] = [
  {x:MILL_NORTH_RIVER_X,y:10,r:0,w:MILL_NORTH_RIVER_WIDTH,h:30}, // open across y=0
  ...Array.from({length:28},(_,i)=>{
    const y=19+i*16;
    return {x:northMillCenter(y),y,r:30+Math.sin(i*.47)*2.2*Math.min(1,i/6)};
  }),
  {x:2413,y:487,r:45},                   // wider bend, no isolated spring cap
  {x:2436,y:529,r:30},
  {x:2462,y:565,r:26},
  {x:2473,y:590,r:0,w:39,h:52},
  {x:2478,y:617,r:0,w:34,h:23},           // last wet edge: y=628.5
  {x:2478,y:714,r:0,w:36,h:56},           // re-emerges south of the harness crossing at y=686
  {x:2480,y:769,r:0,w:38,h:69},
  {x:2480,y:814,r:0,w:38,h:39},
  {x:2496,y:849,r:25},                   // direct confluence with the wheelpond
];
const MILL_POND: readonly Water[] = [
  {x:2516,y:862,r:40},                  // Round spring beside the inlet
  {x:2520,y:922,r:0,w:102,h:103},        // Running wheel reach
  {x:2520,y:969,r:53},                  // Wide exposed foreground millpond
  {x:2517,y:1030,r:0,w:29,h:50},       // Exposed run to the north side of the dry culvert
  {x:2510,y:1172,r:0,w:36,h:75},        // Outfall, below the crossing
];
const RICE_BEDS = [
  {x:2522,y:1268,r:0,w:112,h:109,rows:5,cols:7,mature:false},
  {x:2530,y:1400,r:0,w:120,h:107,rows:5,cols:8,mature:true},
] as const;
const TERRACE_FEEDS: readonly Water[]=[
  {x:2510,y:1213,r:0,w:22,h:34},
  {x:2544,y:1331,r:0,w:21,h:42},
];
const MILL_WATER = [...MILL_HEADWATER,...MILL_POND,...RICE_BEDS,...TERRACE_FEEDS];
const CROP_PANELS = [
  {x:-45,y:-68,w:50,h:96,crop:0},{x:24,y:-65,w:75,h:104,crop:1},
  {x:-41,y:65,w:58,h:110,crop:2},{x:29,y:69,w:68,h:102,crop:3},
] as const;

export function addMillBranch(map:GameMap,move:number) {
  if (map.w!==2848 || map.h!==1800) return map;
  let id=map.solids.reduce((max,s)=>Math.max(max,s.id),-1)+1;
  const solid=(kind:string,x:number,y:number,w:number,h:number):Solid=>
    ({id:id++,t:0,x,y,w,h,r:0,f:move,kind,v:0,stamp:0,dead:false,hp:0});
  const prop=(kind:SceneryProp['kind'],x:number,y:number,scale=1,rot=0):SceneryProp=>
    ({kind,x,y,rot,scale,solid:false});
  // Replace only the generic routes inside the annex, retaining the old
  // west approach and any trail-cache access links authored separately.
  const signature = [
    [2300,1104,2758,1104],
    [2758,1104,2758,936,2650.88,776,2758,448,2500,448],
    [2500,448,2500,948,2600,1104],
  ];
  for(let i=map.roads.length-1;i>=0;i--){
    const road=map.roads[i];
    if (!signature.some(line=>line.length===road.length && line.every((n,j)=>Math.abs(n-road[j])<.01))) continue;
    map.roads.splice(i,1);map.roadWidths?.splice(i,1);
  }
  // Entry at the south end of the west wall. The only other crossing is
  // the working north gate. Keep the original route outside the courtyard.
  map.roads.push([2220,1104,2450,1104,2696,1104,2703,810,2622,804],
    [2450,1104,2412,1030,2412,883,2418,765,2418,683,2460,660,2516,660,2516,750,2622,804],
    [2516,660,2570,660,2630,608,2670,608,2740,548]);
  map.roadWidths?.push(50,42,40);
  map.solids.push(
    solid('fence',2450,700,12,353),solid('fence',2450,1155,12,20),
    solid('fence',2450,1175,146,12),solid('fence',2684,1175,96,12),solid('fence',2768,700,12,475),
    solid('fence',2450,700,21,12),solid('fence',2561,700,219,12),
    solid(MILL_GATE_KIND,2471,700,90,12),
    solid('asset',2560,870,108,97),
  );
  // The headwater feeds the wheel. Culverts carry the water under both dry crossings.
  for(const water of MILL_WATER) {
    map.water.push({...water});
    if(water.w && water.h) {
      map.solids.push(solid('water',water.x-water.w/2,water.y-water.h/2,water.w,water.h));
    } else {
      map.solids.push({...solid('water',water.x,water.y,0,0),t:1,r:water.r});
    }
  }
  // Planks occupy the dry east bank and travel lanes, not the pond itself.
  const deck = [
    {x:2453,y:629,w:55,h:57},  // north culvert deck
    {x:2500,y:713,w:267,h:108},
    {x:2580,y:821,w:187,h:209},
    {x:2463,y:1037,w:304,h:101},
    {x:2532,y:1138,w:235,h:36},
    {x:2463,y:1138,w:26,h:36},
  ];
  map.floors.push(...deck.map(f=>({...f,name:'灌渠水磨坊',type:'wood' as const,roofed:false})));
  map.zones.unshift({name:'灌渠水磨坊',x:2450,y:625,w:330,h:550});
  const besideHeadwater=(x:number,y:number,pad:number)=>MILL_HEADWATER.some(w=>w.w&&w.h
    ? Math.abs(x-w.x)<w.w/2+pad && Math.abs(y-w.y)<w.h/2+pad
    : Math.hypot(x-w.x,y-w.y)<w.r+pad);
  map.decor=map.decor.filter(d=>!(d.x>=2450&&d.x<=2780&&d.y>=688&&d.y<=1187) && !besideHeadwater(d.x,d.y,9));
  map.trees=map.trees.filter(t=>t.solid!==false||!besideHeadwater(t.x,t.y,t.r+4));
  map.trees=map.trees.filter(t=>t.solid!==false||!(t.x>=2450&&t.x<2795&&t.y>=680&&t.y<1195));
  const farmBeds = (x:number,y:number)=>y>1266&&y<1547&&x>2245&&x<2405 ||
    y>1193&&y<1465&&x>2456&&x<2599;
  map.decor=map.decor.filter(d=>!farmBeds(d.x,d.y));
  map.trees=map.trees.filter(t=>t.solid!==false||!farmBeds(t.x,t.y));
  map.props.push(
    prop('mill_branch_rice',2526,1329),
    prop('mill_branch_rows',FIELD_X,FIELD_Y),
    prop('mill_branch_works',MILL_X,MILL_Y),
    prop('mill_branch_culvert',2514,1094),
    prop('mill_branch_culvert',2478,658,.70),
    prop('mill_branch_belt',2598,1017),
    prop('mill_branch_wheel',2622,832),
    prop('mill_branch_shutter',2516,706),
    prop('mill_branch_sign',2424,1053),
    prop('hay_bale',2740,748,.52),prop('hay_bale',2725,756,.44),
    prop('cropBed',2469,1149,.33),prop('cropBed',2553,1149,.33),
    prop('water_bucket',2733,1137,.61),
  );
  const cache={type:'toolbox',x:2516,y:628,fixedItem:'wrench'};
  const def=CONTAINER_DEFS[cache.type];
  map.containers.push(cache);
  map.solids.push(solid('container',cache.x-def.w*.5,cache.y-def.h*.5,def.w,def.h));
  return map;
}

type Part = (shape:'block'|'drum'|'round'|'pine'|'smooth', x:number,y:number,z:number,
  w:number,h:number,d:number,tint:string,pitch?:number,opacity?:number,roll?:number,yaw?:number)=>void;

const seedlingGreen=(col:number,row:number)=>((col+row)%3===0?'#609b59':'#7db268');
const OAK='#a76d4d', EDGE='#e1a875', TWILL='#7b8e60', CREAM='#f4dbac', BRASS='#cb9653', APRON='#a8484e';
/** Pooled instanced pieces in the same cloth system as the rest of the farm.
 * All cylinders on the milling bed turn on the vertical spindle. */
export function stampMillBranch(kind:string,part:Part,shadow:(w:number,d:number)=>void,phase:number,t:number) {
  if (kind==='mill_branch_culvert') {
    // Water passes under an intact dry walk. Visible paired mouths make it
    // obvious which pool feeds the terraces. No raised obstruction on road.
    part('block',0,0,1.1,34,2,75,'#b99867');
    for (const side of [-1,1]) {
      part('block',side*15,0,2.4,5,2.4,73,'#8c7456');
      for (let y=-28;y<=29;y+=8)
        part('block',side*13,y,3.8,1.9,1.1,3.3,'#e7cba2');
    }
    for (const end of [-1,1]) {
      const y=end*39;
      part('block',0,y,6,39,12,12,'#93856e');
      part('block',0,y+end*4,8,28,5,5,'#d0be97');
      part('block',0,y+end*6,3.3,24,6.6,11,'#2e686c');
      part('block',0,y+end*11,1.4,21,2.7,8,'#71b9ba');
    }
    for(let y=-26;y<=26;y+=13) {
      part('block',0,y,2.8,15,1.2,3,'#77938a',0,1,0,-.18);
      part('block',0,y+3,2.8,12,1.2,2,'#c4e0ce',0,1,0,.18);
    }
    return true;
  }
  if (kind==='mill_branch_rice') {
    const wheat='#c0ba6b', green='#77a262';
    for (const bed of RICE_BEDS) {
      const u=bed.x-2526,v=bed.y-1329;
      // Young and mature sections have deliberately different spacing and
      // stature. Do not flood-fill with opaque leaves: water shows between rows.
      for(let j=0;j<bed.rows;j++)for(let i=0;i<bed.cols;i++){
        const x=u-bed.w/2+12+i*(bed.w-24)/(bed.cols-1)+(j%2)*1.8;
        const y=v-bed.h/2+13+j*(bed.h-26)/(bed.rows-1);
        const tint=seedlingGreen(i,j),h=bed.mature?17:11;
        part('smooth',x-1.9,y,2,3.7,h,3.2,tint,0,1,-.28);
        part('smooth',x+2.1,y+1,3,3.4,h+1,3,bed.mature?wheat:green,0,1,.33);
        if(bed.mature && (i+j)%2===0)
          part('round',x+3.2,y+1.2,7.4,3.5,4.1,3.4,'#e4c17b');
      }
    }
    // A physical marker and divider boards along the elevated service side,
    // not pasted on the wet surface where they would imply a walkable bridge.
    for(const y of [-106,6,126]) {
      part('block',76,y,7,4,14,4,OAK);
      part('block',76,y,13,12,7,3,CREAM);
    }
    return true;
  }
  if (kind==='mill_branch_rows') {
    for (const {x,y,w,h,crop} of CROP_PANELS) {
      const rows=crop===0?3:4, per=crop===2?6:7;
      for(let j=0;j<rows;j++)for(let i=0;i<per;i++){
        const px=x-w/2+8+j*(w-16)/(rows-1)+1.5*Math.sin(i*1.7+j);
        const py=y-h/2+9+i*(h-18)/(per-1)+1.6*Math.sin(i+j);
        if(crop===0 || crop===2) {
          // Dense carrot and cabbage beds with knitted-leaf silhouettes.
          const body=crop===0?'#bd7642':'#7d9d6c', light=crop===0?'#79a359':'#a9bd73';
          part('smooth',px,py,3.1,8.6,8.5,8,body);
          part('smooth',px+1.8,py,8.5,6.2,crop===0?10.5:7.5,6.0,light,0,1,.31+j*.06);
          if((i+j)%3===0)part('smooth',px-2.6,py+1,6.3,7.0,5.0,7.1,'#5e8d5d');
        } else {
          const stalk=crop===1?'#bf9153':'#668c5b', head=crop===1?'#f1c879':'#d9ba67';
          const ht=(crop===1?20:15)+(i+j)%4;
          part('smooth',px,py,ht*.37,3.1,ht*.8,3.4,stalk,0,1,.17);
          part('smooth',px+.9,py,ht*.78,5.3,ht*.46,4.8,head,0,1,-.32);
          if((i+j)%4===0)part('smooth',px+2.9,py+2,6.6,7.6,3.1,5.3,stalk);
        }
      }
      part('block',x+w/2-4,y+h/2+3,7,3.5,14,3.5,OAK);
      part('block',x+w/2-4,y+h/2+3,13,13,8,4,crop===1?BRASS:crop===3?TWILL:APRON);
      part('block',x+w/2-4,y+h/2+5,13,8,1.7,1.5,CREAM);
    }
    // Seed sorting and hose at the headlands give the crop byroad a purpose.
    part('block',-72,4,6,15,12,19,OAK);
    part('block',-72,4,13,16,4,20,EDGE);
    part('smooth',-74,2,15,9,7,8,CREAM);
    return true;
  }
  if (kind==='mill_branch_works') {
    // Narrow base on the dry east side, no broad opaque wall across the water.
    shadow(108,98);
    part('block',-3,0,5,108,10,97,'#7a533a');
    part('block',-3,0,12,102,8,92,EDGE);
    for(const x of [-44,44])for(const y of [-39,39]){
      part('block',x,y,44,13,62,13,OAK);
      part('block',x,y,75,16,10,16,BRASS);
    }
    for(const x of [-44,44]){
      part('block',x,0,79,14,18,101,OAK);
      part('block',x,0,89,14,6,98,EDGE);
    }
    part('block',0,-43,79,108,18,14,OAK);
    part('drum',11,-4,30,89,14,82,'#7a6150');
    part('drum',11,-4,46,86,20,80,'#c7aa8c');
    part('drum',11,-4,58,78,8,72,'#edd0a7');
    const a=phase===2?t*1.47:0;
    for(let i=0;i<7;i++){
      const u=a+i*Math.PI*2/7;
      part('block',11+Math.cos(u)*25,-4+Math.sin(u)*23,62.2,26,2,4,`#b9936b`,0,1,0,u);
    }
    part('drum',11,-4,67,15,16,15,BRASS);
    part('block',17,-41,100,86,10,8,EDGE);
    part('block',44,-33,113,37,22,30,APRON);
    part('block',44,-33,128,46,9,38,CREAM);
    part('block',39,-16,71,13,48,12,TWILL,0,1,-.42);
    part('block',43,4,49,26,9,15,TWILL);
    part('block',42,18,26,29,17,36,OAK);
    for (let i=0;i<5;i++) {
      const f=((phase===2?t*1.2:0)+i*.23)%1;
      part('round',44,8+f*21,38-f*9,4.5,3.6,4.4,'#edd099');
    }
    // Undershot wheel. Ring and paddles share the same horizontal tangent as
    // the main streamline; the axle is perpendicular and joins the mill.
    const wx=-100, wy=20, hub=29, radius=39;
    const spin=millWheelAngle(t,phase), turned:Part=(shape,u,v,z,w,h,d,tint,pitch=0,alpha=1,roll=0,yaw=0)=>
      part(shape,wx+u*MILL_WHEEL_DX-v*MILL_WHEEL_DY,wy+u*MILL_WHEEL_DY+v*MILL_WHEEL_DX,z,
        w,h,d,tint,pitch,alpha,roll,yaw+MILL_WHEEL_BEARING);
    // The posts flank the channel. Leave the water clear at the bottom.
    for (const post of [-25,26]) {
      turned('block',0,post,11,13,29,13,'#704b3b');
      turned('block',0,post,25,18,10,15,EDGE);
    }
    // One visible continuous axle reaches the east-bank bearing.
    turned('block',0,-21,hub,8.4,8.6,88,BRASS);
    for(const face of [-1,1]){
      const v=face*12.75;
      for(let i=0;i<14;i++){
        const a=spin+i*Math.PI/7;
        turned('block',Math.cos(a)*radius,v,hub+Math.sin(a)*radius,18,5.1,5.4,face>0?EDGE:OAK,0,1,a+Math.PI/2);
      }
      for(let i=0;i<4;i++){
        const a=spin+i*Math.PI/4;
        turned('block',0,v,hub,69,4.5,4.8,i%2?OAK:EDGE,0,1,a);
      }
      turned('round',0,v+face*2.4,hub,16,17,10,'#815534');
      turned('round',0,v+face*5,hub,8.5,9,7,BRASS);
    }
    for(let i=0;i<10;i++){
      const a=spin+i*Math.PI/5,u=Math.cos(a),z=Math.sin(a);
      turned('block',u*34,0,hub+z*34,6.2,8.7,25,
        (i===0)?'#b7a37c':z<-.44?'#805a43':'#bd8757',0,1,a);
      turned('block',u*38,0,hub+z*38,5.2,3.8,27,i===0?CREAM:EDGE,0,1,a);
    }
    const bearingX=wx+60*MILL_WHEEL_DY, bearingY=wy-60*MILL_WHEEL_DX;
    part('block',bearingX,bearingY,14,19,25,22,OAK);
    part('block',bearingX,bearingY,29,24,9,25,TWILL,0,1,0,MILL_WHEEL_BEARING-Math.PI/2);
    part('round',bearingX+5,bearingY,30,13,13,13,BRASS);
    // Head gate and a fabric-guided spillway. Its lip opens on phase 2,
    // spilling pale moving threads across the surface under the lower rim.
    for(const q of [-1,1]){
      part('block',-120+q*20,-29,10,5,27,32,OAK);
      part('block',-120+q*20,-29,24,7,4,32,EDGE);
    }
    part('block',-120,-29,11,40,3,29,'#649191',-.30);
    const shutter=phase===2?32:9;
    for(let i=0;i<4;i++)part('block',-120,-20,shutter+3*i,35,3,5,i%2?EDGE:OAK);
    part('block',-120,-20,24,44,5,7,OAK);
    part('round',-120,-20,shutter+13,8,6,6,BRASS);
    part('smooth',-44,33,22,31,36,27,CREAM);
    part('block',-44,33,33,25,4,24,TWILL);
    part('smooth',-13,37,19,25,29,22,'#ead0a4');
    return true;
  }
  if (kind==='mill_branch_belt') {
    shadow(66,30);
    part('block',0,0,6,60,12,27,OAK);
    part('block',0,0,15,45,13,17,EDGE);
    for(const x of [-19,19]) {
      part('drum',x,-1,27,22,8,22,'#755549');
      part('drum',x,-1,32,18,4,18,BRASS);
    }
    part('block',phase?0:-3,phase?-.5:9,35,48,5,phase?13:9,phase?TWILL:APRON,0,1,0,phase?0:-.31);
    for(let i=-2;i<=2;i++) part('block',i*8,3,38,4,1,2,CREAM,0,1,0,.23);
    return true;
  }
  if (kind==='mill_branch_wheel') {
    shadow(44,30);
    part('block',-4,0,5,34,10,31,OAK);
    part('block',-4,0,24,12,40,12,EDGE);
    const spin=phase===2?-t*1.25:0;
    for(let i=0;i<6;i++) {
      const a=spin+i*Math.PI/3;
      part('block',-4+Math.cos(a)*8,8,35+Math.sin(a)*8,18,4,4,BRASS,0,1,a);
      part('round',-4+Math.cos(a)*16,8,35+Math.sin(a)*16,7,7,5,i===0?CREAM:APRON);
    }
    part('round',-4,8,35,11,11,8,CREAM);
    return true;
  }
  if (kind==='mill_branch_shutter') {
    shadow(101,30);
    for(const x of [-44,44]){
      part('block',x,0,36,10,72,16,OAK);
      part('smooth',x,0,73,12,10,17,BRASS);
    }
    part('block',0,0,72,98,9,16,EDGE);
    for(const x of [-44,44]) if(phase===2) part('block',x,0,106,8,66,12,OAK);
    const z=phase===2?86:9;
    for(let i=0;i<5;i++)part('block',0,.5,z+i*10,85,10,10,i%2?EDGE:OAK);
    part('block',0,5,z+22,83,7,5,phase===2?TWILL:APRON);
    for(let x=-33;x<=33;x+=11)part('block',x,8,z+23,5,2,2,CREAM,0,1,.22);
    return true;
  }
  if (kind==='mill_branch_sign') {
    shadow(47,33);
    part('block',0,0,16,9,31,9,OAK);
    part('block',0,0,34,38,22,7,TWILL);
    part('block',1,5,34,23,3.4,2,CREAM);
    part('block',10,5,38,12,3.2,2,CREAM,0,1,-.7);
    part('block',10,5,30,12,3.2,2,CREAM,0,1,.7);
    return true;
  }
  return false;
}



/** Keep the original map prop IDs/footprints but remove the old windmill
 * silhouette from this irrigated locale. No collision or achievement changes. */
export function stampLegacyWheatProp(x:number,part:Part,shadow:(w:number,d:number)=>void,t:number) {
  if(x===1220){
    shadow(107,74);
    part('block',0,0,5,84,10,58,'#9e7d55');
    part('block',-20,0,19,14,38,21,OAK);
    part('block',-20,0,42,12,15,14,BRASS);
    part('block',-20,11,45,15,11,24,TWILL);
    part('block',-20,22,41,11,11,12,TWILL);
    part('block',-10,-4,44+Math.sin(t*.68)*1.4,41,7,7,EDGE,0,1,-.18+Math.sin(t*.68)*.07);
    part('round',10,-4,49,10,7,9,BRASS);
    // Open trough with lined water; tiny flow threads remain decoration.
    part('block',13,17,9,52,8,34,OAK);
    part('block',13,17,14,43,2,24,'#79a79a');
    for(const side of [-1,1]){
      part('block',13,17+side*15,14,53,9,5,EDGE);
      part('block',13+side*25,17,14,5,9,32,EDGE);
    }
    part('block',-20,24,22,3,17,3,'#9cceca');
    part('block',8,16,15.2,15,1.2,2,'#b9d8c4',0,1,0,-.12);
    return true;
  }
  if(x===2080){
    shadow(118,64);
    part('block',0,0,6,94,12,56,OAK);
    for(const sx of [-1,1])for(const sy of [-1,1])part('block',sx*39,sy*22,31,8,49,9,EDGE);
    part('block',0,-10,53,100,9,36,APRON,0,1,0);
    part('block',0,10,54,100,9,30,'#b76558',-.22);
    for(const side of [-1,1])part('block',0,side*27,54,99,5,5,CREAM);
    for(let i=-2;i<=2;i++){
      part('smooth',i*15,-3,15,17,22,27,i%2?CREAM:'#d2a96a');
      part('block',i*15,-3,24,12,3,16,i%2?TWILL:OAK);
    }
    for(let x=-42;x<=42;x+=12)part('block',x,29,55,5,1.5,2,CREAM,0,1,0,.31);
    return true;
  }
  return false;
}


// Authored into the existing terrain texture. This is one field quilt, with
// continuous headlands and wheel tracks between four cultivated panels.
export function paintMillFarmland(c:CanvasRenderingContext2D) {
  c.save();
  c.translate(FIELD_X,FIELD_Y);
  const rounded=(x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
  rounded(-83,-134,167,271,23);c.fillStyle='#69794b';c.fill();
  rounded(-78,-129,157,260,18);c.fillStyle='#bca37a';c.fill();
  rounded(-73,-124,147,250,15);
  const shade=c.createLinearGradient(0,-124,15,125);shade.addColorStop(0,'#ccb285');shade.addColorStop(1,'#9e8059');
  c.fillStyle=shade;c.fill();c.lineWidth=1.8;c.setLineDash([5,6]);c.strokeStyle='#eed1a4';c.stroke();c.setLineDash([]);
  // The pale headland cross is walkable; seam and tread marks lead from
  // the old route into it, not through a blocked bank.
  for(const y of [-15,15]) {
    c.strokeStyle='#7e67494d';c.lineWidth=2;c.beginPath();c.moveTo(-77,y);c.bezierCurveTo(-22,y-5,27,y+5,80,y-2);c.stroke();
  }
  for(let i=0;i<16;i++){
    const x=-78+i*10.4,y=2+2*Math.sin(i*.7);
    c.beginPath();c.ellipse(x,y,3.4,1.5,.44,0,Math.PI*2);c.fillStyle=i%2?'#ebd1a1':'#aa8956';c.fill();
  }
  for(const {x,y,w,h,crop} of CROP_PANELS) {
    rounded(x-w/2,y-h/2,w,h,9);
    c.fillStyle=['#82563f','#936c4c','#79634a','#8b6950'][crop];c.fill();
    c.lineWidth=2;c.strokeStyle='#593f357c';c.stroke();
    c.save();c.clip();
    for(let j=0;j<(crop===0?3:4);j++){
      const rx=x-w/2+8+j*(w-16)/(crop===0?2:3);
      c.lineCap='round';c.strokeStyle='#674b398b';c.lineWidth=9;
      c.beginPath();c.moveTo(rx-1,y-h*.48);c.quadraticCurveTo(rx-5,y,rx+1,y+h*.47);c.stroke();
      c.strokeStyle=crop%2?'#c39b62':'#b78b66';c.lineWidth=3;c.beginPath();
      c.moveTo(rx+1,y-h*.46);c.quadraticCurveTo(rx-3,y,rx+3,y+h*.44);c.stroke();
      c.strokeStyle='#e2c398b3';c.lineWidth=1;c.setLineDash([3,4]);c.stroke();c.setLineDash([]);
    }
    for(let i=0;i<34;i++){
      const sx=x-w/2+(i*19%w),sy=y-h/2+(i*29%h);
      c.fillStyle=i%3?'#e3be876b':'#59463999';c.fillRect(sx,sy,2+(i%3),1.25);
    }
    c.restore();
    // Narrow seed piping stays within the panel edges. The boundaries
    // are cut from woven material rather than rounded bare meshes.
    rounded(x-w/2+2,y-h/2+2,w-4,h-4,7);
    c.strokeStyle='#d7b47caa';c.lineWidth=1.3;c.setLineDash([4,5]);c.stroke();c.setLineDash([]);
  }
  c.restore();
  // Raised dirt terraces charged with water; deliberately wider than a fence
  // post but do not imply a walkable crossing through the feeder.
  for(const bed of RICE_BEDS){
    c.save();c.translate(bed.x,bed.y);
    rounded(-bed.w/2-8,-bed.h/2-7,bed.w+16,bed.h+14,10);c.fillStyle='#667b4d';c.fill();
    rounded(-bed.w/2-5,-bed.h/2-5,bed.w+10,bed.h+10,7);c.fillStyle='#99865e';c.fill();
    c.strokeStyle='#dfc58cb8';c.lineWidth=2;c.setLineDash([5,5]);c.stroke();c.setLineDash([]);
    c.restore();
  }
}

function waterPath(c:CanvasRenderingContext2D,pieces:readonly Water[]) {
  c.beginPath();
  for(const p of pieces)if(p.w&&p.h)c.rect(p.x-p.w/2,p.y-p.h/2,p.w,p.h);
  else {c.moveTo(p.x+p.r,p.y);c.arc(p.x,p.y,p.r,0,Math.PI*2);}
}
// World x east; world y south. The local +u axis is the river tangent.
// At spin = -pi/2 the wet paddle derivative is radius*(dx,dy), downstream.
export const MILL_WHEEL_BEARING=Math.atan2(1,.35);
const MILL_WHEEL_DX=Math.cos(MILL_WHEEL_BEARING), MILL_WHEEL_DY=Math.sin(MILL_WHEEL_BEARING);
export const millWheelAngle=(t:number,phase:number)=>phase===2?.145+t*.96:.145;

const MILL_FLOW_REACHES=[
  {pts:[[2411,4],[2411,63],[2400,125],[2384,195],[2392,270],[2416,346],[2410,443],[2413,487],[2436,529],[2462,565],[2473,597],[2478,621]], speed:46, n:18, spread:8},
  {pts:[[2478,691],[2478,760],[2480,814],[2496,850],[2501,883],[2520,937],[2531,968],[2524,1003],[2517,1049]], speed:31, n:10, spread:6},
  {pts:[[2510,1141],[2510,1204],[2511,1227]],speed:22,n:3,spread:4},
] as const;
/** Closest point on a visible moving stream, never an unrelated pond. */
export function millFlowSound(x:number,y:number):{distance:number; x:number} {
  let best=Infinity, bx=x;
  for (const reach of MILL_FLOW_REACHES) for (let i=1;i<reach.pts.length;i++) {
    const [ax,ay]=reach.pts[i-1], [ex,ey]=reach.pts[i];
    const dx=ex-ax,dy=ey-ay;
    const q=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
    const sx=ax+dx*q,sy=ay+dy*q,d=(sx-x)**2+(sy-y)**2;
    if (d<best) { best=d; bx=sx; }
  }
  return {distance:Math.sqrt(best),x:bx};
}
type FlowPoint = readonly [number,number];
export const millOffmapCenter=(y:number)=>MILL_NORTH_RIVER_X+79*Math.sin(y/212)*Math.min(1,-y/105);
export const millOffmapHalfWidth=(y:number)=>MILL_NORTH_RIVER_WIDTH/2+6*Math.sin(-y/660);
export function millApronWaterPath(c:CanvasRenderingContext2D,extra=0){
  c.beginPath();
  for(let k=0;k<=84;k++){const y=-MILL_RIVER_APRON_LENGTH*k/84,x=millOffmapCenter(y)-millOffmapHalfWidth(y)-extra;
    if(!k){c.moveTo(x,6);c.lineTo(x,y);}else c.lineTo(x,y);}
  for(let k=84;k>=0;k--){const y=-MILL_RIVER_APRON_LENGTH*k/84;c.lineTo(millOffmapCenter(y)+millOffmapHalfWidth(y)+extra,y);}
  c.lineTo(millOffmapCenter(0)+millOffmapHalfWidth(0)+extra,6);c.closePath();
}
function currentPoint(pts:readonly FlowPoint[],y:number){
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1], b=pts[i];
    if(y>b[1])continue;
    const ratio=(y-a[1])/(b[1]-a[1]);
    return {x:a[0]+(b[0]-a[0])*ratio,y,angle:Math.atan2(b[1]-a[1],b[0]-a[0])};
  }
}
export function stampMillFlow(visible:(x:number,y:number,m:number)=>boolean,t:number,
  stamp:(shape:'distantRound',x:number,y:number,z:number,w:number,h:number,d:number,tint:string,yaw:number,alpha:number)=>void){
  if(t===0)return; // Reduced motion: only low-contrast, non-directed static weave.
  for(const {pts,speed,n,spread} of MILL_FLOW_REACHES){
    const start=pts[0][1], len=pts.at(-1)![1]-start;
    for(let i=0;i<n;i++){
      const y=start+((i/n*len+t*speed)%len+len)%len, f=currentPoint(pts,y)!;
      if(!visible(f.x,f.y,20))continue;
      const xx=(y<=467?northMillCenter(y):f.x)+Math.sin(i*2.39)*spread;
      stamp('distantRound',xx,y,WATER_LEVEL+.36,11+i%4*2.3,.9,1.55,i%3?'#d3eee1':'#a8d8cf',f.angle,.75);
    }
  }
  if(visible(MILL_NORTH_RIVER_X,-112,192))for(let i=0;i<12;i++){
    const y=-MILL_RIVER_APRON_LENGTH+(i*69+46*t)%MILL_RIVER_APRON_LENGTH;
    if(y<-MILL_RIVER_APRON_LENGTH+7||y>-3)continue;
    const x=millOffmapCenter(y);
    if(!visible(x,y,14))continue;
    stamp('distantRound',x+Math.sin(i*2.39)*9,y,WATER_LEVEL+.36,12+i%4*2.3,.9,1.55,'#c3e8de',
      Math.atan2(1,(millOffmapCenter(y+1)-millOffmapCenter(y-1))/2),.75);
  }
}

export function paintMillWater(c:CanvasRenderingContext2D) {
  c.save();
  waterPath(c,[...MILL_HEADWATER,...MILL_POND]);c.clip('nonzero');
  const dye=c.createLinearGradient(0,0,0,1060);
  dye.addColorStop(0,MILL_RIVER_EDGE_COLOR);dye.addColorStop(.06,'rgba(77,151,164,.68)');dye.addColorStop(.5,'rgba(77,155,169,.72)');dye.addColorStop(1,'rgba(65,150,169,.68)');
  c.fillStyle=dye;c.fillRect(2340,0,264,1072);
  c.restore();
  c.save();
  waterPath(c,[...TERRACE_FEEDS,MILL_POND[MILL_POND.length-1]]);c.clip('nonzero');
  c.fillStyle='#6ebcb1';c.fillRect(2470,1125,114,225);
  c.restore();
  // Paddy water is still irrigation storage, not the moving creek.
  for(const bed of RICE_BEDS){
    const bx=bed.x-bed.w/2,by=bed.y-bed.h/2;
    const fill=c.createLinearGradient(bx,by,bx+bed.w,by+bed.h);
    fill.addColorStop(0,bed.mature?'#90bca2':'#93cabe');fill.addColorStop(1,bed.mature?'#538f89':'#58afae');
    c.fillStyle=fill;c.fillRect(bx,by,bed.w,bed.h);
    c.strokeStyle='#b3dacc90';c.lineWidth=1.4;
    c.strokeRect(bx+4,by+4,bed.w-8,bed.h-8);
  }
}
