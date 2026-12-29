import {createModelDocument,addPrimitive} from '../model3d/ModelDocument.js';
// These decorations are native editable meshes, shared by authoring and playtest.
function decoration(name,parts,color){
  const model=createModelDocument(name);model.materials[0].color=color;
  for(const [type,size,position] of parts)addPrimitive(model,type,{size,position,segments:8});
  return model;
}
export const STAGE_SCENERY={
  'Beacon':decoration('Beacon',[['cylinder',1,[0,0,0]],['sphere',1.3,[0,1,0]]],'#63d9cc'),
  'Rock formation':decoration('Rock formation',[['sphere',2,[0,0,0]],['sphere',1.4,[.8,.5,0]]],'#aa8269'),
  'Gate':decoration('Gate',[['box',1,[-2,0,0]],['box',1,[2,0,0]],['box',1,[-2,1,0]],['box',1,[2,1,0]],['box',1,[-2,2,0]],['box',1,[2,2,0]],['box',1,[-1,2,0]],['box',1,[0,2,0]],['box',1,[1,2,0]]],'#82a4c2')
};
