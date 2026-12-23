import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { runInNewContext } from 'node:vm';

// Pure content check. Movement, trigger priority and dialogue timing live in
// the interaction probe; this one exercises every first-visit permutation.
const filename = new URL('../src/game/bedroom-banter.ts', import.meta.url);
const { outputText, diagnostics } = ts.transpileModule(readFileSync(filename,'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
  fileName: filename.pathname, reportDiagnostics: true,
});
assert.deepEqual(diagnostics, []);
const api = {};
runInNewContext(outputText, { exports: api });
const stops = ['tree', 'stocking', 'train', 'castle', 'mug'];
const trigger = { tree:'stocking', stocking:'tree', train:'castle', castle:'train', mug:'train' };
const han = /\p{Script=Han}/u;
let routes = 0, calls = 0;
const texts = [new Set(), new Set()];
const variants = new Map(stops.map(id => [id, new Set()]));
function inspect(id, history) {
  const zh = api.bedroomBanter(id, false, history);
  const en = api.bedroomBanter(id, true, history);
  calls += 2;
  assert.ok(han.test(zh.prompt) && !han.test(en.prompt));
  assert.equal(en.lines.length, 3);
  assert.equal(zh.lines.length, 3);
  for (let i=0; i<3; i++) {
    const a = zh.lines[i], b = en.lines[i];
    assert.ok(han.test(a.text) && a.text.length <= 21, a.text);
    assert.ok(!han.test(b.text) && b.text.trim() && b.text.length <= 44, b.text);
    assert.equal(a.who, b.who);
    assert.ok(['me','pal'].includes(a.who));
    if (i) assert.notEqual(a.who, zh.lines[i-1].who);
    texts[0].add(a.text);
    texts[1].add(b.text);
  }
  const signature = en.lines.map(line => line.text).join('|');
  variants.get(id).add(signature);
  return signature;
}
const first = Object.fromEntries(stops.map(id => [id, inspect(id, [])]));
function walk(seen, left) {
  if (!left.length) { routes++; return; }
  for (const id of left) {
    const current = inspect(id, seen);
    assert.equal(current !== first[id], seen.includes(trigger[id]));
    const next = Object.freeze([...seen,id]);
    assert.notEqual(current, inspect(id,next));
    walk(next, left.filter(other => other !== id));
  }
}
walk(Object.freeze([]), stops);
for (const [name,v] of variants) assert.equal(v.size, 3, name);
assert.equal(routes, 120);
for (const lines of texts) assert.equal(lines.size, 45);
console.log(JSON.stringify({routes,calls,stops:stops.length,lines:texts.map(set=>set.size),
  longest:texts.map(set=>Math.max(...[...set].map(s=>s.length)))}));
