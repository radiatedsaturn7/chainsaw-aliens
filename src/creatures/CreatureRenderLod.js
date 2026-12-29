import {creatureInspectionModel} from './CreatureModels.js';
import {modelAssets} from '../model3d/ModelAssets.js';
const variants=new WeakMap();
// Screen-pixel thresholds with hysteresis. Collision and sockets always use
// the original model; only visible geometry and its pose IDs are substituted.
export function creatureRenderLod(pixels,previous){
 if(!Number.isFinite(pixels)||pixels<=0)return 0;
 if(previous===0&&pixels>=160)return 0;
 if(previous===1&&pixels>=84&&pixels<=204)return 1;
 if(previous===2&&pixels<=108)return 2;
 return pixels>180?0:pixels>96?1:2;
}
function variant(entity,lod){
 const full=entity.inspectionModel;let cached=variants.get(full);
 if(!cached){cached=new Map();variants.set(full,cached);}
 if(cached.has(lod))return cached.get(lod);
 const model=creatureInspectionModel(entity.creatureId,lod),byName=new Map(model.joints.map(j=>[j.name,j])),fullById=new Map(full.joints.map(j=>[j.id,j]));
 const ids=new Map();
 for(const joint of full.joints){
  const target=byName.get(joint.name);
  if(!target||model.joints.find(j=>j.id===target.parent)?.name!==fullById.get(joint.parent)?.name||joint.position.some((v,i)=>Math.abs(v-target.position[i])>1e-6)){
   cached.set(lod,null);return null; // Never apply a pose to an incompatible rig.
  }
  ids.set(joint.id,target.id);
 }
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const v of full.vertices)for(let i=0;i<3;i++){min[i]=Math.min(min[i],v.position[i]);max[i]=Math.max(max[i],v.position[i]);}
 const bounds={min,max},ref=entity.modelRef+'-lod'+lod;
 modelAssets.adoptTemporary(ref,model);
 const result={model,ref,ids,bounds};cached.set(lod,result);return result;
}
// Prepare alongside entity construction, before the actor enters the draw loop.
// The immutable variants are shared by every instance of this creature.
export function prepareCreatureRenderLods(entity){for(const lod of [1,2])variant(entity,lod);}
export function creatureRenderVisual(entity,visual,pixels){
 if(!visual)return visual;
 const lod=creatureRenderLod(pixels,entity.renderLod);entity.renderLod=lod;
 if(!lod)return visual;
 const entry=variant(entity,lod);if(!entry)return visual;
 const pose=visual.pose?Object.fromEntries(Object.entries(visual.pose).flatMap(([id,value])=>entry.ids.has(id)?[[entry.ids.get(id),value]]:[])):null;
 return {...visual,pose,modelBounds:entry.bounds,model:{...visual.model,ref:entry.ref}};
}
