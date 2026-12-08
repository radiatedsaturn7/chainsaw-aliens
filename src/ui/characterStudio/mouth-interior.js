import * as T from './vendor/three.module.js';
// Bind-pose oral surfaces use the existing head, jaw and tongue chain.
// Positions are authorable independently from the exterior face and its UVs.
export function addMouthInterior(root,skeleton,bones,materials,settings={}){
 if(settings.enabled===false)return;
 const center=settings.center||[0,1.507,.131],width=settings.width??.049;
 const tooth=new T.MeshStandardMaterial({name:'tooth_enamel',color:'#e5dec9',roughness:.38,metalness:0});
 const tissue=new T.MeshStandardMaterial({name:'oral_tissue',color:'#8f4546',roughness:.42,metalness:0});
 materials.tooth_enamel=tooth;materials.oral_tissue=tissue;
 function part(name,g,mat,bone){
  const index=bones.findIndex(b=>b.name===bone);if(index<0)throw Error('Mouth interior requires '+bone);
  const count=g.attributes.position.count,si=new Uint16Array(count*4),sw=new Float32Array(count*4);
  for(let i=0;i<count;i++){si[i*4]=index;sw[i*4]=1;}
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
  const m=new T.SkinnedMesh(g,mat);m.name=name;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;root.add(m);m.bind(skeleton);
 }
 // Elliptical dental arches: crowns turn with the arch tangent, not
 // against it. Separate incisal edges prevent the resting rows overlapping.
 const archWidth=width*(settings.archWidthScale??.92),depth=settings.archDepth??.031;
 const recess=settings.recess??.001;
 for(const lower of [false,true])for(let i=0;i<12;i++){
  const a=(i-5.5)/5.5*1.46,radius=archWidth/2*(lower?.96:1);
  const x=Math.sin(a)*radius,z=center[2]-recess-(1-Math.cos(a))*depth-(lower?.001:0);
  const side=Math.abs(a)/1.46;
  const g=new T.SphereGeometry(1,10,8),p=g.attributes.position;
  for(let v=0;v<p.count;v++)for(let k=0;k<3;k++){const q=p.getComponent(v,k);p.setComponent(v,k,Math.sign(q)*Math.pow(Math.abs(q),.72));}
  g.scale(.0027+side*.0007,lower?.0025:.0034,.0021+side*.0008);g.computeVertexNormals();
  g.rotateY(Math.atan2(depth*Math.sin(a),radius*Math.cos(a)));
  g.translate(center[0]+x,center[1]+(lower?-.0082:-.0015),z);
  part((lower?'Lower':'Upper')+'_tooth_'+i,g,tooth,lower?'jaw':'head');
 }
 const tongue=new T.SphereGeometry(1,20,12).scale(width*.32,.0038,.019).translate(center[0],center[1]-.008,center[2]-.015);
 part('Tongue',tongue,tissue,'tongue02');
}
