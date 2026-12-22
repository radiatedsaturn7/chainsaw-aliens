import test from 'node:test';
import assert from 'node:assert/strict';
import Input from '../../src/game/Input.js';
import MobileControls from '../../src/ui/MobileControls.js';

const keyboard = new EventTarget();
keyboard.location = { search: '' };
globalThis.window = keyboard;
const { default: GameCore } = await import('../../src/game/GameCore.js');

function key(type, code) {
  keyboard.dispatchEvent(Object.assign(new Event(type), { code }));
}

test('Enter interacts without jumping; keyboard G is not the on-screen G button', () => {
  const input = new Input();
  try {
    key('keydown', 'KeyG');
    assert.equal(input.wasPressed('interact'), false);
    key('keyup', 'KeyG');
    for (const [code, jumps] of [['Enter', false], ['NumpadEnter', false], ['Space', true]]) {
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

test('the real on-screen G hit target proposes both Jump and Interact', () => {
  const pad = new MobileControls();
  pad.setViewport({ width: 800, height: 450, isMobile: true });
  const button = pad.buttons.find((candidate) => candidate.label === 'G');
  assert.equal(pad.handlePointerDown({ x: button.x, y: button.y, id: 1 }, 'playing'), true);
  const actions = pad.getActions('playing');
  assert.equal(actions.jump, true);
  assert.equal(actions.interact, true);
  assert.equal(Boolean(pad.getActions('playing').interact), false);
});

test('a contextual press uses a nearby object once, or jumps away from it', () => {
  const input = new Input();
  let found = true;
  let attempts = 0;
  const game = Object.assign(Object.create(GameCore.prototype), {
    input,
    tryNearbyInteraction() { attempts++; return found; },
    checkShops() { return false; },
  });
  const press = (down = false) => {
    input.setVirtual({});
    input.flush();
    input.setVirtual({ jump: true, interact: true, down });
    return game.handleContextInteract();
  };
  try {
    assert.deepEqual(press(), { contextual: true, handled: true });
    assert.equal(input.wasPressed('jump'), false);
    assert.equal(attempts, 1);
    input.flush();
    input.setVirtual({ jump: true, interact: true });
    assert.deepEqual(game.handleContextInteract(), { contextual: false, handled: false });
    assert.equal(attempts, 1);
    found = false;
    assert.deepEqual(press(), { contextual: true, handled: false });
    assert.equal(input.wasPressed('jump'), true);
    found = true;
    assert.deepEqual(press(true), { contextual: true, handled: false });
    assert.equal(input.wasPressed('jump'), true);
    assert.equal(attempts, 2);
  } finally {
    input.destroy();
  }
});
