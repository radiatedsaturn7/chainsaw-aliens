import {creatureComponentRects} from './CreatureContacts.js';

const shapesCache=new WeakMap();
function bodyShapes(entity){
 const model=entity.inspectionModel;
 if(!model)return [];
 if(shapesCache.has(model))return shapesCache.get(model);
 const names=new Map(model.joints.map(j=>[j.id,j.name]));
 const cores=new Set(entity.creatureDefinition.components.filter(c=>['core','armor'].includes(c.role)).map(c=>c.id));
 // Only the torso/chassis blocks another body. Arms, cables, forks and the
 // wrecking ball must still reach targets without an invisible full-rig box.
 const shapes=model.collision.shapes.filter(s=>{
  const name=names.get(s.joint);
  return entity.creatureId==='conduit'?/^segment[0-6]$/.test(name):['body','chassis','hub'].includes(name)&&cores.has(s.component);
 });
 shapesCache.set(model,shapes);return shapes;
}
export function creatureBodyRects(entity){
 if(entity.dead||!entity.creatureState?.physical||entity.creatureState.neutralized)return [];
 const shapes=bodyShapes(entity);
 return shapes.length?creatureComponentRects(entity.inspectionModel,entity.getModelSceneVisual(),shapes):[];
}
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
export function creatureBodiesClear(entity,x,y,enemies){
 if(!entity.creatureState?.physical||entity.dead)return true;
 const dx=x-entity.x,dy=y-entity.y;
 if(!dx&&!dy)return true;
 let bodies;
 for(const other of enemies||[]){
  if(other===entity||other.dead||!other.creatureState?.physical||other.creatureState.neutralized)continue;
  if(Math.abs(x-other.x)>(entity.width+other.width)/2+64||Math.abs(y-other.y)>(entity.height+other.height)/2+64)continue;
  bodies??=creatureBodyRects(entity);if(!bodies.length)return true;
  const otherBodies=creatureBodyRects(other);
  for(const a of bodies)for(const b of otherBodies){
   // Small contact tolerance; a saved/animated overlap may separate, but may
   // not deepen or cross through the other creature to its opposite side.
   const inset={x:b.x+.5,y:b.y+.5,w:Math.max(0,b.w-1),h:Math.max(0,b.h-1)};
   if(overlap({...a,x:a.x+dx,y:a.y+dy},inset)>overlap(a,inset)+1e-6)return false;
  }
 }
 return true;
}
