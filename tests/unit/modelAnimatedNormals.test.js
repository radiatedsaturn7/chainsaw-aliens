import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../src/vendorBridge/three.js';
import {createModelDocument,addVertex,joinPolygon} from '../../src/model3d/ModelDocument.js';
import {addJoint,assignVerticesToJoint} from '../../src/model3d/ModelRig.js';
import {buildModelObject,updateModelPose,disposeModelObject} from '../../src/model3d/ModelRender.js';
test('skeletal posing rotates authored smooth normals without replacing them with flat triangle normals',()=>{
 const m=createModelDocument();const ids=[[0,0,0],[1,0,0],[0,1,0]].map(p=>addVertex(m,p));joinPolygon(m,ids);
 m.faces[0].cornerNormals=ids.map(()=>[0,Math.SQRT1_2,Math.SQRT1_2]);
 const joint=addJoint(m,[0,0,0],null,'Head');assignVerticesToJoint(m,ids,joint,1);
 const root=buildModelObject(m);const rot=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),Math.PI/2).toArray();
 updateModelPose(root,m,{pose:{[joint]:{rotation:rot}}});const normal=root.children[0].geometry.attributes.normal;
 assert.ok(Math.abs(normal.getX(0)+Math.SQRT1_2)<1e-5);assert.ok(Math.abs(normal.getY(0))<1e-5);assert.ok(Math.abs(normal.getZ(0)-Math.SQRT1_2)<1e-5);
 disposeModelObject(root);
});
