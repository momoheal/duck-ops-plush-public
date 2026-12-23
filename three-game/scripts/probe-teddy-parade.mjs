import { build } from 'esbuild';
const content = `
import { Game } from './src/game/game';
import { Grid, Nav } from './src/game/physics';
const verify=(x,s)=>{if(!x)throw new Error(s)};
function run(phase=0,roll=0){
const g=new Game({play(){},beep(){}},{touchMode:false,moveVec(o){o.x=o.y=0},consume(){return false}});
g.startRaid('knife',false,'playland');g.grid=new Grid(g.map.w,g.map.h,[]);g.nav=new Nav(g.map.w,g.map.h,g.grid);g.enemies.length=g.vehicles.length=0;
const e=g.spawnEnemy('teddyBear',1200,900), p=g.player;
Object.assign(e,{canSee:true,honkCd:0,chargeCd:0,castCount:0,phase});
Object.assign(p,{x:1400,y:900,maxHp:999,hp:999,armor:0,rollT:roll});
g.prepareBossSkill(e,0,200,0);
verify(e.teddyParade?.pads.length===(phase?4:3),'ordered targets');
g.updateEnemy(e,1.25);
verify(p.hp===999 && e.teddyParade.next===0,'early damage');
g.updateEnemy(e,.10);
verify(e.teddyParade.next===1 && (roll?p.hp===999:p.hp<999),'first beat or dodge');
for(let i=0;i<240&&e.teddyParade;i++) g.updateEnemy(e,1/60);
verify(!e.teddyParade,'no leftover attack');
e.honkCd=0;
g.prepareBossSkill(e,0,200,0);
verify(e.castSkill==='fissure' && !!e.special,'previous alternate preserved');
}
run();run(1);run(0,1);
`;
const {outputFiles}=await build({stdin:{contents:content,resolveDir:process.cwd()},format:'esm',platform:'node',bundle:true,write:false});
await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
console.log('Teddy parade: normal, rage, roll immunity, windup, cleanup and fissure alternation verified');

