// Drive the real game update and shared E/touch action; don't replace the dialogue queue.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const {outputFiles}=await build({
  stdin:{resolveDir:fileURLToPath(new URL('../',import.meta.url)),contents:`
    export {Game} from './src/game/game';
    export {F_MOVE} from './src/game/map';
  `},bundle:true,platform:'node',format:'esm',write:false
});
const {Game,F_MOVE}=await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
let seed=23452;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let pressed=false, chimes=0;
const input={held:new Set(),mouseX:-1000,mouseY:-1000,moveVec(v){v.x=v.y=0},aimActive:()=>false,firing:()=>false,
  consume(a){if(a==='interact' && pressed) {pressed=false;return true}return false}};
const g=new Game({play(){},beep(){chimes++}}, input);
const go=(x,y)=>Object.assign(g.player,{x,y,vx:0,vy:0});
const tick=(seconds=.05,hz=60)=>{for(let i=0;i<Math.round(seconds*hz);i++)g.update(1/hz)};
const press=()=>{pressed=true;g.update(1/60)};
const muted=()=>{assert.equal(g.bedroom.nearby,undefined);assert.equal(g.dialogue.line?.chat,undefined)};
const pos={train:[478,1006],mug:[956,422],castle:[1215,471],stocking:[487,855],tree:[1512,347]};
let sessions=0;
try {
 for(const hz of [30,45,60,120])for(const solo of [false,true]){
  const id=solo?'duck':'pilot';
  g.startRaid('knife',false,'bedroom',id,undefined,undefined,[],solo?['duck']:['duck','pilot','tank'],undefined,{squadIds:['pilot','tank']});
  const room=g.bedroom;
  assert.equal(room.points.length,7);assert.equal(g.squad,undefined);
  assert.equal(g.containers.length,8);assert.equal(g.vehicles.length,2);assert.equal(g.extracts.length,1);
  const live=g.enemies;g.enemies=[];
  const stock=JSON.stringify(g.containers.map(c=>[c.x,c.y,c.revealed,c.items.length]));
  go(...pos.train);press();muted();tick(3,hz);
  for(const [key,xy] of Object.entries(pos)){
   go(...xy);tick(.2,hz);assert.ok(!g.grid.resolve({x:g.player.x,y:g.player.y},g.player.r,F_MOVE),key);
   assert.equal(room.nearby?.id,key,'near '+key+' ('+g.player.x+','+g.player.y+')');
   assert.ok(input.interactVisible);assert.ok(!/\p{Script=Han}/u.test(room.prompt(true)));assert.ok(/\p{Script=Han}/u.test(room.prompt(false)));
   const index=room.seen.length;
   press();assert.equal(room.reaction.point.id,key);
   const speakers=[];
   for(let i=0;i<3;i++){
    const line=g.dialogue.line;
    assert.equal(line?.key,'bedroom.'+key+'.'+i);
    assert.ok(!/\p{Script=Han}/u.test(line.chat.en));assert.ok(/\p{Script=Han}/u.test(line.chat.zh));
    assert.equal(line.chat.toy,solo&&line.chat.radio);assert.equal(line.speaker,line.chat.radio&&!solo?'tank':id);
    speakers.push(line.chat.radio);
    if(key==='castle'&&i===1)assert.match(line.chat.en,/train/i);
    if(key==='tree'&&i===1)assert.match(line.chat.en,/sock/i);
    press();assert.equal(g.dialogue.line.key,line.key);tick(2.65,hz);
   }
   assert.equal(room.seen.length,index+1);assert.notEqual(speakers[0],speakers[1]);assert.equal(speakers[0],speakers[2]);
   tick(1.9,hz);press();muted();
  }
  assert.equal(stock,JSON.stringify(g.containers.map(c=>[c.x,c.y,c.revealed,c.items.length])));
  assert.equal(g.player.backpack.length,0);
  go(...pos.train);tick(.1,hz);press();assert.match(g.dialogue.line.chat.en,/holdup/i);
  g.dialogueCombatAt=g.realT;tick(.2,hz);muted();assert.equal(room.seen.length,5);
  tick(5.3,hz);assert.equal(room.nearby?.id,'train');
  g.bagOpen=true;tick(.2,hz);muted();g.bagOpen=false;
  go(357,759);tick(.1,hz);assert.ok(g.nearC);press();assert.ok(g.search);muted();
  go(345,996);tick(.2,hz);assert.ok(g.nearVehicle);press();assert.ok(g.activeVehicle);muted();press();assert.ok(!g.activeVehicle);
  go(140,1020);tick(.1,hz);assert.ok(g.exZone);muted();
  go(...pos.train);tick(.1,hz);const enemy=live[0];Object.assign(enemy,{x:500,y:1010});g.enemies=[enemy];press();muted();
  g.enemies=[];g.startRaid('knife',false,'island','duck');assert.equal(g.bedroom,undefined);
  g.startRaid('knife',false,'bedroom','duck');assert.deepEqual(g.bedroom.seen,[]);
  sessions++;
 }
 console.log(JSON.stringify({sessions,completed:sessions*5,chimes,stops:Object.keys(pos),cadence:[30,45,60,120],soloAndRecruited:true}));
} catch(e){console.error(String(e),JSON.stringify({near:g.bedroom?.nearby,line:g.dialogue.line,c:g.nearC?.type,v:g.nearVehicle?.kind,xy:[g.player.x,g.player.y],seen:g.bedroom?.seen}),e.stack?.split('\n').filter(x=>x.length<300).slice(0,5));process.exitCode=1}


