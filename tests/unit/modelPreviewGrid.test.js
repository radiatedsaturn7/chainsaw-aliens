import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {ModelCanvasRenderer} from '../../src/model3d/ModelRender.js';
import {createModelDocument} from '../../src/model3d/ModelDocument.js';
test('preview grid supports bounded inspection size without changing editor defaults or leaking replaced grids',()=>{
 const r=new ModelCanvasRenderer(),model=createModelDocument('grid');r.scene=new T.Scene();r.renderer={setSize(){},render(){}};
 const draw=options=>r.draw({drawImage(){}},{x:0,y:0,w:400,h:260},model,options);
 draw({grid:true});assert.equal(r.grid.userData.size,20);const old=r.grid;let disposed=0;old.geometry.addEventListener('dispose',()=>disposed++);old.material.addEventListener('dispose',()=>disposed++);
 draw({grid:true,gridSize:4});assert.equal(r.grid.userData.size,4);assert.equal(disposed,2);assert(!r.scene.children.includes(old));assert.equal(r.scene.children.filter(c=>c.isLineSegments).length,1);
 const current=r.grid;draw({grid:true,gridSize:4});assert.equal(r.grid,current);draw({grid:false});assert.equal(r.grid.visible,false);
 draw({grid:true,gridSize:NaN});assert.equal(r.grid.userData.size,20);
});
