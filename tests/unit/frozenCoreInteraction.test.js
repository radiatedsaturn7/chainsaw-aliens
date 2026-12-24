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

test('on-screen G only jumps and the R hit target proposes Attack', () => {
  const pad = new MobileControls();
  pad.setViewport({ width: 800, height: 450, isMobile: true });
  for (const [label, action] of [['G', 'jump'], ['R', 'attack']]) {
    const button = pad.buttons.find((candidate) => candidate.label === label);
    const pointer = { x: button.x, y: button.y, id: 1 };
    assert.equal(pad.handlePointerDown(pointer, 'playing'), true);
    const actions = pad.getActions('playing');
    assert.equal(actions[action], true);
    assert.equal(Boolean(actions.interact), false);
    pad.handlePointerUp(pointer, 'playing');
    pad.getActions('playing');
  }
});

test('contextual Attack consumes the whole press, including held rev and release', () => {
  const input = new Input();
  let found = true;
  let attempts = 0;
  const game = Object.assign(Object.create(GameCore.prototype), {
    input,
    tryNearbyInteraction() { attempts++; return found; },
    checkShops() { return false; },
  });
  try {
    input.setVirtual({ jump: true });
    assert.equal(game.handleContextInteract(), false);
    assert.equal(attempts, 0);
    assert.equal(input.wasPressed('jump'), true);
    input.setVirtual({});
    input.flush();
    input.setVirtual({ attack: true });
    assert.equal(game.handleContextInteract(), true);
    assert.equal(input.wasPressed('attack'), false);
    assert.equal(Boolean(input.isDown('attack')), false);
    assert.equal(attempts, 1);
    input.flush();
    input.setVirtual({ attack: true, rev: true, jump: true });
    assert.equal(game.handleContextInteract(), false);
    assert.equal(attempts, 1);
    assert.equal(Boolean(input.isDown('attack')), false);
    assert.equal(Boolean(input.isDown('rev')), false);
    assert.equal(input.wasPressed('jump'), true);
    input.flush();
    input.setVirtual({});
    assert.equal(input.wasReleased('attack'), false);
    input.flush();
    found = false;
    input.setVirtual({ attack: true });
    assert.equal(game.handleContextInteract(), false);
    assert.equal(input.wasPressed('attack'), true);
    assert.equal(input.isDown('attack'), true);
    input.flush();
    input.setVirtual({});
    assert.equal(input.wasReleased('attack'), true);
    input.flush();
    found = true;
    key('keydown', 'KeyJ');
    assert.equal(game.handleContextInteract(), false);
    assert.equal(input.wasPressed('attack'), true, 'keyboard attack stays dedicated');
    key('keyup', 'KeyJ');
  } finally {
    input.destroy();
  }
});

test('contextual Attack can open a shop without a separate Interact press', () => {
  const input = new Input();
  const game = Object.assign(Object.create(GameCore.prototype), {
    input, player: { x: 20, y: 20 },
    world: { shops: [{ x: 25, y: 20 }] },
    tryNearbyInteraction() { return false; },
    transitionTo(state) { this.state = state; },
    audio: { interact() {} }, spawnEffect() {}, recordFeedback() {},
  });
  try {
    input.setVirtual({ attack: true });
    assert.equal(game.handleContextInteract(), true);
    assert.equal(game.state, 'shop');
    assert.equal(input.wasPressed('attack'), false);
  } finally { input.destroy(); }
});
