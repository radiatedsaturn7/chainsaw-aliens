import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {buildModelObject,updateModelPose,disposeModelObject} from '../../src/model3d/ModelRender.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {creatureComponentRects,streamTouchesRect} from '../../src/creatures/CreatureContacts.js';
// Compare independently against actual deformed render geometry, including yaw,
// pivot centering, both facings and animated limb poses. No browser required.
for(const id of ['demolisher','watcher'])test(id+': articulated hurtboxes enclose their rendered surfaces',()=>{
 const model=creatureInspectionModel(id),root=buildModelObject(model),rest=new T.Box3().setFromObject(root),origin=rest.getCenter(new T.Vector3()),size=rest.getSize(new T.Vector3());
 const turn=new T.Group(),group=new T.Group();turn.add(root);group.add(turn);root.position.copy(origin).negate();
 for(const facing of [-1,1])for(const clip of ['locomotion','defeat']){
  const visual={x:200,y:100,w:120,h:220,facing,time:.8,model:{clip,rotation:[0,-.25,0]}};
  const rects=creatureComponentRects(model,visual);updateModelPose(root,model,{clip,time:.8});
  const fit=Math.min(visual.w/size.z,visual.h/size.y);group.scale.setScalar(fit);group.position.set(260,-210,0);turn.rotation.y=-.25+facing*Math.PI/2;group.updateMatrixWorld(true);
  // ModelRender emits one triangle per face, grouped into material meshes.
  for(const mesh of root.children.filter(c=>c.isMesh)){
   const positions=mesh.geometry.getAttribute('position');
   for(let i=0;i<positions.count;i++){
    const p=new T.Vector3().fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
    assert(rects.some(r=>p.x>=r.x-.02&&p.x<=r.x+r.w+.02&&-p.y>=r.y-.02&&-p.y<=r.y+r.h+.02),`${id} ${facing} ${clip}: visible vertex outside all component boxes`);
   }
  }
 }
 disposeModelObject(root);
});
test('flame segment handles parallel, crossing, point and distant contacts',()=>{
 const r={x:10,y:10,w:10,h:10};
 assert(streamTouchesRect([{x:0,y:15},{x:30,y:15}],0,r));
 assert(!streamTouchesRect([{x:0,y:5},{x:30,y:5}],2,r));
 assert(streamTouchesRect([{x:15,y:15},{x:15,y:15}],0,r));
 assert(!streamTouchesRect([{x:100,y:100},{x:110,y:110}],4,r));
});
test('Demolisher heavy strikes keep planted ankle pivots above the floor at playback rates',async()=>{
 const {jointMatrices,sampleAnimation}=await import('../../src/model3d/ModelRig.js');const m=creatureInspectionModel('demolisher');
 for(const clip of m.animations.filter(c=>c.id.startsWith('attack-')))for(const fps of [30,60,144])for(let t=0;t<clip.duration;t+=1/fps){
  const matrices=jointMatrices(m,sampleAnimation(m,clip.id,t,{loop:false}));
  for(const j of m.joints.filter(j=>j.name.startsWith('sole'))){const v=new T.Vector3().setFromMatrixPosition(matrices.get(j.id));assert(v.y>=.25,`${clip.id} ${t}: foot sank into floor`);}
 }
});
