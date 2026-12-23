import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const source = `
import assert from 'node:assert/strict';
import { Game } from './src/game/game';
import { F_MOVE, F_SIGHT } from './src/game/map';
import { BLACK_SAIL_SINK_SECONDS, blackSailMotion } from './src/game/plush-black-sail-sink';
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
g.updatePirateShip(1);
assert.ok(s.sunk>0 && s.sunk<.5 && !s.puff);
const parts=(u)=>Object.fromEntries(['stern','bow','rig','wake'].map(k=>[k,blackSailMotion(k,u,0)]));
const live=parts(0), fracture=parts(.37), listing=parts(.52), last=parts(.87);
for(const a of Object.values(live))assert.deepEqual(a,{x:0,y:0,z:0,yaw:0,roll:0,alpha:1});
assert.ok(fracture.bow.x-fracture.stern.x>85,'visible split by the middle of the sequence');
assert.ok(fracture.bow.alpha===1&&fracture.stern.alpha===1,'the hull breaks before fading');
assert.ok(fracture.bow.y<0&&fracture.stern.y>0,'opposing drift');
assert.ok(listing.rig.roll<-1,'fore rig visibly tips as one piece');
assert.ok(listing.bow.z<listing.stern.z-30,'bow drifts lower before stern');
assert.ok(last.rig.z<-95&&last.stern.z<-70 && last.bow.alpha<last.stern.alpha);
for(const a of Object.values(parts(1)))assert.equal(a.alpha,0);
g.updatePirateShip(BLACK_SAIL_SINK_SECONDS);assert.equal(s.sunk,1);assert.ok(!s.puff);
for(const hz of [30,45,60,120]){
 const run=make(); const ship=run.pirateShip; const events=[];
 run.onPirateShipEvent=x=>events.push(x);
 run.damagePirateShip(500);run.damagePirateShip(500);
 const hp=run.player.hp;
 for(let i=0;i<Math.round(hz*BLACK_SAIL_SINK_SECONDS)+2;i++)run.updatePirateShip(1/hz);
 assert.equal(ship.sunk,1);
 assert.equal(run.player.hp,hp);
 assert.deepEqual(events,['pirateShip.destroyed']);
}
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
