import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {segmentDistance,legRadii,legClearance} from '../../src/model3d/LegCollision.js';
import {constrainPose,jointMatrices} from '../../src/model3d/ModelRig.js';
const v=(x,y,z=0)=>new T.Vector3(x,y,z);
test('segment distance handles crossing, parallel and degenerate bones',()=>{
 assert.equal(segmentDistance(v(-1,0),v(1,0),v(0,-1),v(0,1)),0);
 assert.equal(segmentDistance(v(0,0),v(0,1),v(1,0),v(1,1)),1);
 assert.equal(segmentDistance(v(0,0),v(0,0),v(1,0),v(1,1)),1);
});
test('editor rejects crossing legs while preserving a clear stance and bone lengths',()=>{
 const model={vertices:[],joints:[]};
 for(const side of ['L','R'])for(const [i,name] of ['upperleg01','lowerleg01','foot'].entries())model.joints.push({id:name+'_'+side,name:name+'_'+side,parent:i?['upperleg01','lowerleg01'][i-1]+'_'+side:null,position:i?[0,-.5,0]:[side==='L'?-.15:.15,1,0],rotation:[0,0,0,1],scale:[1,1,1]});
 const points=(pose,side)=>{const m=jointMatrices(model,pose);return ['upperleg01','lowerleg01','foot'].map(n=>new T.Vector3().setFromMatrixPosition(m.get(n+'_'+side)));};
 const radii=legRadii(points({},'L'),points({},'R'));
 const pose={};for(const side of ['L','R'])pose['upperleg01_'+side]={rotation:new T.Quaternion().setFromEuler(new T.Euler(0,0,side==='L'?.6:-.6)).toArray()};
 assert.ok(legClearance(points(pose,'L'),points(pose,'R'),radii)<0);
 const corrected=constrainPose(model,pose);
 assert.ok(legClearance(points(corrected,'L'),points(corrected,'R'),radii)>=-1e-8);
 for(const side of ['L','R']){const p=points(corrected,side);assert.ok(Math.abs(p[0].distanceTo(p[1])-.5)<1e-8);assert.ok(Math.abs(p[1].distanceTo(p[2])-.5)<1e-8);}
 assert.deepEqual(constrainPose(model,{}),{});
});
