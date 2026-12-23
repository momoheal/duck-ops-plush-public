// Exercise the real map builders and the real EN matcher, not a list of expected screenshots.
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const { outputFiles } = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL('../', import.meta.url)),
    contents: `
      export { RAID_MAPS, buildTrainingMap } from './src/game/map';
      export { VEHICLES } from './src/game/vehicles';
      export { PARK_TICKET } from './src/game/park-ticket';
      export { bossKeepsake } from './src/game/boss-keepsakes';
      export * as data from './src/game/data';
      export { translate, setLocale } from './src/i18n';
      export { COMBAT_ENTITY_EN } from './src/game/combat-en-entities';
    `,
  },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'esm',
  define: { 'import.meta.env': '{}' },
});
const { RAID_MAPS, buildTrainingMap, VEHICLES, PARK_TICKET, data, bossKeepsake,
  translate, setLocale, COMBAT_ENTITY_EN } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
);

const labels = new Set();
const counts = {};
function add(tag, ...values) {
  for (const name of values) {
    assert.equal(typeof name, 'string', tag);
    assert.ok(name.trim(), tag);
    labels.add(name);
    counts[tag] = (counts[tag] || 0) + 1;
  }
}
function names(tag, entries) {
  add(tag, ...Object.values(entries).map(entry => entry.name));
}
function area(map) {
  for (const key of ['zones', 'floors', 'extractions']) names(key, map[key]);
  for (const stage of map.gauntlet ?? []) add('gauntlet', stage.name, stage.direction);
}
for (const def of RAID_MAPS) {
  add('maps', def.name, def.theme, def.loot, def.difficulty);
  area(def.build());
}
area(buildTrainingMap());
names('enemies', data.ENEMIES);
names('containers', data.CONTAINER_DEFS);
names('loot', [...data.LOOT, ...Object.values(data.AIRMAIL), ...data.VENDING_LOOT,
  ...data.THROWABLE_ITEMS, data.ITEM_MEDKIT, data.ITEM_BANDAGE, ...data.ARMORS, ...Object.values(PARK_TICKET)]);
names('operators', data.CHARACTERS);
names('loadouts', data.LOADOUTS);
for (const def of Object.values(data.WEAPONS)) add('gear', def.name, def.short);
for (const v of Object.values(VEHICLES)) add('vehicles', v.name, v.weapon);
for (const e of Object.values(data.ENEMIES)) {
  if (e.encounter) add('trophies', e.encounter.trophy.name, bossKeepsake(e.id).title[0]);
  else add('remains', e.name + '的遗体');
}
add('special', '西园失物箱', '售票处纪念箱', '黑帆藏宝箱', '失散的邮袋', '空邮救援机',
  '小翼的求救信', '黑帆藏宝图', '靶场配装');

assert.equal(new Map(COMBAT_ENTITY_EN).size, COMBAT_ENTITY_EN.length, 'duplicate entity key');
setLocale('en');
for (const [zh, en] of COMBAT_ENTITY_EN) {
  assert.ok(en.trim() && !/\p{Script=Han}/u.test(en), zh);
  assert.equal(translate(zh), en, zh);
  assert.equal(translate('A · ' + zh + ' +10'), 'A · ' + en + ' +10', zh);
  labels.add(zh);
}
const leaks = [...labels].map(s => [s, translate(s)]).filter(([, en]) => /\p{Script=Han}/u.test(en) || !en.trim());
assert.deepEqual(leaks, []);
setLocale('zh');
for (const zh of labels) assert.equal(translate(zh), zh);
console.log(JSON.stringify({ raidMaps: RAID_MAPS.length, training: true, ...counts,
  uniqueLabels: labels.size, entityEntries: COMBAT_ENTITY_EN.length, enLeaks: leaks.length, zhUnchanged: true }));
