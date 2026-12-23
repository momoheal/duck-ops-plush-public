// Run from three-game: node scripts/probe-boss-keepsakes.mjs
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../',import.meta.url));
const {outputFiles}=await build({stdin:{resolveDir:root,sourcefile:'keepsake-check.ts',contents:`
import assert from 'node:assert/strict';
import { ENEMIES, AIRMAIL } from './src/game/data';
import { Game } from './src/game/game';
import { bossKeepsake, paintKeepsake } from './src/game/boss-keepsakes';

const bosses=Object.values(ENEMIES).filter(d=>d.boss);
const models=new Set(), zh=new Set(), en=new Set();
let drops=0;
for (const def of Object.values(ENEMIES)) {
  const m=bossKeepsake(def.id);
  if (!def.boss) { assert.equal(m,undefined,def.id); continue; }
  assert.ok(m,def.id);
  const [cn,english]=m.title;
  assert.ok(cn && english && !cn.includes('遗体') && !/remains|corpse/i.test(english));
  zh.add(cn);en.add(english);
  if(def.id==='cookieCat') assert.match(cn,/礼物包/);
  if(def.id==='duckKing') assert.match(cn,/权杖/);
  if(def.id==='broodQueen') assert.match(cn,/蛋/);
  assert.ok(m.parts.length>=8);
  for (const [shape,x,y,z,w,h,d,col,yaw,pitch] of m.parts) {
    assert.ok(['smooth','drum','block'].includes(shape));
    assert.ok([x,y,z,w,h,d,yaw,pitch].every(Number.isFinite));
    assert.ok(Math.min(w,h,d)>0 && z>0);
    assert.match(col,/^#[0-9a-f]{6}$/i);
  }
  // Different silhouettes, not just different tints or names.
  models.add(JSON.stringify(m.parts.map(([shape,x,y,z,w,h,d])=>[shape,x,y,z,w,h,d])));
  let painted=0,depth=0;
  const ctx={save(){depth++},restore(){depth--},translate(){},rotate(){},beginPath(){},ellipse(){},fillRect(){painted++},fill(){painted++}};
  paintKeepsake(ctx,{x:0,y:0},m);
  assert.equal(painted,m.parts.length+1);
  assert.equal(depth,0);
}
for(const unique of [models,zh,en]) assert.equal(unique.size,bosses.length);
for (const difficulty of ['normal','hero']) {
  const game=new Game({play(){},beep(){}},{touchMode:false,held:new Set(),consume:()=>false});
  game.startRaid('assault',false,'bedroom','duck',undefined,undefined,[],[],undefined,{difficulty});
  for(const def of bosses) {
    const e=game.spawnEnemy(def.id,1285,690);
    const before=game.containers.length;
    for(let i=0;i<2;i++) game.damageEnemy(e,99999,1,0,false,e.x,e.y);
    assert.ok(e.dead);
    assert.equal(game.stats.killsBy[def.id],1);
    assert.equal(game.containers.length,before+1);
    const c=game.containers[before];
    assert.ok(c.body && c.type==='body' && c.etype===def.id);
    assert.equal(c.name,bossKeepsake(def.id).title[0]);
    assert.equal(c.items.length,6);
    assert.equal(c.revealed,0);
    assert.equal(game.contDist(c,c.x+44,c.y),32);
    assert.ok(c.items.some(it=>it.def.id===def.encounter.trophy.id),def.id);
    if(def.id==='blackSail'){
      assert.equal(c.items[0].def.id,AIRMAIL.key.id);
      assert.ok(c.items.some(it=>it.def.id===AIRMAIL.chart.id));
    }
    drops++;
  }
}
console.log('PASS: distinct boss keepsakes; bilingual names, 3D recipes, 2D projections, both difficulties, one searchable six-slot drop with trophy; pirate key & chart retained.',{bosses:bosses.length,drops});
`},bundle:true,write:false,platform:'node',format:'esm',define:{'import.meta.env':'{}'},loader:{'.webp':'dataurl'}});
try { await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64')); }
catch(err) { console.error(err.message,err.stack?.match(/:\d+:\d+\)/)?.[0]); process.exitCode=1; }
