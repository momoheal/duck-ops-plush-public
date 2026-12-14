import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const source = `
import assert from 'node:assert/strict';
import { Game } from './src/game/game';
import { F_MOVE, F_SIGHT } from './src/game/map';
const make = (id = 'skerries', training = false) => {
 const g = new Game({play(){},beep(){}},{consume(){return false}});
 g.startRaid('assault', training, id, 'duck');
 return g;
};
const near = (g,s) => {
 for(let r=140;r<=360;r+=20) for(let i=0;i<64;i++){
  const a=i*Math.PI/32,x=s.x+Math.cos(a)*r,y=s.y+Math.sin(a)*r;
  if(!g.grid.resolve({x,y},g.player.r,F_MOVE) && g.grid.los(x,y,s.x,s.y,F_SIGHT)) return {x,y};
 }
 throw Error('No playable firing position near the ship');
};
const g=make(), s=g.pirateShip;
assert.ok(s && s.hp===320);
assert.ok(g.enemies.some(e=>e.type==='blackSail'));
const events=[];g.onPirateShipEvent=id=>events.push(id);
const firing=near(g,s);Object.assign(g.player,firing,{armor:0});
g.updatePirateShip(1.3);
assert.deepEqual(events,['pirateShip.spotted']);
assert.ok(s.puff && s.puff.left>=1);
const hull=g.player.hp;
Object.assign(g.player,{x:firing.x+100});
g.updatePirateShip(1.5);
assert.equal(g.player.hp,hull,'leaving the marker avoids the shot');
Object.assign(g.player,firing);
g.updatePirateShip(4);assert.ok(s.puff);
g.updatePirateShip(1.5);assert.ok(g.player.hp<hull,'remaining in the marker causes damage');
g.updatePirateShip(4);assert.ok(s.puff);
const vx=s.x-firing.x, vy=s.y-firing.y;
g.bullets.push({x:firing.x,y:firing.y,ox:firing.x,oy:firing.y,z:15,vx:vx*10,vy:vy*10,dmg:30,life:1,from:0,pierce:0,src:null,crit:false});
g.updateBullets(.11);
assert.ok(s.hp<320,'a player projectile damages the ship');
g.explode(s.x,s.y,120,400,false,true);
assert.equal(s.hp,0);assert.equal(s.puff,undefined);
assert.deepEqual(events,['pirateShip.spotted','pirateShip.destroyed']);
g.updatePirateShip(2);assert.equal(s.sunk,1);assert.ok(!s.puff);
assert.ok(g.enemies.some(e=>e.type==='blackSail'&&!e.dead));
assert.ok(g.rescueBuddy,'rescue stays available');
assert.equal(make('island').pirateShip,null);
assert.equal(make('skerries',true).pirateShip,null);
assert.equal(make().pirateShip.hp,320);
console.log('PASS: Black Sail spots, warns, can hit or be dodged, takes projectile and blast damage, sinks, and resets independently of the Captain and rescue');
`;
const {outputFiles}=await build({stdin:{contents:source,resolveDir:root},bundle:true,write:false,platform:'node',format:'esm'});
try { await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64')); }
catch(error){console.error(error.message);process.exitCode=1;}
