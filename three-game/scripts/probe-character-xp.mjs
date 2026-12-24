// Run with: node scripts/probe-character-xp.mjs
// Independent test storage. Exercise both active extraction zones through the real game.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const { outputFiles } = await build({
  stdin: { resolveDir: fileURLToPath(new URL('../', import.meta.url)), contents: `
    export { Game } from './src/game/game';
    export { CHARACTERS, EXTRACT_TIME, LOOT } from './src/game/data';
    export { loadSave, writeSave } from './src/game/storage';
    export { awardExtractionXp, characterProgress, progressFromXp, readCharacterXp, staleDeployment, xpDeployment, extractionScoreXp } from './src/game/character-xp';
  ` },
  bundle: true, platform: 'node', format: 'esm', write: false,
});
const { Game, CHARACTERS, EXTRACT_TIME, LOOT, loadSave, writeSave,
  awardExtractionXp, characterProgress, progressFromXp, readCharacterXp, staleDeployment, xpDeployment, extractionScoreXp }
  = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));

let raw = JSON.stringify({
  raids: 17, extracts: 6, characterId: 'duck', unlockedCharacters: ['duck', 'pilot'],
  stash: 87654, scores: [{ characterId: 'duck', score: 70000, outcome: 'extract' }],
  talents: { duck: ['duck_field'] }, upgrades: { speed: 1 },
});
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: () => raw, setItem: (_, v) => { raw = v; },
} });
let save = loadSave();
assert.deepEqual(save.characterXp, {});
assert.equal(save.lastXpRaid, 0);
assert.equal(save.upgrades.speed, 1);
assert.deepEqual(save.talents.duck, ['duck_field']);
assert.equal(save.scores[0].score, 70000);
assert.equal(characterProgress(save, 'duck').level, 1);
assert.deepEqual(readCharacterXp({ duck: -2, pilot: 5.7, tank: '19', scout: Infinity, invalid: 9 }), { pilot: 5 });
assert.deepEqual(readCharacterXp(null), {});
assert.deepEqual(readCharacterXp([]), {});
assert.equal(progressFromXp(39999).level, 1);
assert.equal(progressFromXp(40000).level, 2);
assert.equal(progressFromXp(119999).level, 2);
assert.equal(progressFromXp(120000).level, 3);
assert.equal(progressFromXp(7599999).level, 19);
assert.deepEqual(progressFromXp(7600100), {
  totalXp: 7600100, level: 20, maxLevel: 20, currentXp: 0, nextXp: 0, bonusHp: 10,
});

// Independent anchors plus monotonicity across the full practical range.
for (const [score, gain] of [[0,0],[1,1],[39999,39999],[40000,40000],[40001,40000],[100000,65714],[400000,130000],[1000000,170909]]) assert.equal(extractionScoreXp(score),gain);
for (const score of [-1, NaN, Infinity, 1.1, Number.MAX_SAFE_INTEGER+1]) assert.equal(extractionScoreXp(score),0);
let prev = 0;
for (let s=0;s<=10000000;s+=997) {
  const gain=extractionScoreXp(s);
  assert.ok(gain>=prev&&gain<=s&&gain<=220000);
  prev=gain;
}
assert.ok(extractionScoreXp(Number.MAX_SAFE_INTEGER)>=prev&&extractionScoreXp(Number.MAX_SAFE_INTEGER)<=220000);
// Old earned XP is not retroactively reinterpreted as a score.
const retained=loadSave();
writeSave({...retained,characterXp:{duck:119999,pilot:7600000}});
const migrated=loadSave();
assert.equal(characterProgress(migrated,'duck').level,2);
assert.equal(characterProgress(migrated,'duck').totalXp,119999);
assert.equal(characterProgress(migrated,'pilot').level,20);
writeSave(retained);
const input = { touchMode: false, held: new Set(), consume: () => false };
const start = (id, training = false, xp = save.characterXp[id]) => {
  const game = new Game({ play() {}, beep() {} }, input);
  const deployment = xpDeployment({ ...save, raids: save.raids - 1, characterId: id, characterXp: { [id]: xp ?? 0 } });
  game.startRaid('knife', training, 'harbor', id, {}, save.upgrades, save.talents[id], save.unlockedCharacters, deployment);
  return game;
};
const extracts = [];
for (const [zone, id, lootId] of [['A', 'duck', 'chip'], ['B', 'pilot', 'gold'], ['A', 'duck', 'chip']]) {
  save = { ...save, characterId: id, raids: save.raids + 1 };
  const game = start(id);
  const p = game.player, def = LOOT.find(item => item.id === lootId);
  const exit = game.extracts.find(e => e.id === zone);
  assert.ok(exit);
  p.backpack.push({ def, revealed: true, taken: true, at: 0 });
  p.x = exit.x;
  p.y = exit.y;
  game.stats.killScore = 1300;
  game.stats.kills = 1;
  game.stats.killsBy.armored = 1;
  game.updateExtraction(EXTRACT_TIME / 2);
  assert.equal(game.ended, false);
  game.updateExtraction(EXTRACT_TIME / 2 + .01);
  const result = game.buildResult();
  assert.equal(result.outcome, 'extract');
  assert.equal(result.characterId, id);
  assert.equal(result.score, def.value + 1300);
  for (const override of [
    { deployment: undefined }, { deployment: { ...result.deployment, debugMode: true } }, { characterId: id === 'duck' ? 'pilot' : 'duck' },
    { training: true }, { mode: 'range' }, { mapId: 'vehicleRange' }, { outcome: 'dead' },
    { outcome: 'mia' }, { characterId: 'gull' }, { score: 0 }, { score: -40 }, { score: NaN },
  ]) assert.equal(awardExtractionXp(save, { ...result, ...override }).receipt, undefined);
  assert.equal(awardExtractionXp({ ...save, debugMode: true }, result).receipt, undefined);
  assert.equal(staleDeployment(save, result), false);
  for (const characterId of ['duck', 'pilot']) {
    const future = { ...save, raids: save.raids + 1, characterId };
    assert.equal(staleDeployment(future, result), true);
    assert.equal(awardExtractionXp(future, result).receipt, undefined);
  }
  const priorXp = save.characterXp[id] ?? 0;
  const { characterXp, lastXpRaid, receipt } = awardExtractionXp(save, { ...result, rescuedCharacter: 'chick' });
  const expectedGain=extractionScoreXp(result.score);
  assert.deepEqual(characterXp, { ...save.characterXp, [id]: priorXp + expectedGain });
  assert.equal(receipt.gained, expectedGain);
  assert.equal(lastXpRaid, save.raids);
  assert.equal(save.stash, 87654);
  writeSave({ ...save, characterXp, lastXpRaid });
  save = loadSave();
  assert.equal(save.stash, 87654);
  assert.equal(staleDeployment(save, result), true);
  assert.equal(awardExtractionXp(save, { ...result }).receipt, undefined);
  assert.equal(characterProgress(save, id).totalXp, priorXp + expectedGain);
  assert.equal(characterProgress(save, 'chick').totalXp, 0);
  extracts.push({ id, zone: exit.id, gained: receipt.gained, after: characterProgress(save, id) });
}
assert.deepEqual(save.characterXp, { duck: extracts.filter(r=>r.id==='duck').reduce((sum,r)=>sum+r.gained,0), pilot: extracts.filter(r=>r.id==='pilot').reduce((sum,r)=>sum+r.gained,0) });
for (const { id } of CHARACTERS) {
  const base = start(id, false, 0).player;
  const max = start(id, false, 7600000).player;
  const training = start(id, true, 7600000).player;
  assert.equal(max.maxHp, base.maxHp + 10);
  assert.equal(max.hp, max.maxHp);
  assert.equal(max.armor, base.armor);
  assert.equal(training.maxHp, base.maxHp);
}
console.log(JSON.stringify({ legacy: 'ok', characterCount: CHARACTERS.length, extracts,
  savedXp: save.characterXp, duplicateAfterReload: 'ignored', hpCeiling: 10 }, null, 2));
