import * as T from './vendor/three.module.js';
export const MAP_SLOTS={map:'Color',normalMap:'Normal',bumpMap:'Height / bump',roughnessMap:'Roughness',metalnessMap:'Metalness',alphaMap:'Transparency',aoMap:'Occlusion'};
export const EXPORT_PRESETS={mobile:{label:'Mobile · 15–30k / 512px',textureQuality:'mobile',gameplayLOD:true},balanced:{label:'Game · 15–30k / 1024px',textureQuality:'balanced',gameplayLOD:true},source:{label:'Full geometry · 2048px',textureQuality:'high',gameplayLOD:false}};
export function textureSize(texture){const i=texture?.image||texture?.source?.data;return [i?.width||i?.videoWidth||0,i?.height||i?.videoHeight||0];}
export function auditCharacter(c){
 const issues=[],materials=new Set(),textures=new Set(),names=new Set();let triangles=0,vertices=0;
 const issue=(severity,part,message)=>issues.push({severity,part,message});
 for(const p of c.parts||[]){const g=p.geometry,attrs=g.attributes,n=attrs.position?.count||0;vertices+=n;triangles+=(g.index?.count||n)/3;
  if(p.name&&names.has(p.name))issue('warning',p.name,'Duplicate part name. Check for overlapping replacements.');names.add(p.name);
  if(!attrs.normal)issue('error',p.name,'Missing vertex normals.');
  for(const m of [].concat(p.material||[])){materials.add(m);
   for(const [slot,label]of Object.entries(MAP_SLOTS)){const t=m[slot];if(!t)continue;textures.add(t);const uv=t.channel?'uv'+t.channel:'uv';
    if(!attrs[uv])issue('error',p.name,`${label} requires missing ${uv}.`);
    if(textureSize(t).some(x=>!x))issue('error',p.name,`${label} image has not loaded.`);
    if(slot!=='map'&&t.colorSpace===T.SRGBColorSpace)issue('warning',p.name,`${label} is marked as color data; use linear / non-color.`);
    if(slot==='map'&&t.colorSpace!==T.SRGBColorSpace)issue('warning',p.name,'Color map is not marked sRGB.');
   }
   if(m.normalMap&&m.bumpMap)issue('warning',p.name,'Normal and bump maps are both active. Check for doubled relief.');
   if(m.normalMap&&Math.max(Math.abs(m.normalScale.x),Math.abs(m.normalScale.y))>1)issue('warning',p.name,'Normal strength exceeds 1. Inspect under neutral lighting.');
  }
  if(p.isSkinnedMesh){if(!attrs.skinIndex||!attrs.skinWeight)issue('error',p.name,'Missing skin weights or bone indices.');else{
   let invalid=false;for(let i=0;i<n&&!invalid;i++){let sum=0;for(let k=0;k<4;k++){const w=attrs.skinWeight.getComponent(i,k),j=attrs.skinIndex.getComponent(i,k);sum+=w;if(!Number.isFinite(w)||w<0||w>0&&(!Number.isInteger(j)||j<0||j>=p.skeleton.bones.length))invalid=true;}if(Math.abs(sum-1)>.03)invalid=true;}
   if(invalid)issue('error',p.name,'Invalid skin weights or missing skeleton joints.');
  }}
  if(attrs.uv){let invalid=false;for(let i=0;i<attrs.uv.count&&!invalid;i++)invalid=!Number.isFinite(attrs.uv.getX(i))||!Number.isFinite(attrs.uv.getY(i));if(invalid)issue('error',p.name,'UV coordinates contain non-finite values.');}
 }
 let textureBytes=0;for(const t of textures){const [w,h]=textureSize(t);textureBytes+=w*h*4*(t.generateMipmaps?4/3:1);}
 return {triangles:Math.round(triangles),vertices,parts:(c.parts||[]).length,materials:materials.size,textures:textures.size,textureBytes:Math.round(textureBytes),issues};
}
// Preview changes always restore the original object references, including shared maps.
export class MaterialPreview{
 constructor(){this.saved=new Map();this.generated=new Set();}
 remember(m){if(!this.saved.has(m))this.saved.set(m,{...Object.fromEntries(Object.keys(MAP_SLOTS).map(k=>[k,m[k]])),normalScale:m.normalScale?.clone(),color:m.color?.clone(),roughness:m.roughness,metalness:m.metalness,vertexColors:m.vertexColors,transparent:m.transparent,alphaTest:m.alphaTest,opacity:m.opacity});return this.saved.get(m);}
 restore(){for(const [m,s]of this.saved){for(const [k,v]of Object.entries(s)){if(k==='normalScale'||k==='color')m[k]?.copy(v);else m[k]=v;}m.needsUpdate=true;}for(const t of this.generated)t.dispose();this.generated.clear();this.saved.clear();}
 map(m,slot,on){const saved=this.remember(m);m[slot]=on?saved[slot]:null;m.needsUpdate=true;}
 strength(m,value,flip=false){const saved=this.remember(m);m.normalScale?.set(value,flip?-value:value);if(!m.normalMap)m.normalMap=saved.normalMap;m.needsUpdate=true;}
 nonColor(m,slot){this.remember(m);if(!m[slot]||slot==='map')return;const t=m[slot].clone();t.colorSpace=T.NoColorSpace;t.needsUpdate=true;this.generated.add(t);m[slot]=t;m.needsUpdate=true;}
 checker(m,t){this.remember(m);m.map=t;m.normalMap=m.bumpMap=null;m.color?.set('white');m.vertexColors=false;m.needsUpdate=true;}
}
// Clone skeletons as well as geometry: a comparison must not move the live rig.
export function cloneReviewRoot(root){
 const copy=root.clone(true),lookup=new Map(),materials=new Map(),geometries=new Map();
 function pair(a,b){lookup.set(a,b);a.children.forEach((c,i)=>pair(c,b.children[i]));}pair(root,copy);
 root.traverse(o=>{const out=lookup.get(o);if(o.isMesh){if(!geometries.has(o.geometry))geometries.set(o.geometry,o.geometry.clone());out.geometry=geometries.get(o.geometry);const clone=m=>{if(!materials.has(m))materials.set(m,m.clone());return materials.get(m);};out.material=Array.isArray(o.material)?o.material.map(clone):clone(o.material);}
  if(o.isSkinnedMesh){out.skeleton=o.skeleton.clone();out.skeleton.bones=o.skeleton.bones.map(b=>lookup.get(b));out.bindMatrix.copy(o.bindMatrix);out.bindMatrixInverse.copy(o.bindMatrixInverse);}
 });return copy;
}
export function disposeReviewRoot(root){if(!root)return;const g=new Set(),m=new Set(),s=new Set();root.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const x of [].concat(o.material||[]))m.add(x);if(o.skeleton)s.add(o.skeleton);});for(const x of g)x.dispose();for(const x of m)x.dispose();for(const x of s)x.dispose();root.removeFromParent();}
export const LIMBS={leftHand:['wrist_L','lowerarm01_L','upperarm02_L','upperarm01_L'],rightHand:['wrist_R','lowerarm01_R','upperarm02_R','upperarm01_R'],leftFoot:['foot_L','lowerleg01_L','upperleg02_L','upperleg01_L'],rightFoot:['foot_R','lowerleg01_R','upperleg02_R','upperleg01_R']};
export function solveLimb(c,key,target){
 const names=LIMBS[key];if(!names)return false;const end=c.byName[names[0]],joints=names.slice(1).map(n=>c.byName[n]).filter(Boolean);if(!end||!joints.length)return false;
 const rest=joints.map(b=>b.quaternion.clone()),position=b=>b.getWorldPosition(new T.Vector3());c.root.updateMatrixWorld(true);
 for(let pass=0;pass<12;pass++)for(let i=0;i<joints.length;i++){
  const joint=joints[i],origin=position(joint),from=position(end).sub(origin),to=target.clone().sub(origin);if(from.lengthSq()<1e-9||to.lengthSq()<1e-9)continue;
  const delta=new T.Quaternion().setFromUnitVectors(from.normalize(),to.normalize()),world=joint.getWorldQuaternion(new T.Quaternion());world.premultiply(delta);joint.quaternion.copy(joint.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world));
  const limit=i===0?1.75:1.25,angle=rest[i].angleTo(joint.quaternion);if(angle>limit)joint.quaternion.slerpQuaternions(rest[i],joint.quaternion.clone(),limit/angle);
  c.root.updateMatrixWorld(true);
 }
 return position(end).distanceTo(target);
}
export const EXPRESSIONS={neutral:{},relaxed:{blink:.35,brows:-.15,smile:.12},curious:{brows:.65,gazeX:.2},happy:{smile:.75,blink:.12},concerned:{brows:-.6,jaw:.06}};
export function applyExpression(c,v,weight=1){
 const rotate=(name,axis,value)=>{const b=c.byName[name];if(b)b.rotation[axis]+=value*weight;};
 for(const side of ['L','R']){rotate('eye_'+side,'y',Math.max(-1,Math.min(1,v.gazeX||0))*.25);rotate('eye_'+side,'x',Math.max(-1,Math.min(1,v.gazeY||0))*.2);rotate('oculi01_'+side,'x',(v.blink||0)*.16);rotate('oculi02_'+side,'x',-(v.blink||0)*.10);
  const brow=c.byName['brow01_'+side]||c.byName['orbicularis03_'+side];if(brow)brow.position.y+=(v.brows||0)*.003*weight;
  const mouth=c.byName['oris03_'+side];if(mouth)mouth.position.y+=(v.smile||0)*.002*weight;
 }
 rotate('jaw','x',Math.max(0,Math.min(.4,v.jaw||0)));
}
export function validateWorkbench(data={}){
 for(const group of ['poses','expressions']){if(data[group]!==undefined&&(!Array.isArray(data[group])||data[group].length>32))throw Error('At most 32 saved '+group);}
 for(const p of data.poses||[]){if(typeof p.name!=='string'||p.name.length>80||!p.bones||typeof p.bones!=='object')throw Error('Invalid saved pose');for(const b of Object.values(p.bones))for(const k of ['position','quaternion'])if(!Array.isArray(b[k])||b[k].length!==(k==='position'?3:4)||b[k].some(x=>!Number.isFinite(x)))throw Error('Invalid saved bone transform');}
 for(const p of data.expressions||[]){if(typeof p.name!=='string'||p.name.length>80)throw Error('Invalid expression name');for(const [k,v]of Object.entries(p.values||{}))if(!['blink','brows','smile','jaw','gazeX','gazeY'].includes(k)||!Number.isFinite(v)||v< -1||v>1)throw Error('Invalid expression value');}
 return data;
}
