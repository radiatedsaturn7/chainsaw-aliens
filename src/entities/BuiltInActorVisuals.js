import {nativeWeaponMuzzle,nativeBodyPoint} from '../characters/NativeGameplayCharacters.js';
import {gameplayVisualState,gameplayLocomotion,nativeCharacterDescriptor} from '../characters/GameplayCharacterCatalog.js';
import {modelSprites} from '../model3d/ModelSprites.js';
import { mergeBuiltInActorOverride } from '../content/builtinActorOverrides.js';
import { hydrateProjectFilePayload } from '../ui/projectFiles.js';
import { getSharedFrameImageEntry, resolveAnimationFrames } from './ScriptedActor.js';

const visualCache = new Map();
const visualHydration = new Map();
const visualCacheEpoch = new Map();
export const BUILT_IN_ACTOR_VISUAL_SCALE = 2.5;

function getActorName(actorId = '') {
  return String(actorId || '').toLowerCase() === 'companion' ? 'Companion' : 'Player';
}

function getBuiltInActorDefinition(actorId = 'player') {
  const id = String(actorId || 'player').toLowerCase() === 'companion' ? 'companion' : 'player';
  const cached = visualCache.get(id);
  if (cached) return cached;
  const name = getActorName(id);
  const fallback = mergeBuiltInActorOverride(name, null);
  visualCache.set(id, fallback);
  if (!visualHydration.has(id)) {
    const epoch = Number(visualCacheEpoch.get(id) || 0);
    const pending = hydrateProjectFilePayload('actors', name)
      .then((payload) => {
        if (epoch === Number(visualCacheEpoch.get(id) || 0)) {
          visualCache.set(id, mergeBuiltInActorOverride(name, payload?.data || null));
        }
      })
      .catch(() => null)
      .finally(() => {
        if (visualHydration.get(id) === pending) visualHydration.delete(id);
      });
    visualHydration.set(id, pending);
  }
  return fallback;
}

export function invalidateBuiltInActorVisualCache(actorId = null) {
  if (actorId) {
    const id = String(actorId).toLowerCase();
    visualCacheEpoch.set(id, Number(visualCacheEpoch.get(id) || 0) + 1);
    visualCache.delete(id);
    visualHydration.delete(id);
    return;
  }
  ['player', 'companion'].forEach((id) => {
    visualCacheEpoch.set(id, Number(visualCacheEpoch.get(id) || 0) + 1);
  });
  visualCache.clear();
  visualHydration.clear();
}

function getEntityActorDefinition(entity,actorId){
 const definition=getBuiltInActorDefinition(actorId);
 if(!nativeCharacterDescriptor(entity?.gameplayModelRef))return definition;
 return {...definition,states:definition.states.map(state=>({...state,animation:{...state.animation,model:{...state.animation?.model,ref:entity.gameplayModelRef}}}))};
}

export function getEntityStateId(entity, states = []) {
 const desired=gameplayVisualState(entity);
 if(states.some(s=>s.id===desired))return desired;
 if(['chainsaw','flamethrower','ignitir'].includes(desired))return 'attack';
 return desired;
}

function getCurrentFrame(state, timeSeconds = 0) {
  const frames = resolveAnimationFrames(state?.animation || {});
  if (!frames.length) return null;
  const totalDurationMs = frames.reduce((sum, frame) => sum + Math.max(16, Number(frame?.durationMs || 120)), 0);
  let cursor = ((Math.max(0, Number(timeSeconds || 0)) * 1000) % totalDurationMs + totalDurationMs) % totalDurationMs;
  for (const frame of frames) {
    const durationMs = Math.max(16, Number(frame?.durationMs || 120));
    if (cursor <= durationMs) return frame;
    cursor -= durationMs;
  }
  return frames[frames.length - 1];
}

export function getBuiltInActorOverrideDrawSize(definition, image, entity) {
  const size = definition?.size || {};
  const scale = Math.max(0.1, Number(definition?.advanced?.visualScale || BUILT_IN_ACTOR_VISUAL_SCALE));
  const width = Math.max(1, Number(size.width || entity?.width || image?.naturalWidth || image?.width || 1)) * scale;
  const height = Math.max(1, Number(size.height || entity?.height || image?.naturalHeight || image?.height || 1)) * scale;
  return { width, height };
}

export function getBuiltInActorModelVisual(entity,actorId='player') {
  if(!entity)return null;
  const definition=getEntityActorDefinition(entity,actorId),states=definition?.states||[];
  const state=states.find(s=>s.id===getEntityStateId(entity,states))||states.find(s=>s.id===definition?.initialStateId);
  if(!state?.animation?.model?.ref)return null;
  const {width,height}=getBuiltInActorOverrideDrawSize(definition,null,entity);
  return {key:entity,caitBoostPose:entity.caitBoostPose,creatureSawContactPose:!!entity.creatureSawContactPose,mechanicalThrustWeight:entity.mechanicalThrustWeight||0,mechanicalCutWeight:entity.mechanicalCutWeight||0,mechanicalDownwardWeight:entity.mechanicalDownwardWeight||0,mechanicalOverheadWeight:entity.mechanicalOverheadWeight||0,mechanicalSustainedWeight:entity.mechanicalSustainedWeight||0,mechanicalSustainedHeight:entity.mechanicalSustainedHeight,creatureReaction:entity.creatureReaction,restraintWeight:entity.creatureBraceWeight||0,combatAnimation:entity.combatAnimation,model:state.animation.model,actor:true,facing:entity.facing,time:entity.visualTime??entity.animTime,animationState:state.id,velocityX:entity.creatureDragVelocity||entity.vx,velocityY:entity.vy,locomotion:gameplayLocomotion(entity),weaponMode:actorId==='companion'||entity.caitBoostPose?.role==='rob'?'unarmed':entity.gameplayWeaponMode||'chainsaw',aimX:entity.aimX,aimY:entity.aimY,equipment:actorId==='companion'||entity.finisherUnarmed||entity.caitBoostPose?.role==='rob'?[]:definition.equipment,sawDeployed:entity.sawDeployed,hurt:entity.hurtTimer>0,x:entity.x-width/2,y:entity.y+(nativeCharacterDescriptor(state.animation.model.ref)?Number(entity.height||height)/2-height:-height/2),w:width,h:height};
}

export function drawBuiltInActorOverride(ctx, entity, actorId = 'player') {
  if(ctx?.levelSceneActors?.has?.(entity))return true;
  if (!ctx || !entity || typeof window === 'undefined') return false;
  const definition = getEntityActorDefinition(entity,actorId);
  const states = Array.isArray(definition?.states) ? definition.states : [];
  const stateId = getEntityStateId(entity, states);
  const state = states.find((entry) => entry?.id === stateId)
    || states.find((entry) => entry?.id === definition?.initialStateId)
    || states.find((entry) => entry?.animation?.imageDataUrl || entry?.animation?.artRef || entry?.animation?.frames?.length);
  const frame = getCurrentFrame(state, entity.animTime);
  const imageEntry = getSharedFrameImageEntry(frame?.imageDataUrl || '');
  const binding=state?.animation?.model;
  const visual=getBuiltInActorModelVisual(entity,actorId);
  const renderSize=getBuiltInActorOverrideDrawSize(definition,null,entity);
  if(nativeCharacterDescriptor(binding?.ref))renderSize.width=Math.max(renderSize.width,renderSize.height*2);
  const image=binding?.ref?modelSprites.image(binding,entity.visualTime??entity.animTime,{...renderSize,equipment:actorId==='companion'||entity.finisherUnarmed||entity.caitBoostPose?.role==='rob'?[]:definition.equipment,visual}):(imageEntry?.ready?imageEntry.image:null);
  if(!image)return false;
  const { width, height } = nativeCharacterDescriptor(binding?.ref)?renderSize:getBuiltInActorOverrideDrawSize(definition, image, entity);
  const hurtShake = Number(entity.hurtTimer || 0) > 0 ? 1 : 0;
  const shakeX = hurtShake ? Math.sin(Number(entity.animTime || 0) * 50) * 2 : 0;
  const shakeY = hurtShake ? Math.cos(Number(entity.animTime || 0) * 60) * 2 : 0;
  ctx.save();
  ctx.translate(Number(entity.x || 0) + shakeX, Number(entity.y || 0) + shakeY+(nativeCharacterDescriptor(binding?.ref)?(Number(entity.height||height)-height)/2:0));
  ctx.imageSmoothingEnabled = false;
  if (Number(entity.facing || 1) < 0) ctx.scale(-1, 1);
  const padding=nativeCharacterDescriptor(binding?.ref)?image.nativePadding||1:1;
  ctx.drawImage(image, -width*padding / 2, -height*padding / 2, width*padding, height*padding);
  ctx.restore();
  return true;
}

export function getBuiltInActorWeaponMuzzle(entity,mode,aim){
 const visual=getBuiltInActorModelVisual(entity);if(!nativeCharacterDescriptor(visual?.model?.ref))return null;
 return nativeWeaponMuzzle({...visual,weaponMode:mode,aimX:aim.x,aimY:aim.y});
}

export function getBuiltInActorMechanicalSawSegment(entity){
 const visual=getBuiltInActorModelVisual(entity);if(!nativeCharacterDescriptor(visual?.model?.ref))return null;
 const options={...visual,weaponMode:'chainsaw'};
 const start=nativeWeaponMuzzle(options,[0,.075,.25]),end=nativeWeaponMuzzle(options,[0,.075,1.25]);
 return start&&end?{start,end,radius:3}:null;
}

export const getBuiltInActorLowSawSegment=getBuiltInActorMechanicalSawSegment;

export function getBuiltInActorBodyPoint(entity,boneName,localPoint=[0,0,0]){
 const visual=getBuiltInActorModelVisual(entity);if(!nativeCharacterDescriptor(visual?.model?.ref))return null;
 return nativeBodyPoint(visual,boneName,localPoint);
}
