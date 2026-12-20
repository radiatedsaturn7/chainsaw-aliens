import {prepareCinematicCutscene} from '../cinematics/CinematicScenes.js';
import {modelAssets} from './ModelAssets.js';
import {loadProjectFile,hydrateProjectFilePayload} from '../ui/projectFiles.js';
export async function prepareCutsceneModels(document,{library=modelAssets,load=loadProjectFile,hydrate=hydrateProjectFilePayload}={}){
 await prepareCinematicCutscene(document);
 const refs=new Set();
 for(const clip of document.clips||[]){
  if(clip.type!=='actor')continue;
  const asset=(document.assets||[]).find(a=>a.id===clip.assetId),ref=clip.actorRef||asset?.actorRef||asset?.ref;
  if(!ref)continue;
  const actor=load('actors',ref)||await hydrate('actors',ref);
  const ids=new Set([clip.stateId,...(clip.stateEvents||[]).map(e=>e.stateId)].filter(Boolean));
  for(const state of actor?.data?.states||[])if((!ids.size||ids.has(state.id||state.name))&&state.animation?.model?.ref)refs.add(state.animation.model.ref);
 }
 await Promise.all([...refs].map(ref=>library.prepare(ref)));
 return [...refs];
}
