import {build} from 'esbuild';
const contents = `
import { Game } from './src/game/game';
import { Grid, Nav } from './src/game/physics';
import {tickCookieCat} from './src/game/cookie-cat-fight';
import { bossReadCue } from './src/game/boss-readability';
import { tickBossLink } from './src/game/boss-links';
let checks = 0;
function assert(v,msg) { if (!v) throw Error(msg); checks++; }
function setup(map, phase, skill, dist=200) {
  const game=new Game({play(){},beep(){}},{touchMode:false,moveVec(o){o.x=o.y=0},consume(){return false}});
  game.startRaid('knife',false,map);
  game.grid=new Grid(game.map.w,game.map.h,[]);game.nav=new Nav(game.map.w,game.map.h,game.grid);
  game.enemies.length=game.vehicles.length=0;
  const e=game.spawnEnemy(map==='island'?'goose':'cookieCat',900,500);
  const count=skill?e.def.encounter.phaseCycles[phase].indexOf(skill):0;
  assert(count>=0,'registered cue '+skill);
  Object.assign(e,{canSee:true,honkCd:0,chargeCd:0,castCount:count,phase});
  Object.assign(game.player,{x:e.x+dist,y:e.y,hp:999,maxHp:999,armor:0});
  const read=(en=false)=>bossReadCue(map,e,en);
  assert(!read(),'no idle hint');
  game.prepareBossSkill(e,0,dist,0);
  assert(!bossReadCue('playland',e,false) && !bossReadCue(map==='island'?'bedroom':'island',e,false),'wrong map');
  assert(!bossReadCue(map,{...e,dead:true},false),'dead');
  assert(skill==='cookieVolley'?read()?.beat==='active':read()?.beat==='wind' && read().fill===0,'early wind '+e.type+':'+e.castSkill);
  assert(read(true).label!==read(false).label,'bilingual');
  return {g:game,e,read,step:(dt)=>game.updateSpecial(e,dt,200,0)};
}
for (const phase of [0,1]) {
  for (const dodge of [false,true]) {
    const {g,e,read,step}=setup('island',phase);
    for (let i=1;i<=3;i++) {
      assert(read().label.includes(i+'/3') && read().fill===0,'beat '+i);
      step(e.specialT-.11);assert(read().beat==='soon' && read().fill>read().split,'beat near');
      step(.12);
    }
    assert(read()?.beat==='wind' && read(true).label.includes('Echo'),'footprint link');
    tickBossLink(g,e,e.link.duration-.12);
    assert(read()?.beat==='soon','link near');
    if (dodge) g.player.y+=160;
    tickBossLink(g,e,.14);
    if (dodge) {
      assert(read()?.beat==='counter' && e.special==='stun','real counter after miss');
      step(.71);assert(!read(),'stun expires');
    } else assert(!read(),'no false counter on hit');
  }
  for (const [skill,label,dist] of [['cookieBox','Box Peekaboo',120],['cookieToy','Gift Slide',200],
      ['cookieTreat','Cookie Bait',200],['cookiePounce','Pounce',200],
      ['cookieSwipe','Quick Swipe',70],['cookieVolley','Cookie Volley',235]]) {
    const {g,e,read}=setup('bedroom',phase,skill,dist);
    const cast=e.catFight;
    assert(read(true).label.includes(label),'move-specific text: '+label);
    if(skill==='cookieVolley'){
      assert(cast.step==='act' && cast.cookies.length===(phase?7:5),'cookies visible immediately');
      tickCookieCat(g,e,2,{x:0,y:0}); assert(!read(),'no post-volley warning');
      continue;
    }
    tickCookieCat(g,e,cast.duration-.08,{x:0,y:0});assert(read()?.beat==='soon','cat near');
    tickCookieCat(g,e,.09,{x:0,y:0});
    if(skill!=='cookieTreat') {
      assert(read()?.beat==='active','active '+label);
      tickCookieCat(g,e,2.15,{x:0,y:0});assert(!read(),'no fake counter for attacks');
    } else assert(!read(),'bait timeout gives no fake counter');
  }
}
console.log(checks+' boss HUD checks passed: both phases, quake x3, hit/miss echoes, six unique cat cues, timeout, locale, map and death filters');
`;
const {outputFiles}=await build({stdin:{contents,resolveDir:process.cwd()},format:'esm',platform:'node',bundle:true,write:false});
try { await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64')); }
catch (error) { console.error(error.message);process.exitCode=1; }

