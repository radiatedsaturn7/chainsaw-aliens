import test from 'node:test';
import assert from 'node:assert/strict';
import Player from '../../src/entities/Player.js';

test('lethal damage starts a visible ragdoll fall that retains momentum and settles', () => {
  const player = new Player(24, 24);
  player.health = 1;
  player.vx = 80;
  player.vy = -20;
  player.invulnTimer = 0;
  assert.equal(player.takeDamage(1), true);
  assert.equal(player.dead, true);
  assert.equal(player.deathElapsed, 0);
  assert.ok(player.vx > 0, 'the death fall should retain some horizontal hit momentum');

  const world = {tileSize: 16, getTile: () => '.', isSolid: () => false};
  player.updateDeath(0.1, world);
  assert.ok(player.deathElapsed > 0);
  assert.ok(player.y > 24, 'gravity should carry the body down');

  const calls = [];
  const ctx = new Proxy({}, {get(_target, key) {
    if (key === 'lineWidth' || key === 'strokeStyle' || key === 'fillStyle') return undefined;
    if (key === 'quadraticCurveTo') return () => {};
    return (...args) => calls.push([key, ...args]);
  }, set() { return true; }});
  player.draw(ctx);
  assert.ok(calls.some(([name]) => name === 'rotate'), 'dead player should render an articulated fallen pose');
  assert.ok(calls.some(([name]) => name === 'lineTo'), 'ragdoll should draw articulated limbs');
});
