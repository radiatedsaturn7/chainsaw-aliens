// Detail variants use the same authored rig. Copy baked clips by joint name,
// retaining independent editable keys and events on each model document.
export function copyCreatureLodAnimations(source,target){
 const index=model=>new Map(model.joints.map(j=>[j.name,j]));
 const from=index(source),to=index(target);
 if(from.size!==source.joints.length||to.size!==target.joints.length||from.size!==to.size)return false;
 const parents=model=>new Map(model.joints.map(j=>[j.id,j.name]));
 const a=parents(source),b=parents(target),ids=new Map();
 if(a.size!==source.joints.length||b.size!==target.joints.length)return false;
 for(const [name,joint]of from){
  const other=to.get(name);
  if(!other||a.get(joint.parent)!==b.get(other.parent))return false;
  for(const field of ['position','rotation','scale','rotationLimits']){
   if(JSON.stringify(joint[field])!==JSON.stringify(other[field]))return false;
  }
  ids.set(joint.id,other.id);
 }
 if(source.animations.some(clip=>Object.keys(clip.tracks).some(id=>!ids.has(id))))return false;
 const clips=structuredClone(source.animations);
 for(const clip of clips)clip.tracks=Object.fromEntries(Object.entries(clip.tracks).map(([id,keys])=>[ids.get(id),keys]));
 target.animations=clips;
 return true;
}
