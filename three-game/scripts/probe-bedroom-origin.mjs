// Runs against the real campaign, save and map code, without a browser profile.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const {outputFiles}=await build({
  stdin:{resolveDir:fileURLToPath(new URL('../',import.meta.url)),contents:`
    export * from './src/game/origin-progress';
    export { defaultSave, loadSave } from './src/game/storage';
    export { getRaidMap, RAID_MAPS, F_MOVE } from './src/game/map';
    export { Game } from './src/game/game';
    export { EXTRACT_TIME } from './src/game/data';
    export { requiresCampaignRescue } from './src/game/campaign-rescue';
  `},bundle:true,platform:'node',format:'esm',write:false,
});
const {CAMPAIGN_MAPS:ids, CAMPAIGN_ZONES:zones, settleOrigin, suggestedZone, zoneLocked, campaignComplete,
  defaultSave, loadSave, getRaidMap, RAID_MAPS, F_MOVE, Game, EXTRACT_TIME, requiresCampaignRescue} =
  await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
const valid=(mapId,override={})=>{
  const m=getRaidMap(mapId), required=m.bosses?.length?m.bosses:[m.boss];
  return {mapId,mode:'raid',training:false,outcome:'extract',rescuedCharacter:'pilot',
    killsBy:Object.fromEntries(required.map(id=>[id,1])),
    extraction:{healthRatio:1,kills:1,bossKills:required.length},...override};
};
assert.deepEqual(ids,['bedroom','spool','island','skerries','harbor','foundry','playland','hatchery','desert','outpost','airbase','mausoleum']);
assert.equal(ids.length,RAID_MAPS.length-1);
let raw=null;
globalThis.localStorage={getItem:key=>key==='duckops3d.save.v1'&&raw?JSON.stringify(raw):null};
const open=s=>zones.filter(z=>!zoneLocked(z,s)).map(z=>z.id);
for(const extracts of [0,1,99,999]){
 const old=defaultSave(); old.extracts=extracts;
 assert.deepEqual(open(old),['bedroom']);
}
raw={extracts:80,stash:997101,characterId:'pilot',unlockedCharacters:['pilot','duck'],
 scores:ids.map(mapId=>({outcome:'extract',mapId,score:99})),originEnding:true};
let old=loadSave();
assert.equal(old.stash,997101);assert.equal(old.characterId,'pilot');assert(old.originEnding);
assert.deepEqual(old.originClears,ids);assert.deepEqual(old.linearClears,[]);assert.deepEqual(open(old),['bedroom']);
raw={...old,linearClears:['bedroom','spool','mausoleum']};
assert.deepEqual(loadSave().linearClears,['bedroom','spool']);
raw={...old,linearClears:['bedroom','island'],originClears:['bedroom','island'],storyRescues:{bedroom:'pilot',spool:'scout',island:'chick',skerries:'pilot'}};
const bridge=loadSave();
assert.deepEqual(bridge.linearClears,['bedroom','island']);
assert.deepEqual(bridge.storyRescues,{island:'chick'});
assert.deepEqual(open(bridge),['bedroom','spool','island']);
assert.equal(suggestedZone(bridge),'spool');
const migratedFarm=settleOrigin(bridge,valid('spool',{rescuedCharacter:undefined}));
assert.deepEqual(migratedFarm.progress.linearClears,['bedroom','spool','island']);
assert.equal(migratedFarm.next,'skerries');
assert.deepEqual(migratedFarm.progress.storyRescues,{island:'chick'});
raw={...bridge,linearClears:['bedroom','island','spool','skerries'],storyRescues:{island:'invalid',skerries:'pilot',harbor:'gull'}};
assert.deepEqual(loadSave().linearClears,ids.slice(0,4));
assert.deepEqual(loadSave().storyRescues,{skerries:'pilot'});
assert.deepEqual(open({...old,debugMode:true}),ids);
assert(zoneLocked(getRaidMap('vehicleRange'),{...old,debugMode:true}));

let save=defaultSave(), receipts=0;
for(const [index,mapId] of ids.entries()){
  assert.equal(suggestedZone(save),mapId);
  assert.deepEqual(open(save),ids.slice(0,index+1));
  const rescueRequired=requiresCampaignRescue(mapId);
  const cases=[
   [{...valid(mapId),killsBy:{}},[false,true,false]],
   ...(rescueRequired ? [
    [{...valid(mapId),rescuedCharacter:undefined},[true,false,false]],
    [{...valid(mapId),rescuedCharacter:[]},[true,false,false]],
    [{...valid(mapId),rescuedCharacter:'duck'},[true,false,false]],
   ] : []),
   [{...valid(mapId),killsBy:{},rescuedCharacter:undefined},[false,false,false]],
   [{...valid(mapId),outcome:'dead',extraction:null},[true,true,false]],
   [{...valid(mapId),outcome:'mia',extraction:null},[true,true,false]],
   [{...valid(mapId),extraction:null},[true,true,false]],
  ];
  const noProgress=(r,s=save)=>{const x=settleOrigin(s,r);assert.deepEqual(x.progress,{});assert.deepEqual(x.scenes,[]);return x;};
  for(const [r,flags] of cases){
   const o=noProgress(r).objectives;assert.deepEqual([o.boss,o.rescue,o.cleared],flags);receipts++;
  }
  const next=ids[index+1];
  if(next)assert.equal(noProgress(valid(next)).objectives,undefined);
  assert.equal(noProgress(valid(mapId,{training:true})).objectives,undefined);
  assert.equal(noProgress(valid(mapId,{deployment:{debugMode:true}})).objectives,undefined);
  assert.equal(noProgress(valid(mapId),{...save,debugMode:true}).objectives,undefined);
  if((getRaidMap(mapId).bosses?.length ?? 0)>1) noProgress(valid(mapId,{killsBy:{[getRaidMap(mapId).boss]:1}}));
  const result=settleOrigin(save,valid(mapId,{rescuedCharacter:rescueRequired?'pilot':undefined}));
  assert.equal(result.next,next);
  assert.deepEqual(result.scenes,next?[mapId]:[mapId,'home']);
  assert.deepEqual(result.objectives,{boss:true,rescue:rescueRequired,cleared:true,rescueRequired});
  assert.equal(result.progress.storyRescues[mapId],rescueRequired?'pilot':undefined);
  raw={...save,...result.progress,extracts:save.extracts+1};save=loadSave();
  assert.equal(noProgress(valid(mapId)).objectives,undefined);
}
assert(campaignComplete(save.linearClears)); assert(save.originEnding);
assert.deepEqual(open(save),ids);

const input={held:new Set(),mouseX:-1000,mouseY:-1000,moveVec(v){v.x=0;v.y=0},aimActive:()=>false,firing:()=>false,consume:()=>false};
const g=new Game({play(){},beep(){}},input);
const positive=[];
for(const [difficulty,intro,hz] of [['normal','zh',30],['normal','en',60],['normal','zh',120]]){
 g.startRaid('knife',false,'bedroom','duck',{},undefined,[],['duck'],undefined,{difficulty,bedroomIntro:intro});
 assert.equal(g.extracts.length,1); assert.equal(g.extracts[0].id,'A');
 input.moveVec=v=>{v.x=0;v.y=g.player.y<1000?1:0};
 for(let i=0;i<hz*(EXTRACT_TIME+4)&&!g.ended;i++)g.update(1/hz);
 assert.equal(g.outcome,'extract');
 assert.equal(g.stats.kills,0);
 assert(!settleOrigin(defaultSave(),valid('bedroom',{killsBy:g.stats.killsBy,rescuedCharacter:undefined})).objectives.cleared);
 positive.push([hz,g.exProg]);
}
console.log(JSON.stringify({qualifiedStages:ids.length,negativeReceiptCases:receipts,legacyAlbumPreserved:true,
  order:ids,legacyFarmGapPreserved:true,rescueReceiptsOnly: Object.keys(save.storyRescues).length,
  nextStageDefault:ids.at(-1),jumpsBlocked:true,firstLevelCanExtractWithoutClearing:positive}));

