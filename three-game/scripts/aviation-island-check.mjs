
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';

const source = String.raw`
import assert from 'node:assert/strict';
import {getRaidMap,F_MOVE,F_VEHICLE_BANK} from './src/game/map';
import {Game} from './src/game/game';
import {Grid,Nav} from './src/game/physics';
import {armorById,RARITY_NAMES} from './src/game/data';
import {AVIATION_TOUCHDOWN,AVIATION_ISLAND_CACHE,isAviationCache} from './src/game/aviation-island-layout';
import {makeSeascape} from './src/game/seascape';
const map=getRaidMap('skerries').build();
const base=makeSeascape(map.w,map.h);
const g=new Grid(map.w,map.h,map.solids);
const clear=(x:number,y:number,r:number,mask=F_MOVE)=>!g.resolve({x,y},r,mask);
assert.equal(map.seascape?.banks.length,base.seascape.banks.length+1);
assert.deepEqual(map.seascape?.banks.slice(0,-1),base.seascape.banks);
assert.deepEqual(map.seascape?.bridges,base.seascape.bridges);
assert.deepEqual(map.seascape?.boats,base.seascape.boats);
assert.equal(map.containers.filter(isAviationCache).length,1);
assert.ok(!map.spawns.some(p=>p.x>3100 && p.y>1540));
assert.ok(!map.extractions.some(p=>p.x>3100 && p.y>1540));
assert.ok(!map.vehicleSpots?.some(p=>p.x>3100&&p.y>1540));
assert.equal(RARITY_NAMES[armorById(AVIATION_ISLAND_CACHE.fixedItem)!.rarity],'传说');
const viaNorth=[[3510,1100],[3500,1545],[3480,1900]];
const viaWest=[[2610,1950],[3080,1950],[3480,1998]];
const nav=new Nav(map.w,map.h,g);
nav.compute(AVIATION_TOUCHDOWN.x,AVIATION_TOUCHDOWN.y);
for (const [x,y] of [[1390,1150],[420,1190],[3500,1350],[730,2120],[3500,1000]]) {
  assert.ok(nav.isOpen(x,y), 'isolated comparison land must be walkable '+x+','+y);
  assert.equal(nav.dir(x,y,{x:0,y:0}),false,'unexpected nav link '+x+','+y);
}
let barriers=0;
for(const [x,y] of [[3500,1545],[3120,1950],[3480,1550],[3840,1950],[3480,2310],[3200,1690]]) {
  assert.equal(clear(x,y,15),false,'swimming threshold '+x+','+y);
  assert.equal(clear(x,y,43,F_VEHICLE_BANK),false,'amphibious threshold '+x+','+y);
  barriers+=2;
}
let rimSamples=0;
for(let angle=0;angle<Math.PI*2-.001;angle+=Math.PI/36) {
  // Ring radius 352 must be covered entirely by water of both masks.
  const x=3480+Math.cos(angle)*354,y=1940+Math.sin(angle)*354;
  assert.equal(clear(x,y,15),false,'foot isolation ring '+x+','+y);
  assert.equal(clear(x,y,43,F_VEHICLE_BANK),false,'AAV isolation ring '+x+','+y);
  rimSamples+=2;
}
let airstrip=0;
for(let x=3370;x<=3590;x+=5)for(let y=1948;y<=2048;y+=5) {
 assert.equal(clear(x,y,74),true,'closed airstrip '+x+','+y);
 assert.ok([1,-1].some(side=>clear(x,y+side*98,15)),'both side exits blocked '+x+','+y);
 airstrip++;
}
for(const side of [-1,1]) assert.ok(clear(3480,1998+side*98,15));
const walking=[[3480,1900],[3490,1872],[3450,1808],[3440,1818],[1548,1191],[1565,1178]];
for(const [x,y] of walking) assert.equal(clear(x,y,15),true,'obstructed walking point '+x+','+y);
const input:any={interactVisible:false,firing:()=>false,keys:new Set(),touches:[],touchMode:false,mouseX:-200,
 hasPending:(key:string)=>input.next===key,
 consume: (key:string)=> input.next===key && (input.next=undefined,true),
 moveVec(o:any){o.x=o.y=0;},
};
const sfx:any={play(){},beep(){}};
let phaseChecks=0;
for(const difficulty of ['normal','hero'] as const){
 const game=new Game(sfx,input);
 game.startRaid('assault', false,'skerries','duck',undefined,undefined,[],[],undefined,{difficulty});
 game.raidStarter=undefined;
 const plane=game.vehicles.find(v=>game.isPostPlane(v))!;
 assert.ok(plane);
 const chest=game.containers.find(isAviationCache)!;
 assert.ok(chest);
 assert.equal(chest.items[0].def.id,AVIATION_ISLAND_CACHE.fixedItem);
 const runtime=game as any;
 runtime.enterVehicle(plane);
 input.next='roll';
 runtime.updateVehicles(1/60);
 assert.equal(plane.flying,true);
 // Position/altitude fixture only; run the actual Space, Exit and boarding vehicle routines.
 Object.assign(plane,{x:3500,y:1545,altitude:118,heading:0});
 input.next='roll';
 runtime.updateVehicles(1/60);
 assert.equal(plane.flying,true,'water touchdown refused');
 Object.assign(plane,{x:3480,y:1998,altitude:118,heading:Math.PI});
 input.next='roll';
 runtime.updateVehicles(1/60);
 assert.equal(plane.flying,false,'runway landing accepted');
 for(let i=0;i<50;i++) runtime.updateVehicles(1/60);
 assert.equal(plane.altitude,0,'runway settled');
 input.next='interact';
 runtime.updateVehicles(1/60);
 assert.equal(game.activeVehicle,null);
 assert.ok(game.player.y<1998);
 assert.equal(clear(game.player.x,game.player.y,game.player.r),true);
 input.next='interact';
 runtime.updateVehicles(1/60);
 assert.equal(game.activeVehicle,plane,'can reboard on island');
 input.next='roll';
 for(let i=0;i<12;i++) runtime.updateVehicles(1/60);
 assert.equal(plane.flying,true);
 assert.ok(plane.altitude>24);
 phaseChecks+=12;
}
console.log(JSON.stringify({banks:map.seascape?.banks.length,unchangedOriginalBanks:base.seascape.banks.length,
 unchangedBridges:base.seascape.bridges.length,barriers,rimSamples,airstrip,walking,phaseChecks,
 stagedVehiclePositionOnly:true,difficulties:['normal','hero'],cache:AVIATION_ISLAND_CACHE,viaNorth,viaWest}));
`;
const out=await build({stdin:{contents:source,resolveDir:fileURLToPath(new URL('../',import.meta.url)),loader:'ts'},
  bundle:true,write:false,platform:'node',format:'esm'});
try {await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'));}
catch(e){console.error(e.message);process.exitCode=1;}
