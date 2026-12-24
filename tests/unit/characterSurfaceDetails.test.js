import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {createCharacterSurfaceDetails,surfaceKind} from '../../src/cinematics/CharacterSurfaceDetails.js';
test('cloth and leather receive shared relief while authored face and eye maps stay intact',()=>{
 const details=createCharacterSurfaceDetails(),root=new T.Group(),materials={};
 for(const name of ['Winter_jacket','winterRed','Winter_cargo_trousers','Winter_boots','winterScarf','face','eyes','Winter_snap_L','labCoat']){
  const m=new T.MeshStandardMaterial();m.name=name;materials[name]=m;root.add(new T.Mesh(new T.PlaneGeometry(),m));
 }
 const faceMap=new T.Texture(),coatMap=new T.Texture();materials.face.normalMap=faceMap;materials.face.normalScale.set(.4,.4);materials.labCoat.normalMap=coatMap;materials.labCoat.normalScale.set(.035,.035);
 details.apply(root);
 assert.equal(materials.face.normalMap,faceMap);assert.equal(materials.face.normalScale.x,.4);assert.equal(materials.eyes.normalMap,null);assert.equal(materials.Winter_snap_L.normalMap,null);
 assert.equal(materials.labCoat.normalMap,coatMap);assert.equal(materials.labCoat.normalScale.x,.16);
 assert.equal(materials.Winter_jacket.normalMap,materials.winterRed.normalMap);
 for(const name of ['Winter_jacket','Winter_cargo_trousers','Winter_boots','winterScarf']){
  const m=materials[name];assert(m.normalMap?.isDataTexture);assert(m.roughnessMap?.isDataTexture);assert.equal(m.normalMap.colorSpace,T.NoColorSpace);assert.equal(m.normalMap.minFilter,T.LinearMipmapLinearFilter);assert(m.normalScale.x<=.25);assert(details.owns(m.normalMap));
 }
 const texture=materials.Winter_jacket.normalMap;let disposed=0;texture.addEventListener('dispose',()=>disposed++);details.apply(root);assert.equal(materials.Winter_jacket.normalMap,texture);details.dispose();assert.equal(disposed,1);assert(!details.owns(texture));
});
test('surface classification excludes eyes, mouth, skin, hair and metal hardware',()=>{
 for(const name of ['skin','portraitFace','face','eyes','cornea','hairbase','spikyHair','oral_tissue','tear','Winter_buckle_L_0_0','Winter_zip_L_0','winterBrass'])assert.equal(surfaceKind(name),null,name);
});
