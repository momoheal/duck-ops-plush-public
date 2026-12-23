// Isolated, deterministic checks: no browser profile or user save is modified.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const { outputFiles } = await build({
  stdin: { resolveDir: fileURLToPath(new URL('../', import.meta.url)), contents: `
    export * from './src/game/home-keepsakes';
    export * from './src/game/origin-progress';
    export { Game } from './src/game/game';
    export { RaidDialogue } from './src/game/dialogue';
    export { LOOT } from './src/game/data';
    export { getRaidMap } from './src/game/map';
    export { campaignStory } from './src/game/bedroom-campaign-story';
    export { defaultSave, loadSave } from './src/game/storage';
    export { requiresCampaignRescue } from './src/game/campaign-rescue';
  ` }, loader: { '.webp':'empty', '.png':'empty', '.jpg':'empty' },
  bundle: true, platform: 'node', format: 'esm', write: false,
});

try {
  const { Game, RaidDialogue, LOOT, keepsakes, chapterKeepsake, homeStitches, CAMPAIGN_MAPS,
    getRaidMap, campaignStory, settleOrigin, defaultSave, loadSave, requiresCampaignRescue } =
    await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
  assert.deepEqual(Object.keys(homeStitches).sort(),[...CAMPAIGN_MAPS].sort());
  assert.equal(chapterKeepsake('vehicleRange'), undefined);
  assert.equal(new Set(keepsakes.map(k=>k.id)).size,22);
  const state=defaultSave();
  const g=new Game({play(){},beep(){}},{mouseX:0,consume(){return false},held:new Set()});
  g.startRaid('assault',false,'bedroom','duck');
  g.enemies.length=0;
  function take(id){
    const it={def:LOOT.find(d=>d.id===id),revealed:true,taken:false,at:0};
    g.revealItem(g.containers[0],it);
    g.updateDialogue(.45);
    return it;
  }
  for(const k of keepsakes){
    g.dialogue=new RaidDialogue();
    g.player.backpack=[];
    const it=take(k.id);
    assert.equal(it.taken,true);
    assert.equal(it.def.name,k.name.zh);
    assert.equal(it.def.icon,'snug:'+k.id);
    assert.equal(g.dialogue.line.speaker,'duck');
    assert.equal(g.dialogue.line.chat.zh,k.zh);
    assert.equal(g.dialogue.line.chat.en,k.en);
    assert.doesNotMatch(k.name.en+k.en,/[\u3400-\u9fff]/);
    g.dialogue.update(3,false,false);
    take(k.id);
    assert.notEqual(g.dialogue.line?.key,'keepsake.'+k.id);
  }
  g.dialogue=new RaidDialogue();
  g.player.backpack=Array(g.player.capacity).fill({def:LOOT.find(d=>d.id==='heart')});
  assert.equal(take('sock').taken,false);
  assert.notEqual(g.dialogue.line?.key,'keepsake.sock');
  g.player.backpack=[];
  assert.equal(take('sock').taken,true);
  assert.equal(g.dialogue.line.key,'keepsake.sock');
  g.dialogue=new RaidDialogue();
  g.training=true;
  take('brain');
  assert.equal(g.dialogue.line,undefined);
  g.training=false;
  for(const mapId of CAMPAIGN_MAPS){
    const k=chapterKeepsake(mapId);
    const d=new RaidDialogue();
    d.keepsake(k,'pilot',true);
    d.update(.5,true,true);
    assert.equal(d.line,undefined);
    d.update(.5,false,false);
    // Exercise the actual E rescue, with no rolled keepsake in the pack.
    g.startRaid('assault',false,mapId,'duck');
    g.dialogue=new RaidDialogue();
    const ally=g.rescueBuddy;
    const needsBuddy=requiresCampaignRescue(mapId);
    const before=g.player.backpack.length;
    if (needsBuddy) {
      assert.ok(ally,mapId);
      Object.assign(g.player,{x:ally.x,y:ally.y,rollT:0,hurtT:0,dead:false});
      g.enemies.length=0;
      let cut=true;
      g.input.consume=key=>key==='interact'&&cut&&(cut=false,true);
      assert.ok(g.updateRescueInteraction(2));
      assert.ok(ally.rescued,mapId);
    } else {
      assert.ok(!ally,mapId);
      if(mapId==='spool') {
        if(g.raidStarter)g.releaseRaidStarter(g.raidStarter);
        const harvest=g.enemies.find(e=>e.type==='harvest');
        assert.ok(harvest,'Wheatfield boss');
        g.killEnemy(harvest,1,0);
      }
    }
    assert.equal(g.player.backpack.length,before,'no phantom item');
    let heard;
    for(let i=0;i<150;i++){
      g.dialogue.update(.1,false,false);
      if(g.dialogue.line?.key==='keepsake.'+k.id){heard=g.dialogue.line; break;}
    }
    if(mapId!=='bedroom')assert.ok(heard?.chat?.zh.includes(k.name.zh),mapId);
    assert.equal(d.line.speaker,'duck');
    assert.equal(d.line.chat.radio,true);
    assert.ok(d.line.chat.zh.includes(k.name.zh));
    assert.ok(d.line.chat.en.includes(k.name.en));
    const m=getRaidMap(mapId), required=m.bosses?.length?m.bosses:[m.boss];
    const raid={mapId,mode:'raid',training:false,outcome:'extract',rescuedCharacter:needsBuddy?'pilot':undefined,
      killsBy:Object.fromEntries(required.map(id=>[id,1])),extraction:{healthRatio:1,kills:1,bossKills:required.length}};
    for(const bad of [...(needsBuddy?[{rescuedCharacter:undefined}]:[]),{outcome:'dead'},{killsBy:{}},{training:true}]){
      assert.deepEqual(settleOrigin(state,{...raid,...bad}).scenes,[]);
    }
    const result=settleOrigin(state,raid);
    assert.deepEqual(result.scenes,mapId==='mausoleum'?[mapId,'home']:[mapId]);
    Object.assign(state,result.progress);
    assert.deepEqual(settleOrigin(state,raid).scenes,[]);
    const en=campaignStory(mapId,'en',state.linearClears);
    assert.doesNotMatch(en.title+en.text,/[\u3400-\u9fff]/);
  }
  assert.match(campaignStory('home','zh',state.linearClears).text,/卧室/);
  assert.match(campaignStory('home','en',state.linearClears).text,/bedroom/);
  globalThis.localStorage={getItem:()=>JSON.stringify({...state,scores:[{score:78,bestIcon:'🧠',best:'legacy'}]})};
  const migrated=loadSave();
  assert.equal(migrated.scores[0].bestIcon,'snug:brain');
  assert.equal(migrated.scores[0].best,'枕边星绣章');
  assert.equal(migrated.scores[0].score,78);
  assert.deepEqual(migrated.linearClears,CAMPAIGN_MAPS);
  console.log('PASS: 22 actual pickups + duplicate/full bag/retry/training; 10 actual rescues and Wheatfield boss pattern without bag cost; invalid claims; 12 clears/revisits; bilingual bedroom ending; save migration.');
} catch(error) {
  console.error(error.message,error.stack?.match(/:\d+:\d+\)?(?:\n|$)/g)?.slice(-4));process.exitCode=1;
}
