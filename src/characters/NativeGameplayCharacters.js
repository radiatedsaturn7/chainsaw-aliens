import {applyCaitDoorBracePose} from './CaitDoorBracePose.js';
import {sampleFinisher} from '../combat/CombatChoreography.js';
import {builtinEnemyModel} from './EnemyModels.js';
import {throwKickSawState} from '../combat/CombatChoreography.js';
import * as T from '../vendorBridge/three.js';
import {GLTFLoader} from '../../vendor/three-addons/loaders/GLTFLoader.js';
import {nativeCharacterDescriptor,updateJumpVariant} from './GameplayCharacterCatalog.js';
import {createGameplayRig,applyGameplayPose,gameplayGroundPeriod,groundTurnWeight} from './GameplayCharacterAnimation.js';
import {DEFAULT_ACTOR_EQUIPMENT,normalizeActorEquipment} from './ActorEquipment.js';
import {builtinWeaponModel} from './WeaponModels.js';
import {buildModelObject,disposeModelObject} from '../model3d/ModelRender.js';
import {itemLibrary} from '../items/ItemLibrary.js';
import {createCharacterSurfaceDetails} from '../cinematics/CharacterSurfaceDetails.js';

// Skeleton bindings must point at this instance's bones, never the cached template.
export function cloneCharacterSkeleton(source){
 const root=source.clone(true),lookup=new Map();
 const pair=(a,b)=>{lookup.set(a,b);a.children.forEach((child,i)=>pair(child,b.children[i]));};pair(source,root);
 source.traverse(node=>{if(!node.isSkinnedMesh)return;const copy=lookup.get(node);copy.skeleton=node.skeleton.clone();copy.skeleton.bones=node.skeleton.bones.map(b=>lookup.get(b));copy.bind(copy.skeleton,node.bindMatrix.clone());});
 return root;
}
const loaded=new Map(),pending=new Map(),failed=new Map(),items=new Map(),itemPending=new Map();
const RETRY_DELAY_MS=10000;
export function prepareNativeCharacter(ref){
 if(loaded.has(ref))return Promise.resolve(loaded.get(ref));if(pending.has(ref))return pending.get(ref);
 const descriptor=nativeCharacterDescriptor(ref);if(!descriptor)return Promise.reject(Error('Unknown gameplay character'));
 const request=new GLTFLoader().loadAsync(descriptor.url.href).then(async gltf=>{if(descriptor.animationSource){const source=await prepareNativeCharacter(descriptor.animationSource);const names=new Set(gltf.animations.map(c=>c.name));gltf.animations.push(...source.gltf.animations.filter(c=>c.name==='walk'&&!names.has(c.name)).map(c=>c.clone()));}gltf.scene.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(gltf.scene);const result={gltf,bounds,descriptor};loaded.set(ref,result);failed.delete(ref);return result;}).catch(error=>{const attempts=(failed.get(ref)?.attempts||0)+1;failed.set(ref,{error,attempts,retryAt:Date.now()+RETRY_DELAY_MS});throw error;}).finally(()=>pending.delete(ref));pending.set(ref,request);return request;
}
export function getNativeCharacter(ref){const failure=failed.get(ref);if(!loaded.has(ref)&&!pending.has(ref)&&(!failure||failure.attempts<3&&Date.now()>=failure.retryAt))void prepareNativeCharacter(ref).catch(error=>console.warn('Character could not load',ref,error));return loaded.get(ref)||null;}
export function invalidateEquipmentItem(ref){items.delete(ref);itemPending.delete(ref);}
function equipmentItem(ref){
 if(!items.has(ref)&&!itemPending.has(ref)){
  const request=itemLibrary.load(ref).then(item=>{if(itemPending.get(ref)===request)items.set(ref,item);}).catch(()=>{if(itemPending.get(ref)===request)items.set(ref,null);}).finally(()=>{if(itemPending.get(ref)===request)itemPending.delete(ref);});itemPending.set(ref,request);
 }
 return items.get(ref);
}
// Combat origins use the current pose, not a stale render-frame attachment.
const muzzleRigs=new Map();
const hasMechanicalContactPose=visual=>visual.creatureSawContactPose||[visual.mechanicalCutWeight,visual.mechanicalOverheadWeight,visual.mechanicalSustainedWeight,visual.mechanicalThrustWeight].some(weight=>Number(weight)>0);
function nativeContactRig(visual){
 const asset=getNativeCharacter(visual.model?.ref);if(!asset)return null;const unarmed=asset.descriptor?.actor==='companion'||visual.weaponMode==='unarmed';
 let rig=muzzleRigs.get(asset);if(!rig){rig=createGameplayRig(cloneCharacterSkeleton(asset.gltf.scene),asset.gltf.animations);muzzleRigs.set(asset,rig);}
 const pose=applyGameplayPose(rig,{state:unarmed?(visual.animationState||visual.locomotion||'idle'):visual.creatureSawContactPose?(visual.animationState||visual.weaponMode):visual.weaponMode,weaponMode:unarmed?'unarmed':visual.weaponMode,locomotion:visual.locomotion,time:hasMechanicalContactPose(visual)||visual.weaponMode==='flamethrower'?visual.time:0,gaitTime:visual.time,aimX:visual.aimX,aimY:visual.aimY,held:!unarmed,facing:visual.facing,velocityX:visual.velocityX,velocityY:visual.velocityY,mechanicalThrustWeight:visual.mechanicalThrustWeight,mechanicalCutWeight:visual.mechanicalCutWeight,mechanicalDownwardWeight:visual.mechanicalDownwardWeight,mechanicalOverheadWeight:visual.mechanicalOverheadWeight,mechanicalSustainedWeight:visual.mechanicalSustainedWeight,mechanicalSustainedHeight:visual.mechanicalSustainedHeight,creatureReaction:visual.creatureReaction,restraintWeight:visual.restraintWeight,combatAnimation:visual.combatAnimation,caitBoostPose:visual.caitBoostPose});
 return {asset,rig,pose};
}
// Read body contacts from the same current-pose rig used for weapon contacts.
// A missing model/bone returns null; no approximate body point is substituted.
export function nativeBodyPoint(visual,boneName,localPoint=[0,0,0]){
 if(!nativeCharacterDescriptor(visual?.model?.ref)||![visual.x,visual.y,visual.w,visual.h].every(Number.isFinite)||visual.h<=0||visual.w<=0)return null;
 const contact=nativeContactRig(visual);if(!contact)return null;
 const bone=contact.rig.bones.get(boneName);if(!bone||!Array.isArray(localPoint)||localPoint.length!==3||!localPoint.every(Number.isFinite))return null;
 const point=bone.localToWorld(new T.Vector3(...localPoint)),scale=visual.h/(contact.asset.bounds.max.y-contact.asset.bounds.min.y);
 return {x:visual.x+visual.w/2+point.z*scale*(visual.facing<0?-1:1),y:visual.y+visual.h-(point.y-contact.asset.bounds.min.y)*scale};
}
export function nativeWeaponMuzzle(visual,localPoint=null){
 const asset=getNativeCharacter(visual.model?.ref);if(!asset||asset.descriptor?.actor==='companion'||visual.weaponMode==='unarmed')return null;
 const slot=normalizeActorEquipment(visual.equipment??DEFAULT_ACTOR_EQUIPMENT).find(e=>e.modes.includes(visual.weaponMode));
 if(!slot||localPoint&&slot.itemRef!=='Flame Saw')return null;const item=equipmentItem(slot.itemRef);if(!item?.held||!item.model)return null;
 const {rig,pose}=nativeContactRig(visual);
 const bone=rig.bones.get(slot.socket);if(!bone)return null;
 const point=new T.Vector3(...(localPoint||item.held.muzzle)).multiply(new T.Vector3(...(item.model.scale||[1,1,1]))).applyEuler(new T.Euler(...item.held.rotation)).sub(new T.Vector3(...item.held.grip));
 // Match the rendered mount, including inherited bone scale. Cancelling its
 // orientation does not cancel scale; adding an unscaled offset loses blade reach.
 const heading=rig.root.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll)));
 const rotation=bone.getWorldQuaternion(new T.Quaternion()).invert().multiply(heading).multiply(new T.Quaternion().setFromEuler(new T.Euler(...slot.rotation)));
 const mount=new T.Matrix4().compose(new T.Vector3(...slot.position),rotation,new T.Vector3(...slot.scale));
 point.applyMatrix4(mount).applyMatrix4(bone.matrixWorld);
 const scale=visual.h/(asset.bounds.max.y-asset.bounds.min.y);
 return {x:visual.x+visual.w/2+point.z*scale*(visual.facing<0?-1:1),y:visual.y+visual.h-(point.y-asset.bounds.min.y)*scale};
}
const GROUND_BLEND_SECONDS=.16;
// Wrap the shared stride without letting a switch to a different cycle
// duration arbitrarily change which leg supports the character.
function advanceGroundStride(previous,motion,time){
 const period=gameplayGroundPeriod(motion);
 if(!previous||previous.motion!==motion||time<previous.anchor){
  const previousPeriod=previous&&gameplayGroundPeriod(previous.motion);
  const continuous=previousPeriod&&period&&time>=previous.anchor;
  return {motion,anchor:time,phase:continuous?(previous.phase+(time-previous.anchor)/previousPeriod)%1:0};
 }
 return previous;
}
export class NativeGameplayCharacter {
 constructor(asset){
  this.asset=asset;this.root=cloneCharacterSkeleton(asset.gltf.scene);this.object=new T.Group();this.object.add(this.root);
  this.materials=[];this.root.traverse(o=>{if(o.isMesh){const clone=m=>{const copy=m.clone();this.materials.push(copy);return copy;};o.material=Array.isArray(o.material)?o.material.map(clone):clone(o.material);}});
  this.surfaces=createCharacterSurfaceDetails();this.surfaces.apply(this.root);
  this.rig=createGameplayRig(this.root,asset.gltf.animations);this.secondaryMixer=new T.AnimationMixer(this.root);const clips=asset.gltf.animations,restClip=clips.find(c=>c.name==='secondary-rest'||c.name==='secondary-rest-purple'),motionClip=clips.find(c=>c.name==='secondary-motion'||c.name==='secondary-wind'||c.name==='secondary-motion-purple');this.secondaryRestAction=restClip?this.secondaryMixer.clipAction(restClip):null;this.secondaryMotionAction=motionClip?this.secondaryMixer.clipAction(motionClip):null;this.secondaryActiveAction=null;for(const action of [this.secondaryRestAction,this.secondaryMotionAction])action?.setLoop(T.LoopRepeat,Infinity);this.attachments=new Map();this.lastTime=null;this.state=null;this.stateStart=0;this.previousPose=null;
 }
 update(visual,resolveModel=builtinWeaponModel){
  const absolute=Math.max(0,Number(visual.time)||0);
  const backwards=absolute<(this.lastTime??0);
  if(backwards){
   this.lastLocomotion=null;this.lastSpeed=0;this.brakeUntil=0;this.braking=false;
   this.landingState=null;this.landUntil=0;
  }
  let state=visual.animationState||visual.model?.clip||'idle',locomotion=visual.locomotion||state;
  this.jumpVariant ||= {};
  const flipTime=visual.preview?null:updateJumpVariant(this.jumpVariant,{locomotion,time:absolute,interrupted:!['jump','fall'].includes(state)||Boolean(visual.combatAnimation)});
  if(!visual.preview&&!visual.creatureSawContactPose){
   const grounded=['idle','walk','run','dragRun','land','crouch','crouchWalk'];
   if(['jump','fall'].includes(locomotion))this.airSpeed=Math.abs(Number(visual.velocityX)||0);
   if(['jump','fall'].includes(this.lastLocomotion)&&grounded.includes(locomotion)){
    this.landingState=this.airSpeed>100?'landRun':'landBrace';
    this.landUntil=absolute+(this.landingState==='landRun'?.42:.56);
   }
   const speed=Math.abs(Number(visual.velocityX)||0);
   if(['run','dragRun','dash'].includes(this.lastLocomotion)&&['idle','walk','run','dragRun'].includes(locomotion)&&
      ((this.lastSpeed||0)>100&&speed<(this.lastSpeed||0)-2||locomotion==='idle')){
    if(!this.braking)this.brakeUntil=absolute+.26;
    this.braking=true;
   }
   if(speed>(this.lastSpeed||0)+8||!['idle','walk','run','dragRun'].includes(locomotion)){this.brakeUntil=0;this.braking=false;}
   this.lastLocomotion=locomotion;this.lastSpeed=speed;
   if(absolute<this.landUntil&&grounded.includes(locomotion)&&grounded.includes(state)){
    if(this.landingState==='landRun'&&(locomotion==='idle'||Math.abs(Number(visual.velocityX)||0)<30))this.landingState='landBrace';
    locomotion=state=this.landingState;
   }else if(!grounded.includes(locomotion)||!grounded.includes(state))this.landUntil=0;
   // Finish decelerating before releasing the brake pose; a timer alone can
   // briefly restore the running cycle just before the entity reaches idle.
   if(this.braking&&absolute>=this.brakeUntil&&locomotion==='idle')this.braking=false;
   if(this.braking&&['idle','walk','run','dragRun'].includes(state)&&absolute>=(this.landUntil||0))state=locomotion='brake';
  }
  const dt=this.lastTime===null?0:Math.max(0,Math.min(.1,absolute-this.lastTime));
  const entering=this.state!==state||backwards;
  if(entering){
   this.state=state;this.stateStart=absolute;
   this.deathFrom=state==='dead'&&!visual.preview&&!backwards?this.previousPose:null;
  }
  if(state!=='dead'||visual.preview)this.deathFrom=null;
  const stateTime=visual.preview?absolute:absolute-this.stateStart;
  const unarmed=this.asset.descriptor?.actor==='companion'||visual.weaponMode==='unarmed';
  const mode=unarmed?'unarmed':visual.weaponMode||(['ignitir','flamethrower'].includes(state)?state:'chainsaw');
  const equipment=normalizeActorEquipment(unarmed?[]:visual.equipment??DEFAULT_ACTOR_EQUIPMENT),active=equipment.filter(e=>state!=='dead'&&e.modes.includes(mode)&&!(visual.sawDeployed&&mode!=='ignitir'));
  const cuttingContact=hasMechanicalContactPose(visual),firingFlame=mode==='flamethrower'&&['flamethrower','attack'].includes(state),contactDriven=cuttingContact||firingFlame;
  // Facing responds on the input frame; only a brief planted weight shift
  // follows the mirrored turn. Never apply this to an authoritative contact.
  const canPivot=!visual.preview&&!backwards&&!contactDriven&&!visual.combatAnimation&&!visual.creatureReaction&&!visual.restraintWeight&&
   ['idle','walk','run','brake'].includes(state)&&state===locomotion;
  const facing=visual.facing<0?-1:1;
  if(!canPivot)this.turnAt=null;
  else if(this.lastFacing&&this.lastFacing!==facing)this.turnAt=absolute;
  this.lastFacing=visual.preview?null:facing;
  const turnWeight=this.turnAt!=null?groundTurnWeight(absolute-this.turnAt):0;
  const modelHeight=this.asset.bounds?.max.y-this.asset.bounds?.min.y;
  const travelRunSpeed=!visual.preview&&!contactDriven&&!visual.combatAnimation&&!visual.creatureReaction&&!visual.restraintWeight&&
   state===locomotion&&['run','landRun'].includes(locomotion)&&visual.h>0&&modelHeight>0&&Number(visual.velocityX)*facing>0?
   Math.abs(Number(visual.velocityX)||0)*modelHeight/visual.h:0;
  const smoothGround=(unarmed||travelRunSpeed>0)&&!visual.preview&&!contactDriven&&!visual.combatAnimation&&!visual.creatureReaction&&!visual.restraintWeight&&
   flipTime===null&&state===locomotion&&(state==='idle'||state==='brake'||gameplayGroundPeriod(state)!==null);
  if(smoothGround){
   const changed=this.groundStride?.motion!==locomotion;
   this.groundStride=advanceGroundStride(backwards?null:this.groundStride,locomotion,absolute);
   if(changed||backwards){
    this.groundFade=this.previousPose&&!backwards?{start:absolute,from:this.previousPose}:null;
   }
  }else{
   this.groundStride=null;this.groundFade=null;
  }
  const groundPeriod=smoothGround&&gameplayGroundPeriod(locomotion);
  const groundCycleTime=groundPeriod?(this.groundStride.phase*groundPeriod+absolute-this.groundStride.anchor)%groundPeriod:undefined;
  const pose=applyGameplayPose(this.rig,{state,weaponMode:mode,locomotion:flipTime!==null?'somersault':locomotion,time:state==='dead'?stateTime:contactDriven?absolute:flipTime??stateTime,gaitTime:absolute,groundCycleTime,travelRunSpeed,terrainFootDelta:state==='run'&&locomotion==='run'&&travelRunSpeed>0&&!contactDriven&&!visual.combatAnimation&&!visual.creatureReaction&&!visual.restraintWeight?visual.footSupport:null,turnWeight,aimX:visual.aimX??1,aimY:visual.aimY??0,held:active.length>0,facing:visual.facing,velocityX:visual.velocityX,velocityY:visual.velocityY,mechanicalThrustWeight:visual.mechanicalThrustWeight,mechanicalCutWeight:visual.mechanicalCutWeight,mechanicalDownwardWeight:visual.mechanicalDownwardWeight,mechanicalOverheadWeight:visual.mechanicalOverheadWeight,mechanicalSustainedWeight:visual.mechanicalSustainedWeight,mechanicalSustainedHeight:visual.mechanicalSustainedHeight,creatureReaction:visual.creatureReaction,restraintWeight:visual.restraintWeight,caitBoostPose:visual.caitBoostPose,combatAnimation:visual.combatAnimation||(state.startsWith('finisher-')?{id:state.slice(9),time:stateTime}:null)});
  if(visual.caitHoldingDoor)applyCaitDoorBracePose(this.rig);
  // Mechanical stance weights already blend in simulation. Firing aim is also
  // authoritative for the stream. A second render-only lag separates visible
  // hands/weapon from the current-pose damage segment or flame origin.
  // Only damp an actual change of ordinary ground gait. Filtering
  // every frame of the steady loop delayed and muted the real footfalls.
  if(this.groundFade&&absolute-this.groundFade.start>=GROUND_BLEND_SECONDS)this.groundFade=null;
  if(this.deathFrom&&stateTime>=.16)this.deathFrom=null;
  const progress=this.deathFrom?Math.min(1,stateTime/.16):this.groundFade?(absolute-this.groundFade.start)/GROUND_BLEND_SECONDS:1;
  const blend=smoothGround||state==='dead'?progress*progress*(3-2*progress):
   this.previousPose&&!contactDriven&&flipTime===null&&!visual.combatAnimation&&!visual.preview&&!backwards?1-Math.exp(-dt/.075):1;
  const origin=this.deathFrom??this.groundFade?.from??this.previousPose;
  if(origin&&blend<1)for(const [name,bone] of this.rig.bones){const old=origin.get(name);bone.position.lerpVectors(old.position,bone.position,blend);bone.quaternion.slerpQuaternions(old.quaternion,bone.quaternion.clone(),blend);}
  this.previousPose=new Map([...this.rig.bones].map(([n,b])=>[n,{position:b.position.clone(),quaternion:b.quaternion.clone()}]));
  // Match the weapon's angular lag to the blended hands during locomotion.
  pose.pitch=this.previousPitch===undefined?pose.pitch:this.previousPitch+(pose.pitch-this.previousPitch)*blend;
  this.previousPitch=pose.pitch;
  for(const axis of ['yaw','roll']){
   pose[axis]=this.previousWeaponAngles?.[axis]===undefined?pose[axis]:this.previousWeaponAngles[axis]+(pose[axis]-this.previousWeaponAngles[axis])*blend;
  }
  this.previousWeaponAngles={yaw:pose.yaw,roll:pose.roll};
  this.root.updateWorldMatrix(true,true);
  const secondaryMoving=['walk','run','dash','dragRun','crouchWalk','jump','somersault','fall','landRun'].includes(locomotion),secondaryNext=state==='dead'?null:secondaryMoving?this.secondaryMotionAction:this.secondaryRestAction;
  if(state==='dead'&&entering){
   this.secondaryMixer.stopAllAction();
   this.secondaryActiveAction=null;
  }
  if(secondaryNext&&secondaryNext!==this.secondaryActiveAction){this.secondaryActiveAction?.fadeOut(.14);secondaryNext.reset().fadeIn(.14).play();this.secondaryActiveAction=secondaryNext;}
  else if(!secondaryNext&&this.secondaryActiveAction){this.secondaryActiveAction.stop();this.secondaryActiveAction=null;}
  if(this.secondaryActiveAction){this.secondaryActiveAction.setEffectiveTimeScale(['run','dash','dragRun'].includes(locomotion)?1.55:1);this.secondaryMixer.update(dt);}
  const alive=new Set();
  for(const slot of active){
   const item=equipmentItem(slot.itemRef);if(!item?.held||!item.model?.ref)continue;
   if(item.held.modes.length&&!item.held.modes.includes(mode))continue;
   const bone=this.rig.bones.get(slot.socket);if(!bone)continue;
   const model=resolveModel(item.model.ref);if(!model||model.kind==='rtg-native-character')continue;
   alive.add(slot.id);let attached=this.attachments.get(slot.id);
   if(attached?.model!==model){if(attached)this.removeAttachment(slot.id);const mesh=buildModelObject(model),mount=new T.Group();mesh.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});mount.add(mesh);bone.add(mount);attached={mesh,mount,model};this.attachments.set(slot.id,attached);}
   const {mesh,mount}=attached;
   const combat=visual.combatAnimation||(state.startsWith('finisher-')?{id:state.slice(9),time:stateTime}:null);
   const groundedSaw=slot.id==='flame-saw'&&combat?.id==='rock-paper-scissors'&&combat.time>=.72&&combat.time<4.05;
   const detached=groundedSaw||slot.id==='flame-saw'&&combat?.id==='throw-kick-retrieve'&&throwKickSawState(combat.time).detached;
   const parent=detached?this.root:bone;if(mount.parent!==parent)parent.add(mount);
   mount.position.fromArray(slot.position);
   if(detached)mount.position.copy(this.root.worldToLocal(bone.getWorldPosition(new T.Vector3())));
   mount.scale.fromArray(slot.scale);
   // Socket follows the animated hand; neutral grip axes are character-local.
   const heading=this.root.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromEuler(new T.Euler(pose.pitch,pose.yaw,pose.roll)));
   mount.quaternion.copy(parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(heading)).multiply(new T.Quaternion().setFromEuler(new T.Euler(...slot.rotation)));
   if(groundedSaw){mount.position.set(-.25,.05,-.25);mount.quaternion.setFromEuler(new T.Euler(0,0,Math.PI/2));}
   mesh.position.fromArray(item.held.grip).negate();mesh.rotation.set(...item.held.rotation);mesh.scale.fromArray(item.model.scale||[1,1,1]);
   // The pilot is part of the weapon asset and follows every socket pose.
   mesh.traverse(o=>{if(o.isMesh&&o.material?.name?.startsWith('Pilot flame')){o.material.emissive.set(o.material.color);o.material.emissiveIntensity=1.8+.4*Math.sin(absolute*31)+.2*Math.sin(absolute*47);}});
   attached.muzzle=item.held.muzzle;
  }
  const finisher=visual.combatAnimation,armWeight=finisher?.id==='own-arm'?sampleFinisher(finisher.id,finisher.time).armProp:0;
  if(armWeight>.5){
   if(!this.borrowedArm){this.borrowedArm=buildModelObject(builtinEnemyModel('rtg-enemy-husk-severed-arm'));this.rig.bones.get('wrist_L').add(this.borrowedArm);}
   this.borrowedArm.visible=true;this.borrowedArm.position.set(0,0,.02);this.borrowedArm.rotation.set(-Math.PI/2,0,0);
  }else if(this.borrowedArm)this.borrowedArm.visible=false;
  for(const id of this.attachments.keys())if(!alive.has(id))this.removeAttachment(id);
  for(const material of this.materials){if(!material.userData.gameplayColor&&material.color)material.userData.gameplayColor=material.color.clone();if(material.color){material.color.copy(material.userData.gameplayColor);if(visual.hurt)material.color.lerp(new T.Color('#ffffff'),.35);}}
  this.lastTime=absolute;this.object.updateWorldMatrix(true,true);
 }
 muzzle(){const a=this.attachments.values().next().value;return a?.mesh.localToWorld(new T.Vector3(...a.muzzle))||null;}
 removeAttachment(id){const a=this.attachments.get(id);a.mount.removeFromParent();disposeModelObject(a.mesh);this.attachments.delete(id);}
 dispose(){if(this.borrowedArm)disposeModelObject(this.borrowedArm);for(const id of this.attachments.keys())this.removeAttachment(id);this.rig.mixer.stopAllAction();this.rig.mixer.uncacheRoot(this.root);this.secondaryMixer.stopAllAction();this.secondaryMixer.uncacheRoot(this.root);for(const m of this.materials)m.dispose();this.surfaces.dispose();this.object.removeFromParent();}
}

// Transparent side-view fallback also serves the Actor Editor previews.
export class NativeCharacterSprites {
 constructor(){this.entries=new Map();this.renderer=null;}
 image(binding,time,{width=256,height=256,equipment,visual={}}={},resolveModel){
  const asset=getNativeCharacter(binding.ref);if(!asset||typeof document==='undefined')return null;
  if(!this.renderer){this.renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});this.renderer.setClearColor(0,0);this.renderer.outputColorSpace=T.SRGBColorSpace;this.scene=new T.Scene();this.scene.add(new T.HemisphereLight(0xddeeff,0x524236,2));const light=new T.DirectionalLight(0xfff2df,2.4);light.position.set(3,5,5);this.scene.add(light);}
  let entry=this.entries.get(binding.ref);if(!entry){entry=new NativeGameplayCharacter(asset);this.entries.set(binding.ref,entry);this.scene.add(entry.object);}
  for(const value of this.entries.values())value.object.visible=value===entry;
  const h=asset.bounds.max.y-asset.bounds.min.y,cx=(asset.bounds.max.x+asset.bounds.min.x)/2;
  entry.object.position.set(-cx,-asset.bounds.min.y,0);entry.object.rotation.y=Math.PI/2;
  // Canvas callers mirror the completed image for left-facing actors.
  entry.update({...visual,facing:1,model:binding,time:time*(binding.speed??1),equipment,preview:visual.preview??!visual.animationState},resolveModel);
  const padding=1.65;
  const w=Math.max(1,Math.min(768,Math.round(width))),heightPx=Math.max(1,Math.min(768,Math.round(height)));this.renderer.setSize(w,heightPx,false);
  const viewH=h*1.1*padding,viewW=viewH*w/heightPx,camera=new T.OrthographicCamera(-viewW/2,viewW/2,viewH/2,-viewH/2,.01,20);camera.position.set(0,h/2,6);camera.lookAt(0,h/2,0);this.renderer.render(this.scene,camera);this.renderer.domElement.nativePadding=padding;return this.renderer.domElement;
 }
 dispose(){for(const e of this.entries.values())e.dispose();this.entries.clear();this.renderer?.dispose();this.renderer=null;}
}
