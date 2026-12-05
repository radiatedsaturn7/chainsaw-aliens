import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
// Optional authored garment assets replace named parts before character batching.
// Body geometry and the character skeleton remain owned by the generator.
export async function loadGarmentAssets(config=[]){
 const assets=[];for(const entry of config){const gltf=await new GLTFLoader().loadAsync(entry.url),parts=[];gltf.scene.traverse(p=>{if(p.isSkinnedMesh)parts.push(p);});if(!parts.length)throw Error('Garment asset has no skinned parts');const names=new Set(parts.map(p=>p.name));for(const name of entry.replace)if(!names.has(name))throw Error('Garment asset is missing '+name);assets.push({entry,parts});}return assets;
}
export function installGarmentAssets(character,assets=[],data){
 for(const {entry,parts}of assets){if(entry.outfit!==character.outfit)continue;
 const remapped=parts.map(source=>{const g=source.geometry.clone();if(!g.attributes.uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!g.attributes.normal)g.computeVertexNormals();const si=g.attributes.skinIndex,sw=g.attributes.skinWeight;for(let i=0;i<si.count;i++)for(let k=0;k<4;k++){const name=source.skeleton.bones[si.getComponent(i,k)]?.name,index=character.bones.findIndex(b=>b.name===name);if(index<0)throw Error('Incompatible garment bone: '+name);si.setComponent(i,k,index);}for(let i=0;i<sw.count;i++){let total=0;for(let k=0;k<4;k++)total+=sw.getComponent(i,k);if(!Number.isFinite(total)||Math.abs(total-1)>.001)throw Error('Invalid garment weights');}return {source,g};});
 for(const name of entry.replace){const old=character.root.children.find(p=>p.isSkinnedMesh&&p.name===name);if(!old)throw Error('Missing garment replacement target '+name);character.root.remove(old);old.geometry.dispose();}
 const materialCopies=new Map();for(const {source,g}of remapped){let material=materialCopies.get(source.material);if(!material){material=source.material.clone();material.name='authored_'+entry.id+'_'+materialCopies.size;materialCopies.set(source.material,material);character.mats[material.name]=material;}const mesh=new T.SkinnedMesh(g,material);mesh.name=source.name;mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;character.root.add(mesh);mesh.bind(character.skeleton);
 // Keep inspection queries aligned with the installed geometry and UVs.
 const raw={name:mesh.name,material:material.name,index:Array.from(g.index.array)};for(const key of ['position','normal','uv','skinIndex','skinWeight'])raw[key]=Array.from(g.attributes[key].array);character.authoredMeshes??=[];character.authoredMeshes.push(raw);
 }
 }
}
export function disposeGarmentAssets(assets=[]){for(const{parts}of assets){const materials=new Set();for(const p of parts){p.geometry.dispose();materials.add(p.material);}for(const mat of materials){for(const value of Object.values(mat))if(value?.isTexture)value.dispose();mat.dispose();}}}
