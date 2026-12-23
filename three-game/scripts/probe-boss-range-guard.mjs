// node scripts/probe-boss-range-guard.mjs
// Use the real raid, damage, status and projection hooks with deterministic sightlines.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { outputFiles } = await build({
  stdin: { resolveDir: fileURLToPath(new URL('../', import.meta.url)), contents: `
    export { Game, P_RING } from './src/game/game';
    export { Grid } from './src/game/physics';
    export { ENEMIES, WEAPONS, BOSS_STATUS_MULT, BOSS_CRIT_CAP, getCharacter } from './src/game/data';
    export { bossRangeReduction, ENEMY_SIGHT_LIMIT, outsideFrame } from './src/game/boss-range-guard';
  ` }, bundle: true, platform: 'node', format: 'cjs', write: false,
});
const lib = {};
new Function('module','require', outputFiles[0].text)(lib,createRequire(import.meta.url));
const { Game, P_RING, Grid, ENEMIES, WEAPONS, BOSS_STATUS_MULT, BOSS_CRIT_CAP, getCharacter,
  bossRangeReduction, ENEMY_SIGHT_LIMIT, outsideFrame } = lib.exports;
const sounds = [];
const input = { touchMode:false, mouseX:-999, mouseY:0, held:new Set(), firing(){return false},
  moveVec(out){out.x=out.y=0}, aimActive(){return false}, consume(){return false} };
const game = new Game({ play(sound){sounds.push(sound)}, beep(){} }, input);
game.startRaid('knife', false, 'island');
game.grid = new Grid(game.map.w, game.map.h, []);
game.barrels = []; game.vehicles = []; game.icewalls = [];
const near = (a,b,note) => assert.ok(Math.abs(a-b)<1e-7, note+': '+a+' vs '+b);
const fixture = (distance, actor='duck', type='goose') => {
  game.mode = 'raid'; game.training = false; game.t = 5;
  game.enemies = []; game.texts = []; game.smokes = []; game.particles = [];
  game.bullets = []; game.booms = []; game.fires = []; game.grenades = []; game.barrels = [];
  game.groundFromScreen = (x,y)=>({x:x*2,y:y*2});
  Object.assign(game.player, { character:getCharacter(actor), x:400, y:800, aim:0, bloom:0,
    vx:0, vy:0, cur:0, weapons:[null,null] });
  const e = game.spawnEnemy(type,400+distance,800);
  Object.assign(e,{ x:400+distance, y:800, armor:0, vis:true, visA:1 });
  sounds.length=0;
  return e;
};
const shoot = (id, critical=false) => {
  const random = Math.random;
  const w = game.makeWeapon(id);
  game.player.weapons[0]=w;
  try {
    Math.random=()=>critical?0:.5;
    game.playerFire(w);
  } finally { Math.random=random; }
  return game.bullets.at(-1);
};
const hit = (e,b,damage=100,explosive=false) => {
  const hp = e.hp;
  game.damageEnemy(e,damage,1,0,!!b?.crit,e.x,e.y,explosive,0,'weapon',b);
  return hp-e.hp;
};
const bosses = Object.values(ENEMIES).filter(def=>def.boss);
assert.equal(bosses.length,14);
assert.ok(bosses.some(boss=>boss.id==='cookieCat'));
for (const boss of bosses) {
  const e = fixture(1200,'duck',boss.id);
  near(hit(e,shoot('rifle')),4,boss.id+' fog');
  assert.equal(e.rangeGuard.percent,96);
  assert.equal(e.rangeGuard.until,6.25);
  near(hit(e,shoot('rifle')),4,boss.id+' repeated');
  assert.equal(sounds.filter(sound=>sound==='shield').length,1);
  assert.equal(game.particles.filter(p=>p.type===P_RING).length,1);
  game.t += .33;
  hit(e,shoot('rifle'));
  assert.equal(sounds.filter(sound=>sound==='shield').length,2);
  game.player.x=e.x-150;
  near(hit(e,shoot('rifle')),100,boss.id+' close again');
  assert.equal(e.rangeGuard,undefined);
}
const rows=[];
for (const d of [200,420,500,590,650,760,900,1000,1100,1300]) {
  const row={distance:d};
  for(const [col,id,actor] of [['normal','rifle','duck'],['precision','sniper','duck'],
    ['specialist','sniper','gull'],['specialistDMR','dmr','gull'],['scout','sniper','scout'],['scoutDMR','dmr','scout']]) {
    const e=fixture(d,actor);
    row[col]=+hit(e,shoot(id)).toFixed(4);
  }
  const blind=fixture(d);
  game.groundFromScreen=(x,y)=>({x:x*.3,y:y*2});
  row.fullyOffscreen=+hit(blind,shoot('rifle')).toFixed(4);
  assert.ok(row.normal<=row.precision && row.precision<=row.specialist);
  assert.equal(row.specialist,row.specialistDMR);
  assert.equal(row.specialist,row.scout);
  assert.equal(row.precision,row.scoutDMR);
  assert.ok(row.fullyOffscreen<=row.normal);
  rows.push(row);
}
assert.equal(rows[1].normal,100);
assert.deepEqual(rows[5],{distance:760,normal:44,precision:57,specialist:66,specialistDMR:66,scout:66,scoutDMR:57,fullyOffscreen:4});
assert.equal(rows[8].specialist,9);
assert.equal(rows[8].precision,7);
assert.equal(rows[8].normal,4);
for (const hidden of [0,.5,1]) for (const [actor,id] of [['duck','rifle'],['duck','sniper'],['gull','sniper']]) {
  let previous=0;
  for (let d=0;d<=ENEMY_SIGHT_LIMIT+20;d++) {
    const amount=bossRangeReduction(d,hidden,getCharacter(actor),id);
    assert.ok(amount>=previous-1e-12 && amount-previous<.009 && amount<1);
    previous=amount;
  }
}
near(outsideFrame({x:160,y:20,r:25},{x:0,y:0},{x:120,y:70}),0,'edge is still visible');
near(outsideFrame({x:210,y:20,r:25},{x:0,y:0},{x:120,y:70}),.5,'camera crossing');
{
  const e=fixture(760);
  game.smokes=[{x:750,y:800,r:30,t:1,dur:4,pulse:0}];
  near(hit(e,shoot('rifle')),4,'smoke');
}
{
  const e=fixture(760,'gull');
  const b=shoot('sniper'), initial=b.dmg; // Pierce reduces b.dmg for subsequent targets.
  assert.equal(b.crit,false);
  game.player.weapons[0]=game.makeWeapon('rifle');
  game.player.x=e.x-130;
  for(let i=0;i<60 && !e.rangeGuard;i++)game.updateBullets(1/120);
  near(e.maxHp-e.hp,initial*.66,'real swept hit, moved and swapped slots');
  assert.equal(e.rangeGuard.percent,34);
}
{
  const e=fixture(1300,'gull');
  const b=shoot('sniper',true);
  e.special='stun';
  near(hit(e,b,10000),e.maxHp*BOSS_CRIT_CAP*.09,'specialist critical + stun capped before shield');
  const scaled=fixture(1300);
  near(hit(scaled,shoot('rifle'),100000),scaled.maxHp*.04,'oversized projectile');
  assert.ok(!scaled.dead);
}
{
  const e=fixture(1150);
  const b=shoot('rifle');
  e.armor=100;
  near(hit(e,b),1.6,'armour after guard');
  near(e.armor,97.6,'no ranged armour bypass');
  e.armor=0;
  const hp=e.hp;
  for(let i=0;i<20;i++)hit(e,b,.5);
  near(hp-e.hp,.4,'fractional chip not rounded up');
  game.damageEnemy(e,20,1,0,false,e.x,e.y,false,0,'ram');
  near(hp-e.hp,20.4,'ram unchanged');
}
{
  const e=fixture(1200);
  const source=shoot('blackstar');
  hit(e,source);
  game.player.x=e.x-180;
  const hp=e.hp;
  for(let i=0;i<60;i++)game.updateEnemy(e,1/60);
  near(hp-e.hp,18*BOSS_STATUS_MULT*.04,'both status ticks keep their original target scale');
  const close=shoot('glock');
  hit(e,close);
  assert.equal(e.burnHit,close);
  hit(e,source);
  assert.equal(e.burnHit,close,'weak distant burn cannot refresh stronger close burn');
  near(e.burnGuardScale,1,'separate burn');
  near(e.radGuardScale,.04,'separate radiation');
}
{
  const e=fixture(1200);
  const b=shoot('rifle');
  delete b.talentWeapon;
  b.vehicle={x:e.x-15,y:e.y};
  game.player.x=e.x-235;
  game.booms.push({x:e.x,y:e.y,r:75,dmg:100,t:.02,bullet:b});
  game.barrels=[{x:e.x+30,y:e.y,dead:false}];
  game.updateBooms(.03);
  near(e.maxHp-e.hp,4,'delayed vehicle splash from original position');
  assert.equal(game.booms.length,1);
  assert.equal(game.booms[0].origin.ox,b.ox,'prop chain preserves source position');
  game.updateBooms(.25);
  near(e.maxHp-e.hp,4+130*(1-.7*Math.max(0,30-e.r)/150)*.04,'second blast');
}
{
  const e=fixture(550);
  game.player.throwables.fire=1;
  game.player.selectedThrowable='fire';
  game.throwGrenade();
  const bottle=game.grenades.at(-1);
  assert.equal(bottle.origin.ox,400);
  Object.assign(bottle,{x:e.x,y:e.y});
  game.player.x=e.x-150;
  game.resolveThrowable(bottle);
  game.fires[0].tickDamage=10;
  game.updateFires(.01);
  near(e.maxHp-e.hp,10*(1-bossRangeReduction(550,0,game.player.character)),'fire zone launch position');
}
{
  const e=fixture(1200,'duck','bandit');
  near(hit(e,shoot('sniper'),15),15,'normal enemy');
  assert.equal(e.rangeGuard,undefined);
  const boss=fixture(1200);
  game.training=true;
  near(hit(boss,shoot('rifle')),100,'training');
  game.training=false;
  game.mode='range';
  near(hit(boss,shoot('rifle')),100,'range');
}
assert.ok(WEAPONS.rifle);
console.log(JSON.stringify({ bosses:bosses.length, retainedDamagePer100:rows,
  sources:['swept projectile + swap','critical cap','armour','fractional pellets','ram','burn + rad',
    'vehicle splash + prop chain','throwable fire','smoke','offscreen','normal mobs + training + range'],
  problems:[] },null,2));
