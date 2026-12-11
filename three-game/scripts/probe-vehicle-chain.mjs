import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL('../', import.meta.url)),
    contents: `
      import assert from 'node:assert/strict';
      import { Game } from './src/game/game';
      import { F_MOVE } from './src/game/map';
      import { Grid } from './src/game/physics';

      const input = { touchMode: false, held: new Set(), firing: () => false };
      const makeGame = (map) => {
        const g = new Game({ play() {}, beep() {} }, input);
        g.startRaid('knife', false, map);
        return g;
      };

      const palace = makeGame('mausoleum');
      for (const type of ['frostMarshal', 'ironGuard']) {
        const boss = palace.enemies.find(e => e.type === type && !e.dead);
        assert.ok(boss, type);
        palace.killEnemy(boss, 0, 1);
      }
      const ace = palace.enemies.find(e => e.type === 'flameAce');
      const floor = palace.map.floors.find(f => f.name === '烈焰机库');
      const door = floor.doors.find(d => d.y > floor.y + floor.h / 2);
      assert.ok(ace && door);
      const tank = palace.vehicles.find(v => v.guardStage === 2);
      assert.ok(tank);
      const southLimit = floor.y + floor.h - ace.r - 1;
      Object.assign(tank, { x: door.x, y: southLimit - 30 });
      Object.assign(ace, { x: door.x, y: southLimit - 1, kvy: 500, stunT: 1 });
      palace.updateEnemies(1 / 60);
      assert.ok(ace.y <= southLimit, 'Knockback carried the palace boss outside the hangar');
      assert.ok(palace.vehicleSpace(ace.x, ace.y, ace.r, null, F_MOVE), 'Boss remained embedded in the tank or building');
      assert.equal(ace.hp, ace.maxHp);
      assert.equal(palace.gauntletStage, 2);
      assert.ok(palace.enemies.includes(ace) && !ace.dead);
      palace.killEnemy(ace, 0, 1);
      assert.equal(palace.gauntletStage, 3, 'Defeating the recovered boss did not advance the palace stage');

      const field = makeGame('island');
      field.activeVehicle = null;
      field.enemies.length = 0;
      field.vehicles.length = 0;
      Object.assign(field.player, { x: 1500, y: 1500 });
      const barrel = { t: 1, x: 720, y: 500, r: 14, f: F_MOVE, kind: 'barrel', hp: 20, dead: false };
      field.barrels = [barrel];
      field.grid = new Grid(field.map.w, field.map.h, []);
      const car = field.spawnVehicle({ kind: 'pickupF150', x: 500, y: 500, heading: 0 }, 30);
      const target = field.spawnVehicle({ kind: 'tank', x: 610, y: 500, heading: 0, hostile: true }, 10);
      const witness = field.spawnEnemy('ironGuard', 815, 500);
      Object.assign(witness, { x: 815, y: 500, armor: 0 });

      field.damageVehicle(car, 50, true, car.x, car.y);
      field.damageVehicle(car, 50, true, car.x, car.y);
      assert.equal(field.booms.length, 1, 'Vehicle should detonate exactly once');
      assert.equal(field.booms[0].r, 150);
      assert.equal(field.booms[0].dmg, 130);
      field.updateBooms(.2);
      assert.equal(target.hp, 0, 'Vehicle blast did not destroy the neighboring tank');
      assert.equal(field.stats.killScore, 10000, 'Vehicle chain lost player kill credit');
      assert.equal(barrel.dead, false);
      field.updateBooms(.25);
      assert.equal(barrel.dead, true, 'Tank blast did not ignite the barrel');
      assert.equal(witness.hp, witness.maxHp, 'Second vehicle damaged an enemy outside its blast radius');
      field.updateBooms(.25);
      assert.ok(witness.hp < witness.maxHp, 'Barrel did not damage the enemy after the chain');
      assert.equal(field.booms.length, 0);

      const aircraft = field.spawnVehicle({ kind: 'gunshipHelicopter', x: 1020, y: 500, heading: 0 }, 10);
      Object.assign(aircraft, { flying: true, altitude: 90, throttle: 1 });
      field.damageVehicle(aircraft, 20, false, aircraft.x, aircraft.y);
      assert.equal(field.booms.length, 0, 'Aircraft damaged the ground before impact');
      for (let i = 0; i < 70; i++) field.updateFx(1 / 60, 1 / 60);
      assert.equal(aircraft.altitude, 0);
      assert.equal(field.booms.length, 1, 'Aircraft impact should detonate exactly once');
      assert.equal(field.booms[0].x, aircraft.x);
      assert.equal(field.booms[0].playerCredit, false);
    `,
  },
  format: 'esm', platform: 'node', bundle: true, write: false,
});
assert.equal(outputFiles.length, 1);
await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
console.log('OK: palace boss recovery and progression, vehicle-to-vehicle-to-barrel chain, and aircraft impact');
