import test from 'node:test';
import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
import {mechanicalIdleVisual} from '../../src/creatures/MechanicalIdleVisual.js';

for (const [id,name,time] of [['excavator','bucket',1.02],['compactor','jaw',.78]]) {
  test(id+' gives only its idle service tool a settling motion',()=>{
    const entity = new Creature(id,250,200);
    entity.creatureState.phase='idle';entity.idleVariationTime=6+time;
    const original=entity.getModelSceneVisual(), newVisual=entity.getRenderModelSceneVisual(10);
    assert.equal(original.model.clip,'alternate-idle');
    const model=entity.inspectionModel;
    const tool=model.joints.find(j=>j.name===name);
    const a=jointMatrices(model, original.pose || sampleAnimation(model,original.model.clip,original.time));
    const b=jointMatrices(model, newVisual.pose);
    assert.notDeepEqual(a.get(tool.id).elements,b.get(tool.id).elements);
    for (const j of model.joints) {
      let parent=j;
      while(parent && parent.id!==tool.id)parent=model.joints.find(q=>q.id===parent.parent);
      if(!parent)assert.deepEqual(b.get(j.id).elements,a.get(j.id).elements,j.name);
    }
    for (const [clip,time] of [['idle',1],['attack-example',1],['alternate-idle',0],['alternate-idle',2]]) {
      const pose={model:{clip},time};
      assert.equal(mechanicalIdleVisual(entity,pose),pose);
    }
  });
}
