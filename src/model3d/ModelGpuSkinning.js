import * as THREE from '../vendorBridge/three.js';

// Runtime-only GPU rig. Authoring keeps the CPU path so editable vertices,
// picking and export still see the deformed mesh. Geometry never changes here.
export function enableModelGpuSkinning(root,model){
 if(!model.joints?.length)return false;
 const indices=new Map(model.joints.map((j,i)=>[j.id,i]));
 if(model.vertices.some(v=>!v.weights?.length||v.weights.length>4||v.weights.some(w=>!indices.has(w.joint)||w.bindMatrix||w.bindMatrixRef)||Math.abs(v.weights.reduce((s,w)=>s+w.weight,0)-1)>1e-6))return false;
 const bones=model.joints.map(j=>{
  const bone=new THREE.Bone();bone.name=j.name||j.id;
  bone.position.fromArray(j.position);bone.quaternion.fromArray(j.rotation||[0,0,0,1]);bone.scale.fromArray(j.scale||[1,1,1]);return bone;
 });
 model.joints.forEach((j,i)=>{if(j.parent)bones[indices.get(j.parent)].add(bones[i]);else root.add(bones[i]);});
 root.updateMatrixWorld(true);
 const skeleton=new THREE.Skeleton(bones);
 const vertices=new Map(model.vertices.map(v=>[v.id,v]));
 for(const original of [...root.children]){
  if(!original.isMesh)continue;
  const ids=original.userData.vertexIds,skinIndex=new Uint16Array(ids.length*4),skinWeight=new Float32Array(ids.length*4);
  ids.forEach((id,i)=>vertices.get(id).weights.forEach((w,k)=>{skinIndex[i*4+k]=indices.get(w.joint);skinWeight[i*4+k]=w.weight;}));
  const geometry=original.geometry;
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIndex,4));geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(skinWeight,4));
  const mesh=new THREE.SkinnedMesh(geometry,original.material);mesh.name=original.name;mesh.userData=original.userData;mesh.castShadow=original.castShadow;mesh.receiveShadow=original.receiveShadow;
  mesh.bind(skeleton,new THREE.Matrix4());
  // These actors are culled as placements. Avoid CPU vertex walks for animated
  // mesh bounds; conservative rest bounds include their limb/jaw excursions.
  geometry.computeBoundingBox();mesh.boundingBox=geometry.boundingBox.clone();mesh.boundingSphere=geometry.boundingSphere.clone();mesh.boundingSphere.radius*=2;
  root.remove(original);root.add(mesh);
 }
 root.userData.gpuRig={bones,skeleton,joints:model.joints};return true;
}
export function updateModelGpuPose(root,pose){
 const rig=root.userData.gpuRig;if(!rig)return false;
 for(let i=0;i<rig.joints.length;i++){
  const rest=rig.joints[i],state=pose[rest.id]||{},bone=rig.bones[i];
  bone.position.fromArray(state.position||rest.position);bone.quaternion.fromArray(state.rotation||rest.rotation||[0,0,0,1]);bone.scale.fromArray(state.scale||rest.scale||[1,1,1]);
 }
 return true;
}
