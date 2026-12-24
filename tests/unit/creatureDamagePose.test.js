import test from 'node:test';import assert from 'node:assert/strict';
import {creatureDamagePose,tickCreatureDamagePose} from '../../src/creatures/CreatureDamagePose.js';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
const point=(model,pose,name)=>jointMatrices(model,pose).get(model.joints.find(j=>j.name===name).id).elements.slice(12,15);
test('failed arms lower and stop following attacks while the healthy arm keeps its pose',()=>{
 const e=new Creature('caretaker',100,100),m=e.inspectionModel;
 for(const [part,end,healthy]of [['restraint-arm','cuffContact','treatmentTip'],['treatment-arm','needle','restraintTip']]){
  const base=sampleAnimation(m,'idle',0),pose=creatureDamagePose(m,'idle',0,{[part]:1});assert(point(m,pose,end)[1]<point(m,base,end)[1]-.10);
  const other=m.joints.find(j=>j.name===healthy);assert.deepEqual(jointMatrices(m,pose).get(other.id).elements,jointMatrices(m,base).get(other.id).elements);
  const a=creatureDamagePose(m,'attack-injection',1.3,{[part]:1}),b=creatureDamagePose(m,'attack-restrain',1,{[part]:1});assert.deepEqual(point(m,a,end),point(m,b,end));
 }
});
test('damage pose blends in, restores after repair, and loads saved failures already lowered',()=>{
 const e=new Creature('caretaker',100,100);e.creatureState.components['treatment-arm'].failed=true;
 tickCreatureDamagePose(e,.1);assert(Math.abs(e.failurePoseWeights['treatment-arm']-1/3)<1e-8);tickCreatureDamagePose(e,.1);tickCreatureDamagePose(e,.1);assert.equal(e.failurePoseWeights['treatment-arm'],1);
 const restored=new Creature('caretaker',100,100,{saved:e.snapshot()});assert.equal(restored.failurePoseWeights['treatment-arm'],1);
 e.creatureState.components['treatment-arm'].failed=false;for(let i=0;i<4;i++)tickCreatureDamagePose(e,.1);assert.equal(e.failurePoseWeights['treatment-arm'],0);assert.equal(creatureDamagePose(e.inspectionModel,'idle',0,e.failurePoseWeights),null);
});
test('disabled Caretaker arms cannot select incompatible attacks',()=>{
 for(const part of ['restraint-arm','treatment-arm']){const e=new Creature('caretaker',100,100),s=e.creatureState;s.components[part].failed=true;s.phase='idle';
  for(let i=0;i<10;i++){s.phase='idle';s.attack=null;tickCreatureBehavior(s,.01,{visible:true,distance:20,random:()=>.5});assert((part==='restraint-arm'?['injection','arm-sweep']:['restrain','drag']).includes(s.attack));}
 }
});
test('runtime visual carries the same lowered pose used by component contacts',()=>{
 const e=new Creature('caretaker',100,100);e.creatureState.components['treatment-arm'].failed=true;tickCreatureDamagePose(e,.1);tickCreatureDamagePose(e,.1);tickCreatureDamagePose(e,.1);
 assert(e.getModelSceneVisual().pose);const before=e.componentRects().filter(r=>r.component==='treatment-arm');e.failurePoseWeights['treatment-arm']=0;const after=e.componentRects().filter(r=>r.component==='treatment-arm');assert(before.some((r,i)=>Math.abs(r.y-after[i].y)>2));
});
