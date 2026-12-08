import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {SurfaceDiagnostics} from '../../src/ui/characterStudio/surface-diagnostics.js';
test('inspection preserves skin culling and double-sided hair across mode changes',()=>{
 const originals=[new T.MeshStandardMaterial({name:'skin',side:T.FrontSide}),new T.MeshStandardMaterial({name:'hairstrands',side:T.DoubleSide})];
 const geometry=new T.BufferGeometry();geometry.setAttribute('color',new T.Float32BufferAttribute([1,1,1],3));
 const c={mesh:new T.Mesh(geometry,originals)},d=new SurfaceDiagnostics();
 for(const mode of ['clay','albedo','roughness','ao','normal-map','normals','alpha','wire','final']){
  d.apply(c,mode);
  assert.deepEqual(c.mesh.material.map(m=>m.side),[T.FrontSide,T.DoubleSide],mode);
 }
 d.restore(c);assert.equal(c.mesh.material,originals);
 geometry.dispose();originals.forEach(m=>m.dispose());
});
