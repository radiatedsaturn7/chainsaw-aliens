import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
const model=creatureInspectionModel('demolisher'),attacks=creatureDefinition('demolisher').attacks;
function point(attack,time,shape=model.attackCollision[attack][0]){return new T.Vector3(...shape.center).applyMatrix4(jointMatrices(model,sampleAnimation(model,'attack-'+attack,time,{loop:false})).get(shape.joint));}
test('ball windups distinguish lateral sweep from raised overhead impact',()=>{
 const sweep=attacks.find(a=>a.id==='ball-sweep'),overhead=attacks.find(a=>a.id==='overhead-impact');
 const side=point(sweep.id,sweep.anticipation*.8),raised=point(overhead.id,overhead.anticipation*.8);
 assert(side.x<-.5);assert(Math.abs(raised.x)<.01);assert(raised.y>side.y+.3);
 const cross=point(sweep.id,sweep.anticipation+sweep.active);assert(cross.x>.5);
});
test('stomp lifts only the striking foot and excludes the planted support from damage',()=>{
 const a=attacks.find(a=>a.id==='stomp'),left=model.joints.find(j=>j.name==='soleL'),right=model.joints.find(j=>j.name==='soleR');
 assert(model.attackCollision.stomp.every(s=>s.joint===right.id));
 const pose=t=>jointMatrices(model,sampleAnimation(model,'attack-stomp',t,{loop:false}));
 const raised=pose(a.anticipation);assert(new T.Vector3().setFromMatrixPosition(raised.get(right.id)).y>.7);assert(Math.abs(new T.Vector3().setFromMatrixPosition(raised.get(left.id)).y-.28)<.01);
 const landed=pose(a.anticipation+a.active);assert(Math.abs(new T.Vector3().setFromMatrixPosition(landed.get(right.id)).y-.28)<.01);
});
test('each heavy attack returns its ball to rest after its authored recovery',()=>{
 for(const a of attacks.filter(a=>a.id!=='stomp')){const start=point(a.id,0),end=point(a.id,a.anticipation+a.active+a.recovery);assert(start.distanceTo(end)<1e-6);const clip=model.animations.find(c=>c.id==='attack-'+a.id);assert.equal(clip.events[0].time,a.anticipation);assert.equal(clip.events[1].time,a.anticipation+a.active);}
});
