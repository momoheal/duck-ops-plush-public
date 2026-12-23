// The real roster, receipt and Game deployment code, with no writes to player storage.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const {outputFiles}=await build({stdin:{resolveDir:fileURLToPath(new URL('../',import.meta.url)),contents:`
  export { Game } from './src/game/game';
  export { CHARACTERS, EXTRACT_TIME } from './src/game/data';
  export { extractedRoster, RESCUE_SECONDS } from './src/game/rescue';
  export { loadSave } from './src/game/storage';
  export { squadEligible, squadUnlocked, squadRescueCount, SQUAD_RESCUE_TOTAL } from './src/game/squad';
`},bundle:true,platform:'node',format:'esm',write:false});
const { Game, CHARACTERS, EXTRACT_TIME, extractedRoster, RESCUE_SECONDS, loadSave,
  squadEligible, squadUnlocked, squadRescueCount, SQUAD_RESCUE_TOTAL } =
  await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
const heroes=CHARACTERS.map(c=>c.id);
const buddies=heroes.filter(id=>id!=='duck');
assert.equal(SQUAD_RESCUE_TOTAL,7);
for(let bits=0;bits<(1<<buddies.length);bits++) {
  const crew=buddies.filter((_,i)=>bits & (1<<i));
  const roster=['duck',...crew,...crew,'fake'];
  assert.equal(squadRescueCount(roster),crew.length);
  assert.equal(squadUnlocked(roster),crew.length===buddies.length);
}
const six=heroes.filter(id=>id!=='rabbit');
assert.equal(squadUnlocked(six),false);
let raw={unlockedCharacters:six,squadIds:['gull','pilot'],characterId:'gull'};
globalThis.localStorage={getItem:key=>key==='duckops3d.save.v1'?JSON.stringify(raw):null};
assert.deepEqual(loadSave().squadIds,['gull','pilot'],'Keep legacy selection dormant even if the leader changed');
assert.equal(squadUnlocked(loadSave().unlockedCharacters),false);
raw={...raw,unlockedCharacters:heroes,characterId:'duck'};
assert.equal(squadUnlocked(loadSave().unlockedCharacters),true);
assert.deepEqual(loadSave().squadIds,['gull','pilot'],'Do not make old complete players recruit again');
const input={consume:()=>false,held:new Set()};
const g=new Game({play(){},beep(){}},input);
const modes=[];
function start(mapId,roster,squadIds, training=false, lead='duck'){
  g.startRaid('assault',training,mapId,lead,undefined,undefined,[],roster,undefined,{squadIds});
  return g;
}
for(const mapId of ['outpost','airbase','mausoleum']){
  assert(squadEligible(mapId),mapId);
  for(const [name,roster] of [['new',['duck']],['partial',six],['complete',heroes]]){
    start(mapId,roster,['pilot','tank','pilot','duck','rabbit']);
    assert.deepEqual(g.squad?.members.map(m=>m.id),name==='complete'?['pilot','tank']:undefined);
    modes.push(mapId+':'+name);
  }
}
assert(!start('playland',heroes,['pilot','tank']).squad,'full roster still solo on single-boss maps');
assert(!start('outpost',heroes,['pilot','tank'],true).squad,'full roster still solo in training');
const authoredMaps={island:'chick',skerries:'pilot',harbor:'gull',foundry:'tank',playland:'hamster',hatchery:'scout',desert:'rabbit'};
const permanent=[];
function saveExtraction(g, opts={}){
  const buddy=g.rescueBuddy;
  assert(buddy&&!buddy.rescued);
  if(g.raidStarter)g.releaseRaidStarter(g.raidStarter);
  const ex=g.extracts[0];
  assert(ex,'active exit');
  g.player.x=buddy.x;
  g.player.y=buddy.y;
  input.consume=k=>k==='interact';
  assert(g.updateRescueInteraction(RESCUE_SECONDS+.1));
  input.consume=()=>false;
  assert(buddy.rescued,'real interaction');
  assert.equal(g.buildResult().rescuedCharacter,undefined,'Not earned before extraction');
  if(opts.fail){
    g.finish('mia');return g.buildResult();
  }
  g.player.x=ex.x;g.player.y=ex.y;
  buddy.x=ex.x;buddy.y=ex.y;
  g.exWaves.add(ex.id);
  g.updateExtraction(EXTRACT_TIME+.1);
  const r=g.buildResult();
  assert.equal(r.outcome,'extract');assert(r.extraction);
  return r;
}
let roster=['duck'];
for(const [mapId,id] of Object.entries(authoredMaps)){
  start(mapId,roster,['pilot','tank']);
  assert.equal(g.rescueBuddy.characterId,id);
  const r=saveExtraction(g);
  assert.equal(r.rescueUnlock,true);
  roster=extractedRoster(roster,r);
  permanent.push(r.rescuedCharacter);
  assert.equal(squadUnlocked(roster),id==='rabbit');
}
start('outpost',six,['pilot','tank']);
const temporary=saveExtraction(g);
assert.equal(temporary.rescueUnlock,false);
assert.strictEqual(extractedRoster(six,temporary),six);
start('desert',six,['pilot','tank']);
const lost=saveExtraction(g,{fail:true});
assert.strictEqual(extractedRoster(six,lost),six);
const positive={mode:'raid',training:false,outcome:'extract',extraction:{},rescuedCharacter:'rabbit',rescueUnlock:true};
for(const bad of [{outcome:'mia'},{outcome:'dead'},{training:true},{mode:'range'},{extraction:undefined},
  {rescueUnlock:false},{rescueUnlock:undefined},{rescuedCharacter:'duck'},{rescuedCharacter:'fake'},{rescuedCharacter:undefined}])
  assert.strictEqual(extractedRoster(six,{...positive,...bad}),six);
assert.strictEqual(extractedRoster(heroes,positive),heroes,'Already full: no second roster transition');
console.log(JSON.stringify({rosterMasks:128,modes,permanent,temporaryRejected:temporary.rescuedCharacter,
  failedRejected:true,invalidReceiptCases:10,standbyPreserved:true,noSoloOrTutorialParty:true},null,2));

