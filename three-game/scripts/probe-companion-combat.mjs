import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const {outputFiles}=await build({stdin:{resolveDir:root,contents:`
import assert from 'node:assert/strict';
import { Game } from './src/game/game';
import { CHARACTERS, WEAPONS } from './src/game/data';
import { Grid, F_MOVE, F_SIGHT, F_BULLET } from './src/game/map';
const ids=CHARACTERS.map(c=>c.id), output=[];
let action='';
const input={mouseX:-1000, moveVec(out){out.x=out.y=0}, consume(k){if(k!==action)return false;action='';return true}, firing(){return false}, held:new Set()};
function make(lead='duck',squad=['pilot','tank']){
  const g=new Game({play(){},beep(){}},input);
  g.startRaid('assault',false,'mausoleum',lead,undefined,undefined,[],ids,undefined,{squadIds:squad});
  g.enemies.length=0;g.vehicles.length=0;g.icewalls.length=0;g.activeVehicle=null;
  // Controlled empty collision field, followed by a deliberately inserted wall.
  g.grid.los=()=>true; g.grid.resolve=()=>{}; g.grid.raycast=()=>false; g.squadSpace=()=>true;
  g.player.x=500;g.player.y=500;g.player.aim=0;
  for(const m of g.squad.members){m.x=458;m.y=500+(m.slot?-38:38);m.aimAngle=0;}
  return g;
}
function checkShot(g, tick, actor, enemy){
  let fired=0, prev=actor.ammo, reloaded=false;
  const hp=enemy.hp;
  for(let i=0;i<240;i++){
    g.t+=1/60; tick(1/60);
    if(actor.ammo<prev) fired++;
    if(i>5&&actor.ammo>prev) reloaded=true;
    prev=actor.ammo;g.updateBullets(1/60);
  }
  assert.ok(fired>=2 && enemy.hp<hp && reloaded,JSON.stringify({actor, ended:g.ended, p:g.player.x, dead:g.player.dead, vehicle:!!g.activeVehicle,rt:g.t, fireTarget:g.companionTarget(actor.x,actor.y,{weapon:actor.weapon??'mp9'})?.type,fired,reloaded,hp,after:enemy.hp}));
  assert.equal(g.stats.shots,0);assert.equal(g.stats.hits,0);
  return {fired,hpLost:+(hp-enemy.hp).toFixed(2),reloaded};
}
for(const id of ids){
  const g=make(id==='duck'?'pilot':'duck',[id]);
  const [m]=g.squad.members; m.ammo=1;
  const e=g.spawnEnemy('bandit',630,m.y);e.hp=e.maxHp=1000;e.armor=0;
  output.push({mode:'deploy',id,...checkShot(g,dt=>g.squad.tick(dt),m,e)});
}
{
  const g=make();
  const a=g.rescueBuddy;a.rescued=true;a.x=475;a.y=500;a.aimAngle=0;a.ammo=1;
  const e=g.spawnEnemy('bandit',650,500);e.hp=e.maxHp=1000;e.armor=0;
  output.push({mode:'rescue',id:a.characterId,...checkShot(g,dt=>g.updateRescueBuddy(dt),a,e)});
}
{
  const g=make(),[m,n]=g.squad.members,p=g.player,a=g.rescueBuddy;
  a.rescued=true;a.x=490;a.y=575;
  g.grid.los=(x,y)=>y!==n.y;
  g.spawnEnemy('bandit',600,540);
  g.grid.los=()=>false;
  g.squad.tick(1/60);
  assert.equal(g.bullets.length,0,'blocked target cannot be fired at');
  g.grid.los=()=>true;g.enemies.length=0;
  g.icewalls.push({x:559,y:m.y,r:10,hp:25,dead:false});
  const frost=g.spawnEnemy('bandit',650,m.y);
  assert.equal(g.companionTarget(m.x,m.y,{weapon:m.weapon}),undefined,'ice blocks aim');
  g.icewalls.length=0; g.enemies.length=0;
  g.bullets.push({x:m.x-32,y:m.y,ox:m.x-32,oy:m.y,vx:480,vy:0,life:1,from:1,dmg:30,pierce:0,src:null,crit:false});
  g.updateBullets(.1);
  assert.ok(m.hp<m.maxHp&&n.hp===n.maxHp&&p.hp===p.maxHp,'enemy shot damages teammate only');
  const mhp=m.hp; a.hp=2; n.hp=4;
  p.bandages=2;p.medkits=1;
  g.grid.los=(x,y,ex,ey)=>ey!==n.y;
  action='heal';
  for(let i=0;i<90;i++)g.updatePlayer(1/60);
  assert.equal(p.bandages,1);assert.equal(m.hp,Math.min(mhp+20,m.maxHp));
  assert.equal(n.hp,4,'no healing through wall');assert.equal(a.hp,22,'rescued gets real healing');
  assert.equal(p.hp,p.maxHp,'full player HP ate no ally heal');
  p.hp=40; a.hp=1; n.hp=0;
  action='heal';
  for(let i=0;i<137;i++)g.updatePlayer(1/60);
  assert.equal(p.medkits,0);assert.equal(p.hp,Math.min(130,p.maxHp));assert.equal(a.hp,46);
  assert.equal(n.hp,0,'treatment does not revive retired squad member');
  a.hp=20;p.hp=p.maxHp;
  action='heal'; g.updatePlayer(1/60);
  a.y+=300;
  for(let i=0;i<90;i++)g.updatePlayer(1/60);
  assert.equal(p.bandages,1,'item not spent when recipient leaves');
  output.push({mode:'heal',bandageAlly:20,medkitAlly:45,wallBlocks:true,fullLeaderCanHeal:true,departedRecipientNoSpend:true,retiredNotRevived:true});
}
console.log(JSON.stringify(output,null,2));
`.replace("import { Grid, F_MOVE, F_SIGHT, F_BULLET } from './src/game/map';","")},bundle:true,platform:'node',format:'esm',write:false});
try { await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64')); } catch(e) { console.error(e.message); process.exitCode=1; }
