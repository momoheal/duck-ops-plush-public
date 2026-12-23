// Run from three-game: node scripts/probe-combat-en.mjs
// Check the actual data, matcher and cue generators. Entity coverage is in
// probe-combat-en-entities.mjs; this file focuses on composed lines and events.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const { outputFiles } = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL('../', import.meta.url)),
    contents: `
      export { setLocale, translate, DIALOGUE_TEXT, dialogueText } from './src/i18n';
      export { ENEMIES, WEAPONS, weaponTrait, weaponPassiveLabel } from './src/game/data';
      export { BOSS_LINKS } from './src/game/boss-links';
      export { Drill, trainingCue } from './src/game/training';
      export { COMBAT_EN } from './src/game/combat-en';
    `,
  },
  platform: 'node', format: 'esm', bundle: true, write: false,
  define: { 'import.meta.env.MODE': '"production"' },
});
const {
  setLocale, translate, DIALOGUE_TEXT, dialogueText, ENEMIES,
  BOSS_LINKS, Drill, trainingCue, WEAPONS, weaponTrait, weaponPassiveLabel, COMBAT_EN,
} = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));

const sources = new Set();
const clean = (en, source) => {
  assert.ok(en && en.trim(), 'Missing text: ' + source);
  assert.doesNotMatch(en, /\p{Script=Han}|[，。！？；：、]|undefined|\[object Object\]/u, source);
};
function check(zh, expected) {
  sources.add(zh);
  const en = translate(zh);
  clean(en, zh);
  if (expected) assert.equal(en, expected, zh);
  assert.equal(translate(en), en, 'Double translation: ' + zh);
}

setLocale('en');
assert.equal(new Map(COMBAT_EN).size, COMBAT_EN.length, 'Duplicate combat key');
for (const [zh, en] of COMBAT_EN) check(zh, en);
const bosses = Object.values(ENEMIES).filter(e => e.boss);
let skills = 0;
for (const { id, name, encounter: enc } of bosses) {
  check(name + ' 出现了！');
  check(name + ' 出现了！双首领战');
  check(name + ' · 第二阶段');
  check(enc.warning);
  check(enc.phaseWarning);
  for (const skill of Object.values(enc.skillLabels)) {
    skills++;
    check(skill);
    check(name + ' · ' + skill + ' · 阶段 1');
    check(name + ' ' + skill + ' Ⅱ');
    check(skill + '！');
  }
  if (id === 'cookieCat') continue; // Chonk has his own cue generator.
  const [link, hint] = BOSS_LINKS[id];
  check(link);
  check(hint);
  check(link + ' · ' + hint);
  check(name + ' · ' + link + ' · 阶段 2');
}
check('金印征召 · 先离开王印，再回踩');
check('英雄行动 · 晚霞群岛', 'Heroic · Sunset Isles');
check('发现传说物品：金色船长帽！', 'Found Legendary loot: Golden Captain’s Hat!');
check('还有 1 名首领存活', '1 boss left');
check('还有 2 名首领存活', '2 bosses left');
check('一枪 3 杀', 'One shot · 3 kills');
check('一雷 12 杀', 'One grenade · 12 kills');
check('⚠ 鹅老大震地！附近鸭匪被唤醒', '⚠ Goose Boss shook the ground! Raiders alerted');
check('⚠ 黑帆船长召来 2 名增援', '⚠ Captain Black Sail called in 2 reinforcements');
check('[E] 搜索 · 面包屑鼠的遗体', '[E] Search · Crumb Mouse remains');
check('闪光命中 1 个目标，目眩 2.6 秒', '1 target blinded for 2.6s');
check('E 进入空邮救援机', 'E · Enter Airmail Rescue Plane');
check('小翼已加入小队 · 一起撤离', 'Wing joined the squad · Extract together');
check('撤离点：北礁码头 / 南湾渡口');
check('开始撤离：北礁码头 · 坚守 6 秒');
check('靶标命中 3 · 左键开火 · 落地后按 E 离开');
for (const id of Object.keys(WEAPONS)) {
  for (const label of [weaponTrait(id), weaponPassiveLabel(id)]) if (label) check(label);
}
check('灼烧 3 秒 · 每秒 10；辐射 3 秒 · 每秒 8 · 目标射击伤害 −20%',
  'Burn: 10 DPS for 3s · Radiation: 8 DPS for 3s · Foe damage −20%');

const lines = Object.keys(DIALOGUE_TEXT);
for (const id of lines) clean(dialogueText(id), id);

let drills = 0;
for (const stage of Object.values(Drill).filter(k => typeof k === 'number')) {
  for (const touch of [false, true]) for (const near of [false, true]) for (const seated of [false, true]) {
    for (const state of ['basic', 'full', 'reloading', 'searching', 'rolled']) {
      const box = { type: stage === Drill.Supply ? 'crate' : 'weaponcase', items: [{ at: 1, taken: false }] };
      const truck = { kind: 'pickupF150', hp: 200 };
      const g = {
        player: { weapons: [{ reloadT: state === 'reloading' ? 1 : 0 }], cur: 0, backpack: [], capacity: state === 'full' ? 0 : 2 },
        tutorialStage: stage, tutorialKills: 0, tutorialMoves: new Set(state === 'rolled' ? ['roll'] : []),
        extracts: [{}], vehicles: [truck], enemies: [], containers: [box],
        nearC: near ? box : null, nearVehicle: near ? truck : null,
        search: state === 'searching' ? { c: box } : null, activeVehicle: seated ? truck : null,
      };
      const { title, hint, label } = trainingCue(g, touch, true);
      clean(title, stage);
      clean(hint, stage);
      if (label !== undefined) clean(label, stage);
      drills++;
    }
  }
}

// A missing phrase must remain visible to the audit, not just be deleted.
check('WASD · Release to hover');
assert.equal(translate('龘龘'), '龘龘');
setLocale('zh');
for (const zh of sources) assert.equal(translate(zh), zh, 'Chinese changed: ' + zh);
for (const id of lines) assert.equal(dialogueText(id), DIALOGUE_TEXT[id][0]);
console.log('Combat English OK:', {
  bosses: bosses.length, skills, linkPairs: Object.keys(BOSS_LINKS).length,
  distinctSources: sources.size, dialogue: lines.length, trainingStates: drills, gear: Object.keys(WEAPONS).length,
});
