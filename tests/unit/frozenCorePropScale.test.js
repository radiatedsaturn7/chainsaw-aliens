import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeFrozenCorePropScales} from '../../src/model3d/FrozenCorePropScale.js';
test('stock human props use standing-character proportions and retain the floor, center, rotation and depth',()=>{
 const floor=860,center=1500;
 const d={name:'Dark Props — Locker bank',model:{ref:'Dark Props — Locker bank'},x:1436,y:690,w:128,h:170,baseW:128,baseH:170,anchor:'bottom',depth:-80,rotation:10};
 normalizeFrozenCorePropScales([d]);
 assert.deepEqual([d.w,d.h,d.baseW,d.baseH],[55,84,55,84]);
 assert.equal(d.x+d.w/2,center);assert.equal(d.y+d.h,floor);
 assert.equal(d.depth,-80);assert.equal(d.rotation,10);
 const result=structuredClone(d);normalizeFrozenCorePropScales([d]);assert.deepEqual(d,result);
});
test('room backdrop architecture and unrelated story assets preserve original bounds',()=>{
 const a={name:'Dark Scenery — Office',model:{ref:'Dark Scenery — Office'},x:10,y:20,w:576,h:448,depth:-130};
 const b={model:{ref:'Frozen Core — Operating table'},x:0,y:5,w:100,h:70,anchor:'bottom'};
 const snapshot=structuredClone(b); normalizeFrozenCorePropScales([a,b]);
 assert.equal(a.model.ref,'Frozen Core — Human-scale office backdrop');
 assert.deepEqual([a.x,a.y,a.w,a.h,a.depth],[10,20,576,448,-130]);
 assert.deepEqual(b,snapshot);
});
