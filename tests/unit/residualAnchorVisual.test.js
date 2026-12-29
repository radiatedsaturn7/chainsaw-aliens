import test from 'node:test';import assert from 'node:assert/strict';
import {residualAnchorModel} from '../../src/creatures/ResidualAnchorModel.js';
import {applyResidualAnchorVisual} from '../../src/creatures/ResidualAnchorVisual.js';
import {buildModelObject,disposeModelObject} from '../../src/model3d/ModelRender.js';
import {applyCreatureDamageVisuals} from '../../src/creatures/CreatureDamageVisuals.js';
test('anchor screen reveals, fades and extinguishes without changing cabinet materials',()=>{
 const model=residualAnchorModel(),root=buildModelObject(model,{automotive:true});
 try{
  const screen=root.userData.materials[model.materials.findIndex(m=>m.id==='screen')],others=root.userData.materials.filter(m=>m!==screen),before=others.map(m=>[m.color.toArray(),m.emissiveIntensity]);
  applyResidualAnchorVisual(root,model,{revealedFor:0,time:0});const base=screen.emissiveIntensity;
  applyResidualAnchorVisual(root,model,{revealedFor:4,time:0});const bright=screen.emissiveIntensity;assert(bright>base*4);
  applyResidualAnchorVisual(root,model,{revealedFor:.1,time:0});assert(screen.emissiveIntensity>base&&screen.emissiveIntensity<bright);
  applyResidualAnchorVisual(root,model,{revealedFor:0});assert.equal(screen.emissiveIntensity,base);assert.deepEqual(others.map(m=>[m.color.toArray(),m.emissiveIntensity]),before);
  applyCreatureDamageVisuals(root,model,{anchor:{damage:1,failed:true}});applyResidualAnchorVisual(root,model,{revealedFor:4,neutralized:true});assert.equal(screen.emissiveIntensity,0);
 }finally{disposeModelObject(root);}
});
