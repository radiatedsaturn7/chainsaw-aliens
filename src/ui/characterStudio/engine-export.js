import {normalizeExportVertexColors} from './vertex-color-export.js';
import {prepareMaterialForExport} from './material-export.js';
import {compactGLB} from './glb-compact.js';
import * as T from './vendor/three.module.js';
import {makeCait,clipsFor,pose,combineCharacter} from './model.js';
import {GLTFExporter} from './vendor/GLTFExporter.js';
const wrap=(v,mode)=>mode===T.RepeatWrapping?v-Math.floor(v):mode===T.MirroredRepeatWrapping?1-Math.abs((v%2+2)%2-1):Math.max(0,Math.min(1,v));
function sampler(texture){
 if(!texture)return ()=>[255,255,255,255];texture.updateMatrix();const c=document.createElement('canvas'),im=texture.image;c.width=im.width;c.height=im.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height).data,e=texture.matrix.elements;
 return (u,v)=>{let x=wrap(e[0]*u+e[3]*v+e[6],texture.wrapS),y=wrap(e[1]*u+e[4]*v+e[7],texture.wrapT);if(texture.flipY)y=1-y;const i=(Math.min(c.height-1,Math.floor(y*c.height))*c.width+Math.min(c.width-1,Math.floor(x*c.width)))*4;return [pixels[i],pixels[i+1],pixels[i+2],pixels[i+3]];};
}
function textureFrom(pixels,size,linear=false){const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').putImageData(new ImageData(pixels,size,size),0,0);const t=new T.CanvasTexture(c);t.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=4;return t;}
// Bake transforms, secondary base-color UVs and vertex RGBA to ordinary UV0 textures.
// This is a deterministic export bake; it does not change the authoring assets.
export function sharedAtlasBounds(part,profile={}){
 if(!profile.sharedAtlasMaterials?.includes(part.material.name)||['map','normalMap','roughnessMap','metalnessMap','aoMap'].some(k=>part.material[k]?.channel===1))return null;
 const uv=part.geometry.attributes.uv;if(!uv)return null;for(let i=0;i<uv.count;i++)if(uv.getX(i)<0||uv.getX(i)>1||uv.getY(i)<0||uv.getY(i)>1)return null;return [0,0,1,1];
}
export function bakePart(part,profile={},cachedMaterial=null){
 const g=part.geometry.clone(),m=prepareMaterialForExport(part.material),uv=g.attributes.uv,color=profile.preserveVertexColors?null:g.attributes.color,n=g.attributes.position.count;
 if(!uv){g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2));return {g,m};}
 const requested=profile.materialTextureSizes?.[part.material.name]??profile.textureSize??1024;if(![512,1024,2048].includes(requested))throw Error('Export texture size must be 512, 1024 or 2048');if(profile.textureCap!==undefined&&![512,1024,2048].includes(profile.textureCap))throw Error('Invalid export texture cap');const size=part.name==='Face_freckles'?64:Math.min(requested,profile.textureCap||2048);
 let minU=Infinity,minV=Infinity,maxU=-Infinity,maxV=-Infinity;for(let i=0;i<n;i++){minU=Math.min(minU,uv.getX(i));maxU=Math.max(maxU,uv.getX(i));minV=Math.min(minV,uv.getY(i));maxV=Math.max(maxV,uv.getY(i));}const shared=sharedAtlasBounds(part,profile);if(shared)[minU,minV,maxU,maxV]=shared;const du=maxU-minU||1,dv=maxV-minV||1;
 if(cachedMaterial){const out=[];for(let i=0;i<n;i++)out.push((uv.getX(i)-minU)/du,(uv.getY(i)-minV)/dv);g.setAttribute('uv',new T.Float32BufferAttribute(out,2));g.deleteAttribute('uv1');if(!profile.preserveVertexColors)g.deleteAttribute('color');m.dispose();return {g,m:cachedMaterial};}
 const output=new Uint8ClampedArray(size*size*4),sample=sampler(m.map),sourceUV=g.attributes[m.map?.channel===1?'uv1':'uv']||uv;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const p=sample(minU+(x+.5)/size*du,minV+(1-(y+.5)/size)*dv),i=(y*size+x)*4;output.set(p,i);if(!m.map&&color)output[i+3]=0;}
 if(color||m.map?.channel===1){const index=g.index.array;for(let k=0;k<index.length;k+=3){const ids=[index[k],index[k+1],index[k+2]],p=ids.map(i=>[(uv.getX(i)-minU)/du*size,(1-(uv.getY(i)-minV)/dv)*size]);const [a,b,c]=p,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-8)continue;
  const loX=Math.max(0,Math.floor(Math.min(...p.map(q=>q[0])))),hiX=Math.min(size-1,Math.ceil(Math.max(...p.map(q=>q[0])))),loY=Math.max(0,Math.floor(Math.min(...p.map(q=>q[1])))),hiY=Math.min(size-1,Math.ceil(Math.max(...p.map(q=>q[1]))));
  for(let y=loY;y<=hiY;y++)for(let x=loX;x<=hiX;x++){const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den,v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den,w=1-u-v;if(Math.min(u,v,w)<-.0001)continue;const weights=[u,v,w],su=ids.reduce((s,id,j)=>s+sourceUV.getX(id)*weights[j],0),sv=ids.reduce((s,id,j)=>s+sourceUV.getY(id)*weights[j],0),pixel=sample(su,sv),out=(y*size+x)*4;
   for(let ch=0;ch<4;ch++){const f=color&&ch<color.itemSize?ids.reduce((s,id,j)=>s+color.getComponent(id,ch)*weights[j],0):1;output[out+ch]=pixel[ch]*(ch===3?f:Math.pow(Math.max(0,f),1/2.2));}
  }
 }}
 if(m.map||color)m.map=textureFrom(output,size);
 if(m.normalMap||m.bumpMap){const normalPixels=new Uint8ClampedArray(size*size*4),normalSample=sampler(m.normalMap||m.bumpMap);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=minU+(x+.5)/size*du,v=minV+(1-(y+.5)/size)*dv,i=(y*size+x)*4;if(m.normalMap)normalPixels.set(normalSample(u,v),i);else{const dx=(normalSample(u+du/size,v)[0]-normalSample(u-du/size,v)[0])/255*2,dy=(normalSample(u,v+dv/size)[0]-normalSample(u,v-dv/size)[0])/255*2,len=Math.hypot(dx,dy,1);normalPixels.set([127.5-dx/len*127.5,127.5-dy/len*127.5,127.5+127.5/len,255],i);}}m.normalMap=textureFrom(normalPixels,size,true);m.bumpMap=null;}
 for(const key of ['roughnessMap','metalnessMap','aoMap'])if(m[key]){const pixels=new Uint8ClampedArray(size*size*4),read=sampler(m[key]);for(let y=0;y<size;y++)for(let x=0;x<size;x++)pixels.set(read(minU+(x+.5)/size*du,minV+(1-(y+.5)/size)*dv),(y*size+x)*4);
  if(m[key].channel===1&&g.attributes.uv1){const mapped=g.attributes.uv1,index=g.index.array;for(let k=0;k<index.length;k+=3){const ids=[index[k],index[k+1],index[k+2]],p=ids.map(i=>[(uv.getX(i)-minU)/du*size,(1-(uv.getY(i)-minV)/dv)*size]),[a,b,c]=p,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-8)continue;const lo=p.reduce((v,q)=>[Math.min(v[0],q[0]),Math.min(v[1],q[1])],[size,size]),hi=p.reduce((v,q)=>[Math.max(v[0],q[0]),Math.max(v[1],q[1])],[0,0]);for(let y=Math.max(0,Math.floor(lo[1]));y<=Math.min(size-1,Math.ceil(hi[1]));y++)for(let x=Math.max(0,Math.floor(lo[0]));x<=Math.min(size-1,Math.ceil(hi[0]));x++){const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den,v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den,w=1-u-v;if(Math.min(u,v,w)<-.0001)continue;const weights=[u,v,w],su=ids.reduce((s,id,j)=>s+mapped.getX(id)*weights[j],0),sv=ids.reduce((s,id,j)=>s+mapped.getY(id)*weights[j],0);pixels.set(read(su,sv),(y*size+x)*4);}}}m[key]=textureFrom(pixels,size,true);}
 const outUV=[];for(let i=0;i<n;i++)outUV.push((uv.getX(i)-minU)/du,(uv.getY(i)-minV)/dv);g.setAttribute('uv',new T.Float32BufferAttribute(outUV,2));if(!profile.preserveVertexColors)g.deleteAttribute('color');g.deleteAttribute('uv1');m.vertexColors=!!g.attributes.color;m.name=part.name;
 return {g,m};
}
export async function exportForChainsaw(outfit){return exportForRuntime({makeCharacter:makeCait,clipsFor,pose,combineCharacter},outfit);}
export async function exportForRuntime(runtime,outfit,profile={}){
 const c=runtime.makeCharacter(outfit),materialCache=new Map();for(const [name,settings] of Object.entries(profile.materialOverrides||{})){const m=c.mats[name];if(m){for(const [k,v] of Object.entries(settings))if(k in m)m[k]=v;if(settings.opacity<1)m.transparent=true;}}c.root.remove(c.mesh);for(const part of c.parts){const uv=part.geometry.attributes.uv;let bounds=uv?[Infinity,Infinity,-Infinity,-Infinity]:[0,0,1,1];if(uv)for(let i=0;i<uv.count;i++){bounds[0]=Math.min(bounds[0],uv.getX(i));bounds[1]=Math.min(bounds[1],uv.getY(i));bounds[2]=Math.max(bounds[2],uv.getX(i));bounds[3]=Math.max(bounds[3],uv.getY(i));}bounds=sharedAtlasBounds(part,profile)||bounds;const key=part.material.uuid+':'+(['map','normalMap','roughnessMap','metalnessMap','aoMap'].some(k=>part.material[k]?.channel===1)?part.name:bounds.join(','));const {g,m}=bakePart(part,{...profile,preserveVertexColors:true},materialCache.get(key));if(!materialCache.has(key))materialCache.set(key,m);part.geometry=g;part.material=materialCache.get(key);c.root.add(part);await new Promise(r=>setTimeout(r,0));}
 c.shoe=c.parts.find(p=>p.name===(outfit==='classic'?'Classic_boots':'Casual_shoes'));c.soleSamples=[];for(let i=0;i<c.shoe.geometry.attributes.position.count;i++)if(c.shoe.geometry.attributes.position.getY(i)<.018)c.soleSamples.push(i);runtime.combineCharacter(c);normalizeExportVertexColors(c.mesh);
 // Keep COLOR_0: shared UV charts cannot faithfully bake different panel tints.
 c.mesh.geometry.deleteAttribute('uv1');const animations=runtime.clipsFor(c,profile.animationOptions||{});c.root.userData.animationSettings=Object.fromEntries(animations.map(c=>[c.name,c.userData]));runtime.pose(c,'tpose',0);c.root.updateMatrixWorld(true);
 if(profile.provenance)c.root.userData.provenance=structuredClone(profile.provenance);
 c.root.userData.engineTarget='Chainsaw Aliens editable ModelGLTF importer; UV0 baked materials and vertex colors';
 return compactGLB(await new GLTFExporter().parseAsync(c.root,{binary:true,animations}));
}
