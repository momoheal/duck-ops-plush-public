// CPU state checks only: the paint sink does not simulate WebGL or validate pixels.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const { outputFiles } = await build({
  stdin: { resolveDir: root, sourcefile: 'lighting-state.ts', contents: `
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { RAID_MAPS, buildTrainingMap } from './src/game/map';
import { RoomLighting, litFloorAt, roomCast } from './src/game/room-lighting';
import { roomLightSources } from './src/game/room-light-sources';
import { makeFeltMaterial, makeFurMaterial } from './src/game/style-plush';

const ctx = new Proxy({ globalAlpha: 1 }, {
  get(obj, p) {
    if (p === 'createRadialGradient' || p === 'createLinearGradient') return () => ({ addColorStop() {} });
    return obj[p] ?? (() => {});
  }
});
globalThis.document = { createElement: kind => {
  assert.equal(kind, 'canvas');
  return { getContext: () => ctx };
} };
const rooms = new RoomLighting();
const u = rooms.uniforms;
let roofs = 0, pyramids = 0, outside = 0, emitters = 0;
const state = { mode: 'raid', player: { x: 0, y: 0, r: 14 } };
const step = (x, y, dt = 1 / 60) => {
  Object.assign(state.player, { x, y });
  rooms.update(state, dt);
  return u.uRoomPower.value;
};
for (const def of [...RAID_MAPS, { id: 'island', build: buildTrainingMap, training: true }]) {
  const map = def.build(), id = def.id;
  const old = u.uRoomMap.value;
  let disposed = false;
  old?.addEventListener('dispose', () => disposed = true);
  Object.assign(state, { map, mapId: id, training: !!def.training });
  const opening = step(1, 1);
  assert(!old || disposed, id + ' retained previous texture');
  if (id === 'bedroom') {
    assert.equal(opening, 1);
    assert.ok(roomLightSources(map, undefined, id).some(s => s.kind === 'lamp'));
    assert.ok(Math.max(u.uRoomMap.value.image.width, u.uRoomMap.value.image.height) <= 512);
    assert.equal(step(744, 160), 1);
    assert(u.uRoomCast.value.z > 0);
    continue;
  }
  assert.equal(opening, 0);
  for (const f of map.floors) {
    const x = f.x + f.w * .5, y = f.y + f.h * .5;
    if (!f.roofed && !f.pyramid) {
      const overlap = map.floors.some(a => (a.roofed || a.pyramid) && x >= a.x && y >= a.y &&
        x <= a.x + a.w + (a.wallInset || 0) && y <= a.y + a.h + (a.wallInset || 0));
      if (!overlap) { assert.equal(step(x, y), 0, f.name); outside++; }
      continue;
    }
    f.roofed ? roofs++ : pyramids++;
    assert.equal(litFloorAt(map, id, x, y), f, f.name);
    const amount = step(x, y);
    assert(amount > 0 && amount < 1, f.name);
    const tex = u.uRoomMap.value;
    assert.equal(tex.flipY, false);
    assert.equal(tex.colorSpace, THREE.NoColorSpace);
    assert(!tex.generateMipmaps);
    assert(Math.max(tex.image.width, tex.image.height) <= 384);
    const version = tex.version;
    for (let i = 0; i < 45; i++) step(x, y);
    assert(u.uRoomPower.value > .999);
    assert.equal(u.uRoomMap.value, tex);
    assert.equal(tex.version, version);
    for (const s of roomLightSources(map, f, id)) {
      const vec = roomCast(new THREE.Vector2(), [s], s.x, s.y);
      assert(Number.isFinite(vec.x) && Number.isFinite(vec.y));
      emitters++;
    }
    assert.equal(step(1, 1), 0, f.name);
    step(x, y);
    assert.equal(u.uRoomMap.value, tex);
    state.mode = 'demo'; assert.equal(step(x, y), 0); state.mode = 'raid';
    state.activeVehicle = { altitude: 50 }; assert.equal(step(x, y), 0);
    state.activeVehicle = { altitude: 0 }; step(x, y);
    assert.equal(u.uRoomCast.value.z, 0);
    state.activeVehicle = undefined;
    state.player = { x, y, r: 14 };
    assert.equal(step(x, y), 1);
  }
}
for (const [material, base, ground] of [
  [new THREE.MeshBasicMaterial(), 'basic', true],
  [makeFeltMaterial(1, new THREE.Texture(), 'none'), 'standard', false],
  [makeFurMaterial(new THREE.Texture(), true), 'basic', false],
  [new THREE.MeshToonMaterial(), 'toon', false]
]) {
  const shader = { ...THREE.ShaderLib[base], uniforms: {} };
  rooms.bind(material, ground).onBeforeCompile(shader, {});
  assert(shader.vertexShader.includes('vRoomWorld ='));
  assert(shader.fragmentShader.includes('outgoingLight *= mix'));
  assert.equal(shader.uniforms.uRoomPower, u.uRoomPower);
  assert.equal(shader.fragmentShader.includes('float penumbra'), ground);
  if (base === 'standard') assert(shader.fragmentShader.includes('float nap'));
}
rooms.dispose();
assert.equal(u.uRoomMap.value, null);
assert.equal(u.uRoomPower.value, 0);
console.log('PASS lighting state, texture reuse/disposal, reset, flight/demo, shader hooks:', {
  maps: RAID_MAPS.length, training: true, roofs, pyramids, outside, emitters
});
` },
  bundle: true, write: false, platform: 'node', format: 'esm',
  define: { 'import.meta.env': '{}' }, loader: { '.webp': 'dataurl' }
});
try {
  await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
} catch (error) {
  console.error(error.message, error.stack?.split('\n').filter(l => !l.includes('data:')).slice(0, 4));
  process.exitCode = 1;
}
