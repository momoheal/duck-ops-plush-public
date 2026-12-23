import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const {outputFiles}=await build({
  stdin: {resolveDir:root,contents:`
import { Game } from './src/game/game';
import { CHARACTERS, EXTRACT_TIME } from './src/game/data';
import { RAID_MAPS, F_MOVE } from './src/game/map';
import { Nav } from './src/game/physics';
import { RESCUE_SECONDS } from './src/game/rescue';
import { CAMPAIGN_SHELTERS, campaignRescue, requiresCampaignRescue } from './src/game/campaign-rescue';
const expect=(ok,msg)=>{if(!ok)throw new Error(msg)};
const results=[];
const unlocked=CHARACTERS.map(c=>c.id);
let interact=false;
const input={consume:k=>k==='interact'&&interact?(interact=false,true):false};
const make=(map,lead='duck',options={})=>{
  const g=new Game({play(){},beep(){}},input);
  g.startRaid('assault',false,map,lead,undefined,undefined,[],unlocked,undefined,options);
  return g;
};
for(const map of RAID_MAPS.filter(z=>z.id!=='vehicleRange')){
  const g=make(map.id,'duck',map.id==='bedroom'?{bedroomIntro:'en'}:{});
  const buddy=g.rescueBuddy, ctx=map.id;
  if (!requiresCampaignRescue(ctx)) {
    expect(!buddy && !g.map.rescue && !CAMPAIGN_SHELTERS[ctx],ctx+': unexpected companion');
    results.push({map:ctx,buddy:null});
    continue;
  }
  if(g.raidStarter)g.releaseRaidStarter(g.raidStarter);
  expect(buddy&&!buddy.rescued,ctx+': missing target after unlock');
  expect(buddy.unlocksCharacter===!!g.map.rescue,ctx+': changed old unlock economy');
  let pos=g.map.rescue??CAMPAIGN_SHELTERS[map.id];
  expect(pos&&buddy.characterId===pos.characterId,ctx+': wrong default buddy');
  const role=campaignRescue(map.id,g.map.rescue,new Set([buddy.characterId,'scout','chick']));
  expect(role&&!['scout','chick',buddy.characterId].includes(role.characterId)&&!role.unlocksCharacter,ctx+': party conflict');
  const bosses=[...new Set(map.bosses?.length?map.bosses:[map.boss])];
  for(let i=0;i<bosses.length;i++){
    const e=g.enemies.find(e=>e.def.boss&&!e.dead&&bosses.includes(e.type));
    expect(e,ctx+': missing boss '+i);
    g.killEnemy(e,0,0);
  }
  expect(bosses.every(id=>g.stats.killsBy[id]>0),ctx+': boss receipt');
  if(map.id==='airbase')for(const v of g.vehicles.filter(v=>v.kind==='antiair'&&v.hostile))g.hitVehicle(v,999999);
  const nav=new Nav(g.map.w,g.map.h,g.grid);
  nav.compute(buddy.x,buddy.y);
  expect(g.vehicleSpace(buddy.x,buddy.y,14,null,F_MOVE),ctx+': blocked cage');
  const stands=[];
  for(const radius of [43,52,62])for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=buddy.x+Math.cos(a)*radius,y=buddy.y+Math.sin(a)*radius;
    if(g.vehicleSpace(x,y,g.player.r,null,F_MOVE)&&g.grid.los(x,y,buddy.x,buddy.y,F_MOVE))stands.push({x,y});
  }
  expect(stands.length>0,ctx+': cannot reach lock');
  const linkedSpawns=g.map.spawns.filter(p=>nav.dist[nav.idx(p.x,p.y)]<1e9).length;
  if(map.id!=='skerries')expect(linkedSpawns>=1,ctx+': no connected arrival');
  const exit=g.extracts.find(e=>nav.dist[nav.idx(e.x,e.y)]<1e9) ?? (map.id==='skerries'?g.extracts[0]:undefined);
  expect(exit,ctx+': no connected active extraction');
  Object.assign(g.player,stands[0]);interact=true;g.updateRescueInteraction(.55);
  expect(!buddy.rescued&&g.rescuing,ctx+': did not start untying');
  g.player.x=buddy.x+110;g.updateRescueInteraction(.1);
  expect(!g.rescuing&&buddy.progress===0,ctx+': failed to interrupt');
  Object.assign(g.player,stands[0]);interact=true;g.updateRescueInteraction(RESCUE_SECONDS);
  expect(buddy.rescued&&!g.buildResult().rescuedCharacter,ctx+': receipt prematurely issued');
  Object.assign(g.player,{x:exit.x,y:exit.y});
  Object.assign(buddy,{x:exit.x+exit.r+120,y:exit.y});
  g.exWaves.add(exit.id);
  g.updateExtraction(EXTRACT_TIME+1);
  expect(!g.ended,ctx+': extraction did not wait for buddy');
  Object.assign(buddy,{x:exit.x,y:exit.y});g.updateExtraction(.1);
  const r=g.buildResult();
  expect(r.outcome==='extract'&&r.rescuedCharacter===buddy.characterId&&r.rescueUnlock===buddy.unlocksCharacter,ctx+': missing safe rescue');
  results.push({map:map.id,buddy:buddy.characterId,unlocks:buddy.unlocksCharacter,stands:stands.length,linkedSpawns,totalSpawns:g.map.spawns.length,bosses,exit:exit.id,x:buddy.x,y:buddy.y});
}
const party=make('mausoleum','hamster',{squadIds:['scout','chick']});
expect(party.rescueBuddy.characterId==='rabbit'&&!party.rescueBuddy.unlocksCharacter,'actual deployed squad duplication');
const t=new Game({play(){},beep(){}},input);t.startRaid('assault',true);
expect(!t.rescueBuddy,'tutorial unexpectedly spawned a rescue task');
console.log(JSON.stringify(results,null,2));
`},
  write:false,bundle:true,platform:'node',target:'node20',format:'esm',logLevel:'silent'
});
await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
