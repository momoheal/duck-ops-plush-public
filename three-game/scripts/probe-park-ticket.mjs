import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const {outputFiles}=await build({stdin:{resolveDir:root,sourcefile:'park-ticket-probe.ts',contents:`
import assert from 'node:assert/strict';
import { Game } from './src/game/game';
import { F_MOVE, RAID_MAPS } from './src/game/map';
import { PARK_TICKET } from './src/game/park-ticket';
import { DIALOGUE_TEXT } from './src/i18n';
const sfx={play(){},beep(){}};
let e=false;
const input={touchMode:false,held:new Set(),consume:k=>{if(k!=='interact'||!e)return false;e=false;return true;}};
const g=new Game(sfx,input);
const init=(map='playland')=>g.startRaid('assault',false,map,'duck',undefined,undefined,[],[]);
const key=()=>g.containers.find(c=>c.items[0]?.def.id===PARK_TICKET.stub.id);
const box=()=>g.containers.find(c=>c.items[0]?.def.id===PARK_TICKET.prize.id);
const interact=c=>{
  Object.assign(g.player,{x:c.x,y:c.y});
  e=true;g.updateContainers(.05);
};
const wait=()=>{for(let n=0;n<18;n++)g.updateContainers(.08);};
init();
assert.ok(key()&&box());
assert.equal(g.map.extractions.length,2);
assert.ok(g.grid.los(2980,1239,3018,1248,F_MOVE),'walk-up approach is blocked');
const k=key(),b=box();
assert.ok(!k.items[0].revealed&&!b.items[0].revealed);
interact(b);wait();assert.equal(b.revealed,0);assert.equal(g.search,null);
const original=g.player.backpack.length;
interact(k);g.updateContainers(.33);
assert.ok(k.items[0].taken&&k.items[0].revealed);
assert.equal(g.player.backpack.length,original,'ticket uses an inventory slot');
g.player.backpack.length=0;
for(let n=0;n<g.player.capacity;n++)g.player.backpack.push({def:{...PARK_TICKET.prize,value:20000},taken:true,revealed:true,at:0});
interact(b);wait();
assert.equal(b.revealed,0,'bag-full exchange consumed one-time reward');
assert.equal(g.search,null);
g.player.backpack.pop();
interact(b);wait();
assert.equal(b.revealed,1);
assert.equal(g.player.backpack.filter(i=>i.def===PARK_TICKET.prize).length,1);
assert.equal(g.lootValue>=PARK_TICKET.prize.value,true);
interact(b);wait();
assert.equal(g.player.backpack.filter(i=>i.def===PARK_TICKET.prize).length,1);
init();
interact(box());wait();
assert.equal(box().revealed,0,'ticket carried over across raids');
init('island');assert.ok(!key()&&!box());
for(const key of ['story.park.ticket.locked','story.park.ticket.found','story.park.ticket.claimed','story.haunt.ticketJoke']){
  assert.ok(DIALOGUE_TEXT[key].length===2 && DIALOGUE_TEXT[key].every(Boolean));
}
console.log('PASS: optional task lock, zero inventory charge, full bag retry, single reward, reset, map isolation, route and text.');
`},bundle:true,write:false,platform:'node',format:'esm',define:{'import.meta.env':String('{}')},loader:{'.webp':'dataurl'}});
try { await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64')); } catch(error){console.error(error.message);process.exitCode=1;}



