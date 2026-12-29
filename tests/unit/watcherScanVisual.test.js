import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
import {watcherScanVisual} from '../../src/creatures/WatcherScanVisual.js';

test('the ceiling Watcher looks, overshoots and settles without moving a support or gameplay box', () => {
  const enemy = new Creature('watcher', 250, 200, {ceilingPath:{minX:200,maxX:420,y:160}});
  const model = enemy.inspectionModel, optics = model.joints.find(j => j.name === 'optics');
  const offsets = [.15,.29,.36,.51,.63,.72].map(t => {
    enemy.idleVariationTime = 6 + 2*t;
    const boxes = enemy.componentRects();
    const base = enemy.getModelSceneVisual(), rendered = enemy.getRenderModelSceneVisual(10);
    assert.equal(base.model.clip, 'alternate-idle');
    const pose = base.pose || sampleAnimation(model, base.model.clip, base.time);
    assert.deepEqual(enemy.componentRects(), boxes);
    const original = jointMatrices(model, pose), moved = jointMatrices(model, rendered.pose);
    for (const joint of model.joints) {
      if (joint.id !== optics.id) assert.deepEqual(moved.get(joint.id).elements, original.get(joint.id).elements, joint.name);
    }
    const a = new T.Quaternion().fromArray(pose[optics.id].rotation).invert();
    const b = new T.Quaternion().fromArray(rendered.pose[optics.id].rotation);
    return new T.Euler().setFromQuaternion(a.multiply(b)).y;
  });
  assert.ok(offsets[0] < -.04 && offsets[1] > .22 && offsets[2] < offsets[1]-.08);
  assert.ok(offsets[3] > .15 && offsets[4] < -.15 && offsets[5] > offsets[4]);
});

test('authored attacks, grounded pose and exact idle boundaries receive no presentation overlay', () => {
  const enemy = new Creature('watcher', 250, 200);
  enemy.creatureState.posture = 'ceiling';
  for (const [clip,time] of [['attack-descend',.6],['idle',.6],['alternate-idle',0],['alternate-idle',2]]) {
    const visual = {model:{clip},time};
    assert.equal(watcherScanVisual(enemy,visual), visual);
  }
  enemy.creatureState.posture = 'grounded';
  const visual = {model:{clip:'alternate-idle'},time:1};
  assert.equal(watcherScanVisual(enemy,visual), visual);
});
