import test from 'node:test';
import assert from 'node:assert/strict';
import {animationLabPlayerModel, createCombatTestLevel} from '../../src/combat/CombatTestArena.js';

function animationLab(options) {
  const data = createCombatTestLevel(options);
  return {data, scene3d:data.scene3d, tileSize:data.tileSize};
}

test('stock Animation Lab only selects the native rig during 3D playtest', () => {
  const world = animationLab();
  assert.equal(animationLabPlayerModel(world,true),'Rob Lab Coat');
  assert.equal(animationLabPlayerModel(world,false),null);
  assert.equal(animationLabPlayerModel({...world, scene3d:{...world.scene3d,enabled:false}},true),null);
});

test('the override does not leak to other levels or inactive combat labs', () => {
  const world = animationLab();
  assert.equal(animationLabPlayerModel({...world,data:{}},true),null);
  world.data.combatTest.enabled = false;
  assert.equal(animationLabPlayerModel(world,true),null);
  world.data.combatTest.enabled = true;
  world.data.combatTest.rooms = [{id:'reactor'},null,{id:'dock'}];
  assert.equal(animationLabPlayerModel(world,true),null);
});

test('an explicit native choice, sprite opt-out, and unknown references are distinct', () => {
  const world = animationLab();
  for (const [value,expected] of [['Cait Winter','Cait Winter'],['Cait Classic','Cait Classic'],[false,null],[null,null],['custom',null]]) {
    world.data.combatTest.previewPlayerModel = value;
    assert.equal(animationLabPlayerModel(world,true),expected);
  }
});
