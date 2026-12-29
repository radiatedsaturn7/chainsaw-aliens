import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {planningGeometry} from '../../src/cinematics/PlanningGeometry.js';
test('map close-up retains palms and fingers but omits unrelated body triangles',()=>{
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(27),3));
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute([0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,2,0,0,0,2,0,0,0,2,0,0,0],4));
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(Array.from({length:36},(_,i)=>i%4===0?1:0),4));geometry.setIndex([0,1,2,3,4,5,6,7,8]);
 const mesh={isSkinnedMesh:true,geometry,skeleton:{bones:[{name:'head'},{name:'metacarpal2_L'},{name:'finger2-1_L'}]}};
 const close=planningGeometry(mesh);assert.deepEqual([...close.index.array],[3,4,5,6,7,8]);assert.equal(geometry.index.count,9);close.dispose();geometry.dispose();
});
