// Shared policy for batched designer meshes and split glTF primitives.
// Hair cards need diffuse/specular shading but should not cast speckled shadows.
export function castsCharacterShadow(material) {
 return !!material && !material.transparent && !/(?:^|_)(?:hair|brow|lash|freckle|cornea|tear)/i.test(material.name||'');
}
const configured=new WeakSet();
export function configureCharacterShadows(mesh) {
 const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
 mesh.castShadow=materials.some(castsCharacterShadow);
 mesh.receiveShadow=true;
 if(!Array.isArray(mesh.material)||configured.has(mesh))return;
 configured.add(mesh);
 const before=mesh.onBeforeShadow,after=mesh.onAfterShadow,states=[];
 mesh.onBeforeShadow=function(renderer,object,camera,shadowCamera,geometry,depthMaterial,group){
  before?.call(this,renderer,object,camera,shadowCamera,geometry,depthMaterial,group);
  states.push([depthMaterial,depthMaterial.colorWrite,depthMaterial.depthWrite,group,group?.count]);
  const allowed=castsCharacterShadow(this.material[group?.materialIndex??0]);
  // The shadow renderer reads group.count after this callback. A temporary
  // empty range avoids submitting excluded card geometry, without another mesh.
  if(!allowed&&group)group.count=0;
  // Packed depth maps write color as well as depth; both writes must be skipped.
  depthMaterial.colorWrite=depthMaterial.colorWrite&&allowed;
  depthMaterial.depthWrite=depthMaterial.depthWrite&&allowed;
 };
 mesh.onAfterShadow=function(...args){
  const state=states.pop();if(state){const [m,color,depth,group,count]=state;m.colorWrite=color;m.depthWrite=depth;if(group)group.count=count;}
  after?.apply(this,args);
 };
}
