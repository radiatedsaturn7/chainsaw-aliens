import {repairCharacterWardrobe} from './wardrobe-fit-repair.js';
import {applyNormalSettings} from './normal-map-settings.js';
import {inheritWardrobeHeads} from './wardrobe-head.js';
import {outfitIncludesMesh} from './outfit-meshes.js';
import {denimFrayTexture} from './denim-fray.js';
import {loadGarmentAssets,installGarmentAssets,disposeGarmentAssets} from './garment-assets.js';
import {prepareCasualSurface,casualCottonNormal} from './casual-surface.js';
import {refineLegSurface} from './leg-tessellation.js';
import {casualTwoMeshes} from './casual-two.js';
import {addMouthInterior} from './mouth-interior.js';
import {registerTexture} from './texture-registration.js';
import {dialogueAnimations,sampleDialogue,dialogueOptions,isDialogueUpperBone,isDialogueBodyBone,blendDialoguePose} from './dialogue-animation.js';
import {configureCharacterShadows} from './character-shadows.js';
import {applyFacialPose} from './facial-pose.js';
import {buildDedicatedFace,splitFaceGeometry} from './face-atlas.js';
import {batchOpaqueGroups} from './detail-budget.js';
import {normalFromHeight,stitchedMaps,hairSurfaceMaps,blendHairEnvelopeNormals,resizedTexture,mergeAlphaMap,grainNormal} from './surface-maps.js';
import {validateIdle} from './idle-pose.js';
import {frontSurface} from './surface-fitting.js';
import {compileWorkCloth,compileCanvasTile} from './work-cloth.js';
import {bakeSecondaryMotion} from './secondary-motion.js';
import {compileTextureLayers} from './texture-layers.js';
import {irisTexture,irisNormalTexture} from './iris-material.js';
import * as T from './vendor/three.module.js';
import {plaidFabric,strandTexture,browTexture,repairFabric,tailoredLeather,lashTexture,scalpTexture} from './hair-material.js';
import {buildFaceMaps,faceSettings as defaultFaceSettings} from './face-material.js';
export function createCharacterRuntime(definition={}){
 definition=structuredClone(definition);
 const faceSettings={...structuredClone(defaultFaceSettings),...structuredClone(definition.appearance||{}),makeup:structuredClone(definition.makeup)};
let data,textures,sourceIdentity,garmentAssets=[];
function characterData(){return data;}
function faceControls(){return structuredClone(faceSettings);}
function updateFaceControls(settings){Object.assign(faceSettings,settings);const previous=textures.face;if(textures.dedicatedFace){for(const t of Object.values(textures.dedicatedFace))t?.isTexture&&t.dispose();delete textures.dedicatedFace;}if(definition.textureLayers?.canvas){textures.classicSource=textures.classicSource||textures.classic.image;textures.classic.dispose();textures.classic=compileTextureLayers(textures.classicSource,textures.patch.image,definition.textureLayers.canvas);}textures.face=buildFaceMaps(data,textures.skin,faceSettings);for(const value of Object.values(previous))if(value?.isTexture)value.dispose();return textures.face;}
async function loadAssets(modelURL='./assets/character.json'){
 garmentAssets=await loadGarmentAssets(definition.garmentAssets||[]);
 const r=await fetch(modelURL,{cache:'no-store'});if(!r.ok)throw Error('Character mesh could not be loaded');const bytes=await r.arrayBuffer();sourceIdentity={url:modelURL,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')};data=JSON.parse(new TextDecoder().decode(bytes));if(data.authoringDefinition){definition={...structuredClone(data.authoringDefinition),...definition};Object.assign(faceSettings,definition.appearance||{});}data.profile.brows={...data.profile.brows,...definition.brows};
 const loader=new T.TextureLoader();textures={};textures.external={};await Promise.all(Object.entries(definition.textureOverrides||{}).map(async([name,url])=>{if(!/^data:image\/(png|jpeg|webp);base64,/.test(url))throw Error('Character textures must be embedded images');const t=await loader.loadAsync(url);t.colorSpace=T.SRGBColorSpace;textures.external[name]=registerTexture(t,definition.textureRegistration?.[name]||[],T);}));await Promise.all(['skin','hair','eyes','brows','outfit','outfit-normal','shoes','shoes-normal'].map(async name=>{const t=await loader.loadAsync('./assets/'+name+'.png');t.colorSpace=name.includes('normal')?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=4;textures[name]=t;}));
 await Promise.all(['leather','canvas','patch','cotton'].map(async name=>{const t=await loader.loadAsync('./assets/generated/'+(['leather','canvas'].includes(name)?name+'-v2':name)+'.png');t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;const repeat={patch:1,leather:6,canvas:12,cotton:8}[name];t.repeat.set(repeat,repeat);textures[name]=t;}));
 if(definition.fabricMaterial?.patch){textures.patch.dispose();textures.patch=plaidFabric(definition.fabricMaterial.patch);}
 textures.authored={};for(const [name,recipe] of Object.entries(definition.surfaceMaterials||{})){const maps={};for(const [slot,url] of Object.entries(recipe.maps||{})){const t=await loader.loadAsync(url);t.colorSpace=slot==='map'?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(recipe.tiling||1,recipe.tiling||1);maps[slot]=t;}if(maps.heightMap&&!maps.normalMap)maps.normalMap=normalFromHeight(maps.heightMap,{strength:recipe.heightScale??.001});if(maps.alphaMap){const original=maps.map;maps.map=mergeAlphaMap(maps.map,maps.alphaMap);original?.dispose();maps.alphaMap.dispose();delete maps.alphaMap;}textures.authored[name]=maps;}
 textures.bootNormal=grainNormal(textures['shoes-normal'],.045);textures.hairstrands=await loader.loadAsync('./assets/generated/hair-strands.png');textures.hairstrands.colorSpace=T.SRGBColorSpace;textures.hairstrands.anisotropy=8;
 textures.bracer=await loader.loadAsync('./assets/generated/bracer-leather-v10.png');textures.bracer.colorSpace=T.SRGBColorSpace;textures.bracer.anisotropy=8;textures.bracer.wrapS=textures.bracer.wrapT=T.RepeatWrapping;textures.bracer.repeat.set(4,3.33);
 textures.bootgrain=textures.bracer.clone();textures.bootgrain.channel=1;textures.bootgrain.repeat.set(1,1);
 textures.corset=textures.leather.clone();textures.corset.repeat.set(2,2);
 textures.leatherRelief=textures.corset.clone();textures.leatherRelief.colorSpace=T.NoColorSpace;
 textures.steelwear=steelWear();
 textures.canvasDetail=compileCanvasTile(definition.fabricMaterial||{});
 textures.classic=await loader.loadAsync('./assets/generated/classic-atlas-v10.png');textures.classic.colorSpace=T.SRGBColorSpace;textures.classic.anisotropy=8;textures.classicOriginal=textures.classic.image;if(definition.fabricMaterial?.regionalWeave){textures.workCloth=compileWorkCloth(data.meshes.find(m=>m.name===(definition.fabricMaterial.sourceMesh||definition.fabricMaterial.mesh)),definition.fabricMaterial.sourceMesh?textures.outfit.image:textures.classic.image,definition.fabricMaterial,definition.fabricMaterial.sourceMesh?textures['outfit-normal'].image:null);textures.classic.dispose();textures.classic=textures.workCloth.map;}
 if(definition.iris){textures.eyes.dispose();textures.eyeSource=textures.eyes.image;textures.eyes=irisTexture(definition.iris,textures.eyeSource);}textures.face=buildFaceMaps(data,textures.skin,faceSettings);textures.guidedHair=strandTexture(definition.hairAtlas||{});textures.hairSurface=hairSurfaceMaps(textures.authored?.hairstrands?.map||textures.guidedHair);textures.lashes=lashTexture();textures.scalp=scalpTexture(definition.hairAtlas||{});textures.directionalBrows=browTexture(data.profile.brows);textures.repair=repairFabric();textures.tailoredLeather=tailoredLeather(textures.leather.image,textures.classicOriginal,definition.leatherPalette||{});updateAccessoryLeather(definition.leatherPalette?.accessories);

}
function fabric(kind){return textures[kind];}
// Own the grayscale image source so a black wardrobe variant cannot recolor brown leather.
function grayscaleTexture(texture){
 const c=document.createElement('canvas');c.width=texture.image.width;c.height=texture.image.height;const ctx=c.getContext('2d');ctx.drawImage(texture.image,0,0);const im=ctx.getImageData(0,0,c.width,c.height);
 for(let i=0;i<im.data.length;i+=4){const v=im.data[i]*.2126+im.data[i+1]*.7152+im.data[i+2]*.0722;im.data[i]=im.data[i+1]=im.data[i+2]=v;}ctx.putImageData(im,0,0);
 const result=texture.clone();result.source=new T.Source(c);result.needsUpdate=true;return result;
}
function recolor(texture,rgb){const im=texture.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const image=x.getImageData(0,0,c.width,c.height),p=image.data;for(let i=0;i<p.length;i+=4){const value=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255;for(let j=0;j<3;j++)p[i+j]=rgb[j]*(.65+.45*value);}x.putImageData(image,0,0);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;}
// Deterministic material-space abrasion, independent of lighting and camera.
function steelWear(){const c=document.createElement('canvas'),r=document.createElement('canvas'),h=document.createElement('canvas');c.width=c.height=r.width=r.height=h.width=h.height=512;const ctx=c.getContext('2d'),rc=r.getContext('2d'),hc=h.getContext('2d');hc.fillStyle='#808080';hc.fillRect(0,0,512,512);let seed=4291;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const im=ctx.createImageData(512,512),rough=rc.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const i=(y*512+x)*4,oxidation=Math.max(0,Math.sin(x*.033+Math.sin(y*.021))*Math.sin(y*.037)-.25),brush=3*Math.sin(y*2.1),edge=Math.exp(-Math.min(x,511-x,y,511-y)/12),v=140+rnd()*14+brush-oxidation*24+edge*28;im.data.set([v+oxidation*14,v+2,v-oxidation*6,255],i);const q=190+oxidation*45-edge*28+rnd()*12;rough.data.set([q,q,q,255],i);}ctx.putImageData(im,0,0);rc.putImageData(rough,0,0);for(let i=0;i<520;i++){const x=rnd()*512,y=rnd()*512;for(const [context,color]of [[ctx,i%3?'rgba(191,188,177,.3)':'rgba(48,43,38,.25)'],[rc,'rgba(85,85,85,.35)'],[hc,'rgba(72,72,72,.6)']]){context.strokeStyle=color;context.lineWidth=.3+rnd()*.7;context.beginPath();context.moveTo(x,y);context.lineTo(x+3+rnd()*38,y-2+rnd()*8);context.stroke();}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;textures.steelRoughness=new T.CanvasTexture(r);const height=new T.CanvasTexture(h);textures.steelNormal=normalFromHeight(height,{strength:.0007});height.dispose();return t;}
function updateWorkCloth(cfg){for(const t of Object.values(textures.canvasDetail||{}))t.dispose();textures.canvasDetail=compileCanvasTile(cfg);if(cfg.patch){textures.patch.dispose();textures.patch=plaidFabric(cfg.patch);}definition.fabricMaterial=structuredClone(cfg);for(const t of Object.values(textures.workCloth||{}))t.dispose();textures.workCloth=compileWorkCloth(data.meshes.find(m=>m.name===(cfg.sourceMesh||cfg.mesh)),cfg.sourceMesh?textures.outfit.image:textures.classicOriginal,cfg,cfg.sourceMesh?textures['outfit-normal'].image:null);textures.classicSource=textures.workCloth.map.image;textures.classic=compileTextureLayers(textures.classicSource,textures.patch.image,definition.textureLayers?.canvas||[]);}
function updateAccessoryLeather(cfg){if(!cfg)return;
 for(const t of Object.values(textures.trimLeather||{}))t.dispose();
 textures.trimLeather=tailoredLeather(textures.leather.image,textures.classicOriginal,{...cfg,procedural:true,resolution:512,seamPositions:[],boundaryStitching:true});
 const repeat=(t,x,y)=>{const out=t.clone();out.wrapS=out.wrapT=T.RepeatWrapping;out.repeat.set(x,y);return out;};
 for(const key of ['bracer','wrapRelief','wrapRoughness','bootgrain','bootRoughness','bootRelief'])textures[key]?.dispose();
 textures.bracer=repeat(textures.trimLeather.map,4,3.33);textures.wrapRelief=repeat(textures.trimLeather.bump,4,3.33);textures.wrapRoughness=repeat(textures.trimLeather.rough,4,3.33);
 textures.bootgrain=repeat(textures.trimLeather.map,1,1);textures.bootgrain.channel=1;
 textures.bootRoughness=repeat(textures.trimLeather.rough,1,1);textures.bootRoughness.channel=1;textures.bootRelief=repeat(textures.trimLeather.bump,1,1);textures.bootRelief.channel=1;
}
function updateLeatherPalette(cfg){definition.leatherPalette=cfg;updateAccessoryLeather(cfg.accessories);for(const t of Object.values(textures.tailoredLeather||{}))t.dispose();textures.tailoredLeather=tailoredLeather(textures.leather.image,textures.classicOriginal,cfg);}
function materials(){
 const standard=(options)=>new T.MeshStandardMaterial(options);
 // The envelope is an exterior coverage shell. Rendering its inside hides
 // the double-sided strand cards through the open face/nape and creates flat panels.
 // Legacy volume patches still require two-sided coverage.
 return {denimFray:standard({map:textures.denimFray||=denimFrayTexture(),roughness:.95,alphaTest:.35,side:T.DoubleSide}),tear:new T.MeshPhysicalMaterial({color:'#b29184',roughness:.12,clearcoat:.7,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide}),cornea:new T.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.10,roughness:.055,ior:1.376,envMapIntensity:1.3,clearcoat:1,clearcoatRoughness:.035,depthWrite:false}),lashes:standard({map:textures.lashes,color:'#ffffff',alphaTest:.1,alphaToCoverage:true,roughness:.9,side:T.DoubleSide}),skin:new T.MeshPhysicalMaterial({map:textures.face.map,normalMap:textures.face.normal,normalScale:new T.Vector2(.28,.28),roughnessMap:textures.face.roughness,vertexColors:false,color:'#e6e8eb',roughness:1,metalness:0,ior:1.4,specularIntensity:.25}),hair:standard({vertexColors:true,map:textures.hair,color:'#8f7770',roughness:.88,alphaTest:.35,side:T.DoubleSide}),hairbase:new T.MeshPhysicalMaterial({map:textures.scalp,bumpMap:textures.scalp,bumpScale:.000015,vertexColors:true,alphaTest:.08,alphaToCoverage:true,color:'#ffffff',roughness:.76,specularIntensity:.22,anisotropy:.55,anisotropyRotation:Math.PI/2,side:definition.hairstyle?.volume?.shell?T.FrontSide:T.DoubleSide}),hairstrands:new T.MeshPhysicalMaterial({vertexColors:true,map:textures.guidedHair,normalMap:textures.hairSurface.normal,normalScale:new T.Vector2(.35,.35),roughnessMap:textures.hairSurface.roughness,color:'#b8a0a0',roughness:.80,specularIntensity:.17,anisotropy:.72,anisotropyRotation:Math.PI/2,alphaTest:.22,alphaToCoverage:true,side:T.DoubleSide}),eyes:new T.MeshPhysicalMaterial({map:textures.eyes,vertexColors:true,color:'#dedbd1',roughness:.12,alphaTest:.5,ior:1.376,specularIntensity:.7}),freckles:standard({vertexColors:true,color:'#825b44',transparent:true,opacity:.42,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1}),brows:standard({map:textures.directionalBrows,color:'#ffffff',roughness:.9,transparent:true,opacity:1,depthWrite:false,alphaTest:data.profile.brows?.densityLayer?0:.015,alphaToCoverage:!data.profile.brows?.densityLayer,side:T.DoubleSide}),cotton:standard({map:fabric('cotton'),normalMap:textures.cottonNormal||=casualCottonNormal(data.meshes.find(m=>m.name==='Casual_shirt')),normalScale:new T.Vector2(.65,.65),roughness:.94,side:T.DoubleSide}),jeans:standard({map:textures.outfit,normalMap:textures['outfit-normal'],normalScale:new T.Vector2(.4,.4),roughness:.92,side:T.DoubleSide}),canvasDetail:standard({map:textures.canvasDetail.map,normalMap:textures.canvasDetail.normal,normalScale:new T.Vector2(.5,.5),roughnessMap:textures.canvasDetail.roughness,roughness:1,side:T.DoubleSide}),canvas:standard({map:textures.classic,roughnessMap:textures.workCloth?.roughness,normalMap:textures.workCloth?.normal||textures['outfit-normal'],normalScale:new T.Vector2(definition.fabricMaterial?.normalStrength??.3,definition.fabricMaterial?.normalStrength??.3),roughness:.94,side:T.DoubleSide}),leather:new T.MeshPhysicalMaterial({vertexColors:true,map:textures.tailoredLeather.map,bumpMap:textures.tailoredLeather.bump,bumpScale:.00035,roughnessMap:textures.tailoredLeather.rough,color:'#ffffff',roughness:1,metalness:0,ior:1.46,specularIntensity:.65,clearcoat:.12,clearcoatRoughness:.5,side:T.DoubleSide}),shoes:standard({map:textures.shoes,normalMap:textures['shoes-normal'],normalScale:new T.Vector2(.45,.45),roughness:.8}),sneakers:standard({map:recolor(textures.shoes,[216,211,200]),alphaTest:.5,normalMap:textures['shoes-normal'],normalScale:new T.Vector2(.35,.35),roughness:.85}),bootleather:standard({map:textures.bootgrain,color:'#bda89f',alphaTest:.5,roughnessMap:textures.bootRoughness,normalMap:textures.bootNormal,normalScale:new T.Vector2(.7,.7),roughness:.92}),darkleather:new T.MeshPhysicalMaterial({map:textures.trimLeather?.map||fabric('leather'),roughnessMap:textures.trimLeather?.rough,bumpMap:textures.trimLeather?.bump||fabric('leather'),bumpScale:.00045,color:'#947c68',roughness:.56,metalness:0,ior:1.46,specularIntensity:.6,clearcoat:.06,clearcoatRoughness:.6,side:T.DoubleSide}),bracerleather:new T.MeshPhysicalMaterial({map:textures.bracer,roughnessMap:textures.wrapRoughness,bumpMap:textures.wrapRelief||textures.bracer,bumpScale:.00065,color:'#d5c6bc',roughness:.58,metalness:0,ior:1.46,specularIntensity:.6,clearcoat:.07,clearcoatRoughness:.6,side:T.DoubleSide}),steel:standard({map:textures.steelwear,normalMap:textures.steelNormal,normalScale:new T.Vector2(.6,.6),roughnessMap:textures.steelRoughness,roughness:.95,metalness:1}),agedmetal:standard({color:'#b1b3ad',roughness:.38,metalness:1}),hem:standard({map:fabric('canvas'),roughness:.94,side:T.DoubleSide}),patch:standard({map:textures.patch,roughness:.94,side:T.DoubleSide}),thread:standard({color:'#78634e',roughness:1}),metal:standard({color:'#8c8b81',roughness:.61,metalness:.65})};
}
function smoothNormals(g){const p=g.attributes.position,n=g.attributes.normal,groups=new Map();for(let i=0;i<p.count;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*100000)).join(',');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(i);}for(const ids of groups.values()){const v=new T.Vector3();for(const i of ids)v.add(new T.Vector3(n.getX(i),n.getY(i),n.getZ(i)));v.normalize();for(const i of ids)n.setXYZ(i,v.x,v.y,v.z);}}
const vec=a=>new T.Vector3(...a);
// One skinned mesh per selectable outfit, retaining material groups and one shared skeleton.
function combineCharacter(c){
 const parts=c.root.children.filter(o=>o.isSkinnedMesh),materials=[],offsets=new Map();
 const arrays={position:[],normal:[],uv:[],uv1:[],color:[],skinIndex:[],skinWeight:[]},sizes={position:3,normal:3,uv:2,uv1:2,color:4,skinIndex:4,skinWeight:4};
 const indices=[],groups=[];let offset=0;
 for(const part of parts){const g=part.geometry;
  // glTF always multiplies COLOR_0. Remove attributes ignored by the live material
  // before merging so exported primitives receive neutral white, including eyes.
  if(!part.material.vertexColors)g.deleteAttribute('color');
  offsets.set(part,offset);let materialIndex=materials.indexOf(part.material);if(materialIndex<0){materialIndex=materials.length;materials.push(part.material);}
  for(const [name,size] of Object.entries(sizes)){const a=g.attributes[name]||(name==='uv1'?g.attributes.uv:null);for(let i=0;i<g.attributes.position.count;i++)for(let k=0;k<size;k++)arrays[name].push(a&&k<a.itemSize?a.getComponent(i,k):name==='color'?1:0);}
  const start=indices.length;for(let k=0;k<g.index.count;k+=3){const ids=[g.index.getX(k),g.index.getX(k+1),g.index.getX(k+2)],p=ids.map(i=>new T.Vector3().fromBufferAttribute(g.attributes.position,i));if(new T.Vector3().subVectors(p[1],p[0]).cross(new T.Vector3().subVectors(p[2],p[0])).lengthSq()>1e-24)indices.push(...ids.map(i=>i+offset));}if(indices.length>start)groups.push({start,count:indices.length-start,materialIndex});offset+=g.attributes.position.count;
 }
 const geometry=new T.BufferGeometry();for(const [name,size] of Object.entries(sizes))geometry.setAttribute(name,name==='skinIndex'?new T.Uint16BufferAttribute(arrays[name],size):new T.Float32BufferAttribute(arrays[name],size));geometry.setIndex(indices);for(const g of groups)geometry.addGroup(g.start,g.count,g.materialIndex);
 if(definition.batchMaterials)batchOpaqueGroups(geometry,materials);const combined=new T.SkinnedMesh(geometry,materials);combined.name=(definition.name||'Cait')+'_'+c.outfit+'_skinned';combined.frustumCulled=false;combined.receiveShadow=true;
 // Preserve opaque self-shadows while excluding hair/eye alpha layers per group.
 configureCharacterShadows(combined);c.root.add(combined);combined.bind(c.skeleton);combined.normalizeSkinWeights();
 c.soleSamples=c.soleSamples.map(i=>i+offsets.get(c.shoe));c.shoe=combined;c.mesh=combined;
 // Retain authoring parts for export baking, without adding extra scene meshes.
 c.parts=parts;for(const part of parts)c.root.remove(part);
 combined.userData={materialParts:parts.map(p=>({name:p.name,vertexOffset:offsets.get(p),vertexCount:p.geometry.attributes.position.count})),skeletonBones:c.bones.length};
}
function makeCait(outfit='classic'){
 if(!['classic','casual','anatomy'].includes(outfit))throw Error('This game installs Classic and Casual only. Additional outfits are archived in Cait’s Castle.');
 inheritWardrobeHeads(data);
 if(!data)throw Error('Load character assets first');
 const root=new T.Group();root.name=(definition.name||'Cait')+'_'+outfit;const bones=data.bones.map(b=>{const o=new T.Bone();o.name=b.name;return o;});const byName=Object.fromEntries(bones.map(b=>[b.name,b]));
 data.bones.forEach((b,i)=>{const parent=b.parent<0?root:bones[b.parent];parent.add(bones[i]);bones[i].position.copy(vec(b.head));if(b.parent>=0)bones[i].position.sub(vec(data.bones[b.parent].head));});root.updateMatrixWorld(true);const skeleton=new T.Skeleton(bones);skeleton.calculateInverses();const mats=materials();for(const [name,parent] of Object.entries(definition.materialTemplates||{})){if(!mats[parent])throw Error('Unknown material template '+parent);mats[name]=mats[parent].clone();}mats.denimShorts=mats.jeans.clone();mats.skirtDenim=mats.jeans.clone();mats.blackBootLeather=mats.bootleather.clone();mats.blackBootShaft=mats.bracerleather.clone();mats.blackBootLeather.map=textures.blackBootColor||=grayscaleTexture(mats.bootleather.map);mats.blackBootShaft.map=textures.blackBootShaftColor||=grayscaleTexture(mats.bracerleather.map);if(['casual3','casual4'].includes(outfit)){mats.cottonPink=mats.cotton.clone();mats.cottonPink.color.set('#e9a3b8');mats.cottonRed=mats.cotton.clone();mats.cottonRed.color.set('#bd292b');mats.blackDenim=mats.jeans.clone();if(!textures.blackDenim){const source=mats.jeans.map.image,canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0);const image=ctx.getImageData(0,0,canvas.width,canvas.height);for(let i=0;i<image.data.length;i+=4){const gray=image.data[i]*.2126+image.data[i+1]*.7152+image.data[i+2]*.0722;image.data[i]=image.data[i+1]=image.data[i+2]=gray;}ctx.putImageData(image,0,0);textures.blackDenim=mats.jeans.map.clone();textures.blackDenim.source=new T.Source(canvas);textures.blackDenim.needsUpdate=true;}mats.blackDenim.map=textures.blackDenim;mats.blackDenim.color.set('#b2b2b2');}
 if(definition.iris?.normalRelief){mats.eyes.normalMap=textures.irisNormal||=irisNormalTexture(definition.iris);mats.eyes.normalScale.setScalar(1);}
 if(definition.faceAtlas){const maps=textures.dedicatedFace||=buildDedicatedFace(data,textures.skin,faceSettings,{...definition.faceAtlas,resolution:definition.textureQuality==='mobile'?Math.min(512,definition.faceAtlas.resolution):definition.faceAtlas.resolution});mats.face=mats.skin.clone();mats.face.map=maps.map;mats.face.normalMap=maps.normal;mats.face.roughnessMap=maps.roughness;}
 // Material variants share the parent surface, with fitted stitches baked in UV space.
 for(const mesh of data.meshes.filter(m=>m.surfaceStitches?.length)){
  const original=mesh.baseSurfaceMaterial||mesh.material;mesh.baseSurfaceMaterial=original;const name=original+'_stitched_'+mesh.name;
  if(!mats[name]){const parent=mats[original];if(!parent)continue;const maps=textures[name]||=stitchedMaps(mesh,{map:parent.map,roughness:parent.roughnessMap||textures.canvasDetail.roughness});const mat=parent.clone();mat.map=maps.map;mat.normalMap=maps.normal;mat.normalScale.set(.45,.45);mat.roughnessMap=maps.roughness;mats[name]=mat;}mesh.material=name;
 }
 for(const mat of Object.values(mats))if(mat.bumpMap&&!mat.normalMap){textures.bakedNormals??={};mat.normalMap=textures.bakedNormals[mat.bumpMap.uuid]||=normalFromHeight(mat.bumpMap,{strength:mat.bumpScale/.25});mat.normalScale.set(1,1);mat.bumpMap=null;}
 for(const [name,material] of Object.entries(mats)){material.name=name;for(const [slot,map] of Object.entries(textures.authored?.[name]||{}))if(slot!=='heightMap')material[slot]=map;const authored=definition.surfaceMaterials?.[name];if(textures.authored?.[name]?.normalMap)material.bumpMap=null;if(authored&&material.normalScale)material.normalScale.setScalar(authored.normalStrength??1);if(textures.external?.[name]){material.map=textures.external[name];material.color.set('#ffffff');}const v={...definition.materialOverrides?.[name],...definition.outfitMaterialOverrides?.[outfit]?.[name]};for(const flag of ['alphaToCoverage','transparent','depthWrite','vertexColors'])if(typeof v?.[flag]==='boolean')material[flag]=v[flag];if(typeof v?.doubleSided==='boolean')material.side=v.doubleSided?T.DoubleSide:T.FrontSide;if(v?.color)material.color.set(v.color);if(Number.isFinite(v?.normalStrength)&&material.normalScale)material.normalScale.setScalar(v.normalStrength);for(const property of ['anisotropy','anisotropyRotation','alphaTest','roughness','opacity','clearcoat','clearcoatRoughness','specularIntensity','envMapIntensity','ior','metalness','transmission','thickness'])if(Number.isFinite(v?.[property]))material[property]=v[property];if(name==='eyes'&&definition.iris)material.vertexColors=false;if(v?.transmission>0)material.transparent=false;const limit=name==='face'?(definition.textureQuality==='mobile'?Math.min(512,definition.faceAtlas.resolution):definition.faceAtlas.resolution):{high:2048,balanced:1024,mobile:512}[definition.textureQuality||'high'];textures.scaled??={};for(const slot of ['map','normalMap','roughnessMap','metalnessMap','aoMap','alphaMap','bumpMap'])if(material[slot]){const t=material[slot];material[slot]=textures.scaled[t.uuid+'_'+limit]||=resizedTexture(t,limit);}}
 for(const m of (outfit==='anatomy'?[data.anatomy]:['casual2','casual3','casual4'].includes(outfit)?casualTwoMeshes(data,definition.casualTwo,outfit!=='casual2',outfit==='casual4'):data.meshes)){if(m.name==='Face_freckles'||definition.hiddenMeshes?.includes(m.name))continue;if(!outfitIncludesMesh(m.name,outfit))continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.position,3));if(m.material==='brows'&&m.name!=='Directional_brows'){const pos=g.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,1.580+(pos.getY(i)-1.580)*1.25-.0035);}g.setAttribute('uv',new T.Float32BufferAttribute(m.uv,2));if(['bootleather','blackBootLeather'].includes(m.material)){const detail=[];for(let i=0;i<m.position.length;i+=3)detail.push((m.position[i]+.3)/.16,(m.position[i+1]+m.position[i+2])/.16);g.setAttribute('uv1',new T.Float32BufferAttribute(detail,2));}g.setAttribute('skinIndex',new T.Uint16BufferAttribute(m.skinIndex,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(m.skinWeight,4));if(m.color&&m.material!=='skin')g.setAttribute('color',new T.Float32BufferAttribute(m.color,m.color.length/(m.position.length/3)));if(m.material==='eyes'){const col=[];for(let i=0;i<m.uv.length;i+=2){const u=m.uv[i],v=m.uv[i+1],r=Math.min(Math.hypot(u-.3,v-.3),Math.hypot(u-.7,v-.7)),f=Math.max(0,Math.min(1,(.12-r)/.015));col.push(1-.05*f,1-.40*f,1-.23*f);}g.setAttribute('color',new T.Float32BufferAttribute(col,3));}g.setIndex(m.material==='lashes'?m.index.filter((_,i)=>{const first=i-i%3;const x=(m.position[m.index[first]*3]+m.position[m.index[first+1]*3])/2;return Math.abs(x)>.019&&Math.abs(x)<.047;}):m.material==='brows'&&m.name!=='Directional_brows'?m.index.filter((_,i)=>{const first=i-i%3,ids=m.index.slice(first,first+3);const x=ids.reduce((a,j)=>a+Math.abs(m.position[j*3]),0)/3,y=ids.reduce((a,j)=>a+m.position[j*3+1],0)/3;return x>.027||y>1.582;}):m.index);if(m.normal){g.setAttribute('normal',new T.Float32BufferAttribute(m.normal,3));g.normalizeNormals();}else{g.computeVertexNormals();smoothNormals(g);}if(definition.legSurface?.enabled&&['Classic_trousers','Casual_jeans','Casual_exposed_legs','Casual_denim_shorts'].includes(m.name)){refineLegSurface(g,{...definition.legSurface,maxEdge:m.name==='Classic_trousers'?.012:.025,preserveNormals:!!m.normal});if(!m.normal)smoothNormals(g);}if(!definition.faceAtlas||!/_body$/.test(m.name))prepareCasualSurface(g,m.name);if(m.material==='hairstrands')blendHairEnvelopeNormals(g,definition.hairstyle?.volume?.shell,definition.hairAtlas?.normalBlend||0);const mesh=new T.SkinnedMesh(g,mats[m.name.startsWith('Classic_wrap')?'bracerleather':m.name==='Classic_belt'?'darkleather':m.material]);mesh.name=m.name;mesh.castShadow=!m.material.endsWith('Sheer')&&m.material!=='brows'&&m.material!=='freckles'&&m.material!=='hairstrands';mesh.receiveShadow=m.material!=='brows';mesh.frustumCulled=false;root.add(mesh);mesh.bind(skeleton);mesh.normalizeSkinWeights();}
 if(definition.faceAtlas){for(const part of [...root.children].filter(p=>p.isSkinnedMesh&&p.material===mats.skin&&/_body$/.test(p.name))){const old=part.geometry,split=splitFaceGeometry(old,{...definition.faceAtlas,bounds:textures.dedicatedFace.bounds});part.geometry=split.body;prepareCasualSurface(part.geometry,part.name);const face=new T.SkinnedMesh(split.face,mats.face);face.name=part.name+'_face';face.frustumCulled=false;face.receiveShadow=part.receiveShadow;face.castShadow=part.castShadow;root.add(face);face.bind(skeleton);old.dispose();}}
 const shoe=root.children.find(o=>o.isSkinnedMesh&&(o.name==='Classic_boots'||o.name==='Winter_boots'||o.name==='Soccer_cleats'||o.name==='Julia_boots'||o.name==='Gaby_boots'||o.name==='Reporter_pumps'||o.name==='Floral_boots'||o.name==='Shearling_boots'||o.name==='Cowgirl_boots'||o.name==='Nevan_shoes'||o.name==='Cheer_shoes'||o.name==='Reporter2_boots'||o.name==='Kasumi_sole_-1'||o.name==='Summer_sole_-1'||o.name==='Night3_stocking_foot_-1'||o.name==='Night2_sock_foot_-1'||o.name==='Nightgown_feet'||o.name==='Yoga_shoes'||o.name==='Hitomi_shoes'||o.name==='Casual_shoes'||o.name==='Anatomy_body'));const soleSamples=[];for(let i=0;i<shoe.geometry.attributes.position.count;i++)if(shoe.geometry.attributes.position.getY(i)<.018)soleSamples.push(i);
 const c={root,bones,byName,skeleton,mats,outfit,shoe,soleSamples,rest:new Map(bones.map(b=>[b.name,b.position.clone()]))};
 // Small garment hardware is separate geometry; body, face and clothes are skinned meshes.
 if(outfit==='classic'&&data.meshes.some(m=>m.name==='Classic_vest')){
 const vest=data.meshes.find(m=>m.name==='Classic_vest');
 // Reuse the spatial surface query: decoration vertices must not each scan
 // every garment triangle when panel resolution increases.
 const queryVest=frontSurface(vest,.008),surfaceCache=new Map(),minFrontDepth=definition.garments?.find(g=>g.mesh===vest.name)?.detailProjection?.minFrontDepth;
 function surface(x,y){const key=x+','+y;if(surfaceCache.has(key))return surfaceCache.get(key);const hit=queryVest([x,y,0]);let result=null;if(hit&&(!Number.isFinite(minFrontDepth)||hit.point[2]>=minFrontDepth)){const weights=new Map();hit.ids.forEach((j,k)=>{for(let l=0;l<4;l++){const bi=vest.skinIndex[j*4+l],bw=vest.skinWeight[j*4+l]*hit.weights[k];weights.set(bi,(weights.get(bi)||0)+bw);}});result={z:hit.point[2],weights:[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4)};}surfaceCache.set(key,result);return result;}

 function ornament(geometry,material,weightAt){const si=[],sw=[],p=geometry.attributes.position;for(let i=0;i<p.count;i++){const h=weightAt(p.getX(i),p.getY(i));let weights=h?.weights||[[data.bones.findIndex(b=>b.name==='spine02'),1]];weights=weights.map(([b,w])=>[b,Math.max(0,w)]);while(weights.length<4)weights.push([0,0]);const total=weights.reduce((s,a)=>s+a[1],0)||1;si.push(...weights.map(a=>a[0]));sw.push(...weights.map(a=>a[1]/total));}geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));const m=new T.SkinnedMesh(geometry,material);m.frustumCulled=false;root.add(m);m.bind(skeleton);m.castShadow=true;}
 for(let i=0;i<7;i++){const y=1.005+i*.045,h=surface(0,y);if(!h)continue;const g=new T.SphereGeometry(.0065,20,12).scale(1,1,.4).translate(0,y,h.z+.003);ornament(g,mats.metal,()=>h);}
 const buckle=surface(0,.990);if(buckle){
  const fittedBand=data.meshes.find(m=>m.name===definition.waistBand?.mesh),attachment=fittedBand?.attachmentCurve?.[0];
  if(attachment&&fittedBand){buckle.weights=Array.from({length:4},(_,k)=>[fittedBand.skinIndex[k],fittedBand.skinWeight[k]]);}
  const belt=definition.waistBand,y=belt?belt.height-belt.frontDrop:.975,z=attachment?attachment[2]+belt.thickness+.004:belt?Math.max(buckle.z+.006,belt.centerZ+belt.radiusZ+belt.thickness+.004):buckle.z+.006,bw=belt?.buckleWidth??.048,bh=belt?.buckleHeight??.048,bt=belt?.buckleThickness??.008;
  ornament(new T.SphereGeometry(1,32,16).scale(bw/2,bh/2,bt/2).translate(0,y,z),mats.agedmetal,()=>buckle);
  const rim=[];for(let i=0;i<=80;i++){const t=i/80*Math.PI*2;rim.push(new T.Vector3((bw/2-.001)*Math.cos(t),y+(bh/2-.001)*Math.sin(t),z+.003));}
  ornament(new T.TubeGeometry(new T.CatmullRomCurve3(rim),80,.0017,6,false),mats.metal,()=>buckle);
  // Raised Celtic trefoil relief; fine engraving is estimated from the reference.
  const knot=[];for(let i=0;i<=120;i++){const t=i/120*Math.PI*2;knot.push(new T.Vector3(.004*(Math.sin(t)+2*Math.sin(2*t)),y+.005*(Math.cos(t)-2*Math.cos(2*t)),z+.004+.0006*Math.sin(3*t)));}
  ornament(new T.TubeGeometry(new T.CatmullRomCurve3(knot),120,.0011,6,false),mats.metal,()=>buckle);
 }
 if(definition.leatherPalette?.stitchMode!=='texture'){const stitchPositions=[],stitchIndices=[];
 for(const x of [-.079,-.071,-.013,.013,.071,.079])for(let y=1.015;y<1.345;y+=.006){const a=surface(x,y),b=surface(x,y+.0025);if(a&&b){const n=stitchPositions.length/3;stitchPositions.push(x-.0003,y,a.z+.0015,x+.0003,y,a.z+.0015,x+.0003,y+.0025,b.z+.0015,x-.0003,y+.0025,b.z+.0015);stitchIndices.push(n,n+1,n+2,n,n+2,n+3);}}
 const stitchGeometry=new T.BufferGeometry();stitchGeometry.setAttribute('position',new T.Float32BufferAttribute(stitchPositions,3));stitchGeometry.setIndex(stitchIndices);stitchGeometry.computeVertexNormals();ornament(stitchGeometry,mats.thread,surface);
 for(const x of [-.075,-.009,.009,.075]){const pts=[];for(let i=0;i<22;i++){const y=.985+i*.017,h=surface(x,y);if(h)pts.push(new T.Vector3(x,y,h.z+.0012));}if(pts.length>3){const spline=new T.CatmullRomCurve3(pts),fitted=new T.Curve();fitted.getPoint=(t,target=new T.Vector3())=>{spline.getPoint(t,target);const h=surface(target.x,target.y);if(h)target.z=h.z+.0012;return target;};ornament(new T.TubeGeometry(fitted,80,.0005,6,false),mats.thread,surface);}}
 }
 }
 if(definition.mouthInterior?.enabled)addMouthInterior(root,skeleton,bones,mats,definition.mouthInterior);
 installGarmentAssets(c,garmentAssets,data);
 repairCharacterWardrobe(c);
 root.traverse(o=>{if(o.isMesh)for(const material of [].concat(o.material||[]))applyNormalSettings(material,{...definition.materialOverrides?.[material.name],...definition.outfitMaterialOverrides?.[outfit]?.[material.name]});});
 combineCharacter(c);
 root.userData={characterId:definition.id||'cait',characterName:definition.name||'Cait',description:'Character study. Anatomical MakeHuman CC0 topology, UV textures and weighted skinning. Reference-derived estimates, not a scan.',outfit,heightMetres:definition.heightMetres||1.68};root.scale.setScalar((definition.heightMetres||1.68)/1.68);return c;
}
function point(name){return vec(data.bones.find(b=>b.name===name).head);}
const q=new T.Quaternion();
const handFrames={};
function relaxFingers(n,side){
 let frame=handFrames[side];
 if(!frame){
  const bone=name=>data.bones.find(b=>b.name===name+'_'+side);
  const middle=bone('finger3-1'),index=bone('finger2-1'),pinky=bone('finger5-1');
  frame=handFrames[side]={forward:vec(middle.tail).sub(vec(middle.head)).normalize(),axis:vec(pinky.head).sub(vec(index.head)).normalize().multiplyScalar(side==='L'?1:-1),directions:{}};
  for(let f=1;f<=5;f++){const b=bone('finger'+f+'-1');frame.directions[f]=vec(b.tail).sub(vec(b.head)).normalize();}
 }
 for(let f=1;f<=5;f++){
  const from=frame.directions[f],toward=from.clone().lerp(frame.forward,f===1?.32:.78).normalize();
  const accumulated=new T.Quaternion().setFromUnitVectors(from,toward);
  accumulated.premultiply(new T.Quaternion().setFromAxisAngle(frame.axis,f===1?.08:.16+(f-2)*.025));
  n['finger'+f+'-1_'+side].quaternion.copy(accumulated);
  for(let j=2;j<=3;j++){
   const angle=f===1?.12:j===2?.32+(f-2)*.025:.17;
   const axis=frame.axis.clone().applyQuaternion(accumulated.clone().invert());
   const joint=n['finger'+f+'-'+j+'_'+side];
   joint.quaternion.setFromAxisAngle(axis,angle);
   accumulated.multiply(joint.quaternion);
  }
 }
}
function pose(c,mode,t,options={}){
 const dialogue=sampleDialogue(mode,t,options);if(dialogue){mode='idle';t=dialogue.baseTime;}
 for(const b of c.bones){b.quaternion.identity();b.position.copy(c.rest.get(b.name));}
 applyFacialPose(c,definition.facialPose);
 const idle=mode==='idle'&&(definition.idlePose||dialogue)?validateIdle(definition.idlePose):null;const n=c.byName,walk=mode==='walk',wave=mode==='wave',tp=mode==='tpose';const period=walk?1.30:wave?3.6:6,phase=t*2*Math.PI/period;
 // Small lateral transfer over the supporting foot; idle rests on the left leg.
 n.root.position.x+=tp?0:walk?.009*Math.sin(phase):idle?idle.pelvisShift:.05;
 // Idle pelvis rolls toward the supporting leg; the spine counterbalances it.
 if(mode==='idle')n.root.rotation.z=idle?idle.pelvisTilt:.025;
 n.root.position.y+=walk?.004*(Math.cos(phase*2)-1):tp?0:.001*Math.sin(phase*2);
 n.spine03.rotation.y=walk?.025*Math.sin(phase):tp?0:idle?-idle.torsoTurn:-.025;n.spine01.rotation.z=tp?0:walk?.008*Math.sin(phase):-(idle?idle.shoulderCounterTilt:.045)+.003*Math.sin(phase);n.head.rotation.y=tp?0:wave?-.08:.025*Math.sin(phase);n.head.rotation.z=wave?-.025:0;
 for(const side of ['L','R']){
  const s=side==='L'?1:-1,p=phase+(s===1?0:Math.PI),swing=Math.sin(p);
  n['upperleg01_'+side].rotation.z=tp?0:walk?-s*.135:side==='L'?(idle?-.12-(idle.weight-.5)*.14:-.16):.09;
  n['upperleg01_'+side].rotation.x=walk?-.24*swing:tp?0:side==='R'?-.12:0;
  n['lowerleg01_'+side].rotation.x=walk?.035+.43*Math.max(0,-swing):tp?0:side==='R'?(idle?idle.freeKnee:.23):.015;
  n['foot_'+side].rotation.x=walk?-.035-.16*Math.max(0,-swing):tp?0:side==='R'?-.11:-.015;
  const upper=n['upperarm01_'+side],lower=n['lowerarm01_'+side],wrist=n['wrist_'+side];
  const a=point('upperarm01_'+side),b=point('lowerarm01_'+side),d=point('wrist_'+side);const fromUpper=b.clone().sub(a).normalize(),fromLower=d.clone().sub(b).normalize();
  let targetUpper=new T.Vector3(s*.16,-1,walk?.18*swing:.025),targetLower=new T.Vector3(s*.08,-1,walk?.16*swing+.09:.16);
  if(idle){targetUpper.x+=s*(side==='L'?.035:-.025);targetLower.z+=side==='L'?-.025:.035;}if(tp){targetUpper.set(s,0,0);targetLower.set(s,0,0);}
  if(wave&&side==='R'){targetUpper.set(-.8,-.45,.1);targetLower.set(-.15+.09*Math.sin(phase*3),1,.2);}
  const gesture=dialogue?.arms[side];
  if(gesture){targetUpper.normalize().lerp(new T.Vector3(...gesture.upper).normalize(),gesture.weight);targetLower.normalize().lerp(new T.Vector3(...gesture.lower).normalize(),gesture.weight);}
  upper.quaternion.setFromUnitVectors(fromUpper,targetUpper.normalize());
  lower.quaternion.setFromUnitVectors(fromLower,targetLower.normalize().applyQuaternion(q.copy(upper.quaternion).invert()));
  if(wave&&side==='R'){wrist.rotation.y=-.25;wrist.rotation.z=.18*Math.sin(phase*3);wrist.rotation.x=.10*Math.cos(phase*3);}
  if(!tp&&!(wave&&side==='R'))relaxFingers(n,side);
  if(gesture){
   // Supination around the hand's long axis opens the palm without bending
   // the wrist sideways. Derive this frame from the compatible rig itself.
   const forward=point('finger3-1_'+side).sub(point('wrist_'+side)).normalize();
   const across=point('finger2-1_'+side).sub(point('finger5-1_'+side)).normalize();
   const palm=across.cross(forward).normalize().multiplyScalar(side==='R'?1:-1);
   const armQ=upper.quaternion.clone().multiply(lower.quaternion),axis=forward.clone().applyQuaternion(armQ);
   const current=palm.applyQuaternion(armQ),desired=new T.Vector3(0,1,0).addScaledVector(axis,-axis.y).normalize();
   const twist=Math.atan2(axis.dot(current.clone().cross(desired)),current.dot(desired));
   wrist.quaternion.setFromAxisAngle(forward,twist*gesture.palmUp*gesture.weight);
   for(let f=1;f<=5;f++)for(let j=1;j<=3;j++)n['finger'+f+'-'+j+'_'+side].quaternion.slerp(new T.Quaternion(),gesture.weight*gesture.open*.8);
  }
 }
 if(dialogue){for(const [name,angles] of Object.entries(dialogue.rotations))if(n[name]){n[name].rotateX(angles[0]);n[name].rotateY(angles[1]);n[name].rotateZ(angles[2]);}for(const [name,offset] of Object.entries(dialogue.positions))if(n[name])n[name].position.add(new T.Vector3(...offset));}
 // Counter-rotate the ankles so hip adduction and the relaxed knee do not
 // tip the whole boot onto an edge or onto its toe.
 c.root.updateMatrixWorld(true);
 for(const side of ['L','R']){
  const foot=n['foot_'+side];
  foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion())).invert();
  if(idle)foot.rotateY(side==='L'?-.035:.08);if(walk){const p=phase+(side==='L'?0:Math.PI);foot.rotateX(-.09*Math.max(0,-Math.sin(p)));}
 }
 c.root.updateMatrixWorld(true);
 let floor=Infinity;const solePoint=new T.Vector3();for(const i of c.soleSamples){solePoint.fromBufferAttribute(c.shoe.geometry.attributes.position,i);c.shoe.applyBoneTransform(i,solePoint);floor=Math.min(floor,solePoint.y);}if(Number.isFinite(floor)){n.root.position.y+=.002-floor;c.root.updateMatrixWorld(true);}
 if(idle){const key=JSON.stringify(idle),foot=n.foot_L.getWorldPosition(new T.Vector3());if(c._idleAnchorKey!==key||t===0){c._idleAnchor=foot.clone();c._idleAnchorKey=key;}else {n.root.position.x+=c._idleAnchor.x-foot.x;n.root.position.y+=c._idleAnchor.y-foot.y;n.root.position.z+=c._idleAnchor.z-foot.z;c.root.updateMatrixWorld(true);}}
}
function clipsFor(c,options={}){
 if(options.secondaryOnly)return bakeSecondaryMotion(c,definition.secondaryMotion,pose);
 const settings=dialogueOptions(options),modes=options.dialogueOnly?[]:['idle','walk','wave','tpose'];
 modes.push(...dialogueAnimations.map(c=>c.name));
 const clips=modes.map(mode=>{
  const spec=dialogueAnimations.find(c=>c.name===mode),duration=spec?spec.duration/settings.speed:mode==='walk'?1.30:mode==='wave'?3.6:6;
  const count=mode==='tpose'?1:Math.ceil(duration*30),times=[],values=c.bones.map(()=>({q:[],p:[]}));
  for(let i=0;i<=count;i++){
   const t=i/count*duration;pose(c,mode,t,spec?settings:{});times.push(t);
   c.bones.forEach((b,j)=>{values[j].q.push(...b.quaternion.toArray());values[j].p.push(...b.position.toArray());});
  }
  const faceSample=spec&&settings.facialAccents?sampleDialogue(mode,0,settings):null;
  const facialBones=new Set(faceSample?[...Object.keys(faceSample.rotations),...Object.keys(faceSample.positions)]:[]);
  const tracks=[];
  c.bones.forEach((b,j)=>{
   if(spec&&settings.upperBodyOnly&&!isDialogueUpperBone(b.name))return;
   // Face, gaze and jaw channels are deliberately absent from body clips.
   if(spec&&!isDialogueBodyBone(b.name)&&!facialBones.has(b.name))return;
   tracks.push(new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,values[j].q));
   if(b.name==='root'||values[j].p.some((v,i)=>Math.abs(v-values[j].p[i%3])>1e-8))tracks.push(new T.VectorKeyframeTrack(b.name+'.position',times,values[j].p));
  });
  const clip=new T.AnimationClip(mode,duration,tracks);clip.userData={loop:spec?.loop??true,phases:spec?Object.fromEntries(Object.entries(spec.phases).map(([key,value])=>[key,value/settings.speed])):undefined,independentChannels:!!spec,upperBodyOnly:!!spec&&settings.upperBodyOnly};return clip;
 });
 if(definition.secondaryMotion?.enabled)clips.push(...bakeSecondaryMotion(c,definition.secondaryMotion,pose));
 return clips;
}

 function applyDialogueOverlay(c,mode,t,options={}){const sample=sampleDialogue(mode,t,options);if(!sample)throw Error('Unknown dialogue clip');const facialBones=[...Object.keys(sample.rotations),...Object.keys(sample.positions)].filter(name=>!isDialogueBodyBone(name));blendDialoguePose(c,()=>pose(c,mode,t,options),{...options,facialBones});}
 return {applyDialogueOverlay,get sourceIdentity(){return sourceIdentity;},updateWorkCloth,updateLeatherPalette,updateTextureLayers(layers){definition.textureLayers=structuredClone(layers);const source=textures.classicSource||textures.classic.image;textures.classicSource=source;textures.classic.dispose();textures.classic=compileTextureLayers(source,textures.patch.image,layers.canvas||[]);},updateHairAtlas(settings){const next=strandTexture(settings);definition.hairAtlas=structuredClone(settings);textures.guidedHair.dispose();textures.guidedHair=next;textures.scalp.dispose();textures.scalp=scalpTexture(settings);for(const t of Object.values(textures.hairSurface||{}))t.dispose();textures.hairSurface=hairSurfaceMaps(textures.authored?.hairstrands?.map||next);},updateIris(recipe){const next=irisTexture(recipe,textures.eyeSource||textures.eyes.image);definition.iris=structuredClone(recipe);textures.irisNormal?.dispose();delete textures.irisNormal;textures.eyes.dispose();textures.eyes=next;},updateBrows(settings){data.profile.brows={...data.profile.brows,...settings};textures.directionalBrows.dispose();textures.directionalBrows=browTexture(data.profile.brows);},setDefinition(next){definition=structuredClone(next);for(const key of Object.keys(handFrames))delete handFrames[key];},dispose(){disposeGarmentAssets(garmentAssets);garmentAssets=[];const seen=new Set();function visit(o){if(!o||typeof o!=="object"||seen.has(o))return;seen.add(o);if(o.isTexture){o.dispose();return;}for(const v of Object.values(o))visit(v);}visit(textures);data=null;textures=null;},loadAssets,characterData,faceControls,updateFaceControls,makeCharacter:makeCait,makeCait,pose,clipsFor,combineCharacter,smoothNormals};
}
const defaultRuntime=createCharacterRuntime();
export const loadAssets=(...args)=>defaultRuntime.loadAssets(...args);
export const characterData=(...args)=>defaultRuntime.characterData(...args);
export const faceControls=(...args)=>defaultRuntime.faceControls(...args);
export const updateFaceControls=(...args)=>defaultRuntime.updateFaceControls(...args);
export const makeCait=(...args)=>defaultRuntime.makeCait(...args);
export const pose=(...args)=>defaultRuntime.pose(...args);
export const clipsFor=(...args)=>defaultRuntime.clipsFor(...args);
export const combineCharacter=(...args)=>defaultRuntime.combineCharacter(...args);
export const smoothNormals=(...args)=>defaultRuntime.smoothNormals(...args);

export const loadedSourceIdentity=()=>defaultRuntime.sourceIdentity;

export const exportCurrentRuntime=()=>defaultRuntime;
