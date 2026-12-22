import test from 'node:test';
import assert from 'node:assert/strict';
import Input from '../../src/game/Input.js';

const keyboard = new EventTarget();
keyboard.location = { search: '' };
globalThis.window = keyboard;
const { default: GameCore } = await import('../../src/game/GameCore.js');

function key(type, code) {
  keyboard.dispatchEvent(Object.assign(new Event(type), { code }));
}

test('G triggers Interact without jumping; Enter and Space still work', () => {
  const input = new Input();
  try {
    for (const [code, jumps] of [['KeyG', false], ['Enter', false], ['NumpadEnter', false], ['Space', true]]) {
      key('keydown', code);
      assert.equal(input.wasPressed('interact'), true, code);
      assert.equal(Boolean(input.wasPressed('jump')), jumps, code);
      input.pressed.clear();
      key('keydown', code);
      assert.equal(Boolean(input.wasPressed('interact')), false, code + ' repeat');
      key('keyup', code);
      assert.equal(input.wasReleased('interact'), true, code);
      input.released.clear();
    }
  } finally {
    input.destroy();
  }
});

test('only a nearby same-row switch opens its own gate in Playtest', () => {
  const tiles = new Map([['6,2', 'T'], ['11,2', 'U'], ['13,2', 'U']]);
  const game = Object.assign(Object.create(GameCore.prototype), {
    world: {
      tileSize: 32,
      getTile: (x, y) => tiles.get(`${x},${y}`) || '.',
      setTile(x, y, tile, { persist }) {
        assert.equal(persist, false);
        tiles.set(`${x},${y}`, tile);
      },
    },
    playtestActive: true,
    player: { x: 7.1 * 32, y: 1.5 * 32 },
    audio: { interact() {} },
    spawnEffect() {},
  });
  assert.equal(game.handleSwitchInteraction(), false, 'different floor');
  game.player.y = 2.5 * 32;
  game.player.x = 8 * 32;
  assert.equal(game.handleSwitchInteraction(), false, 'out of reach');
  game.player.x = 7.1 * 32;
  assert.equal(game.handleSwitchInteraction(), true, 'next to pad');
  assert.equal(tiles.get('11,2'), '.');
  assert.equal(tiles.get('13,2'), 'U', 'range starts from the switch, not the player');
});
