import {normalizeModelBinding,stableModelClipReference} from '../model3d/ModelBinding.js';
const aliases={brains:'walk',nobrains:'walk',duck:'crouch',attack:'chainsaw'};
export function suggestedCharacterClip(model,state){
 const clips=model.animations||[],match=value=>clips.find(c=>c.name?.toLowerCase()===String(value).toLowerCase()||c.id===value);
 const existing=match(state.animation?.model?.clip);
 const clip=existing||match(state.name)||match(state.id)||match(aliases[state.name?.toLowerCase()]||aliases[state.id]);
 return clip?stableModelClipReference(model,clip.id):'';
}
export function bindActorCharacter(actor,ref,model,mapping){
 const next=structuredClone(actor);next.characterRef=ref;
 for(const state of next.states){
  const clip=mapping[state.id];if(clip===undefined)continue;
  state.animation={...state.animation,use2D:false,model:normalizeModelBinding({...state.animation?.model,ref,clip:stableModelClipReference(model,clip)})};
 }
 return next;
}
