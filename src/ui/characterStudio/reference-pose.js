import * as T from './vendor/three.module.js';
// Landmarks keep their authored rest-space location, but follow the same skin
// weights as the nearest rendered surface vertex. This is an approximation,
// reported with its attachment distance rather than presented as ground truth.
function skinParts(character,browMesh=null){
 const names=new Set(character.parts.filter(p=>browMesh?p.name===browMesh:['skin','face'].includes(p.material.name)).map(p=>p.name));
 return (character.mesh.userData.materialParts||[]).filter(p=>names.has(p.name));
}
function prepare(character){character.root.updateMatrixWorld(true);character.skeleton.update();}
export function poseReferenceAnchors(rest,character,config={}){
 prepare(character);const mesh=character.mesh,p=mesh.geometry.attributes.position,skin=skinParts(character),brows=config.browMesh?skinParts(character,config.browMesh):[],positions={},attachments={};
 for(const [name,point] of Object.entries(rest)){
  if(config.points&&!config.points[name]?.visible)continue;
  const ranges=name.startsWith('brow')&&brows.length?brows:skin;let best=Infinity,id=-1,partName=null;
  const search=parts=>{for(const part of parts)for(let i=part.vertexOffset;i<part.vertexOffset+part.vertexCount;i++){
   const distance=(p.getX(i)-point[0])**2+(p.getY(i)-point[1])**2+(p.getZ(i)-point[2])**2;
   if(distance<best){best=distance;id=i;partName=part.name;}
  }
  };search(ranges);let proxy=false;
  if(best>.02**2&&!name.startsWith('brow')){const previous=id;search(mesh.userData.materialParts||[]);proxy=id!==previous;}
  if(id<0)throw Error('No rendered surface for reference anchor '+name);
  const value=new T.Vector3(...point);mesh.applyBoneTransform(id,value);mesh.localToWorld(value);
  positions[name]=value.toArray();attachments[name]={surface:proxy?'nearest rendered component proxy':'skin or authored brow',part:partName,vertex:id,restAttachmentDistance:Math.sqrt(best),method:'nearest rendered-vertex skin weights; authored landmark offset retained'};
 }
 return {positions,attachments};
}
export function posedReferenceSurface(character,bounds){
 prepare(character);const mesh=character.mesh,a=mesh.geometry.attributes.position,position=[],p=new T.Vector3();
 for(const part of skinParts(character))for(let i=part.vertexOffset;i<part.vertexOffset+part.vertexCount;i++){
  p.fromBufferAttribute(a,i);if(bounds&&!bounds.every((r,k)=>p.getComponent(k)>=r[0]&&p.getComponent(k)<=r[1]))continue;
  mesh.getVertexPosition(i,p);mesh.localToWorld(p);position.push(...p.toArray());
 }
 return {position};
}
