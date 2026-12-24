import {labFootSupport} from './LabFootSupport.js';
import {FrozenCoreRoomAtmosphere} from './FrozenCoreRoomArt.js';
import {LabSceneLighting} from './LabSceneLighting.js';
import {LabDoorScene3D} from './LabDoorScene3D.js';
import {LevelTerrain3D} from './LevelTerrain3D.js';
import {hideCaitVisuals,disposeCaitVisuals} from '../combat/CaitFinisherVisuals.js';
import {alignExtendedContact} from '../combat/ExtendedFinisherContacts.js';
import {ModelTexturePool} from './ModelTexturePool.js';
import {applyResidualAnchorVisual} from '../creatures/ResidualAnchorVisual.js';
import {applyCreatureDamageVisuals} from '../creatures/CreatureDamageVisuals.js';
import {alignDDTHead,alignThrownSaw,alignThrowKickLanding,alignLiftChest} from '../combat/PairedFinisherPose.js';
import {getNativeCharacter,NativeGameplayCharacter} from '../characters/NativeGameplayCharacters.js';
import * as T from '../vendorBridge/three.js';
import {modelAssets} from './ModelAssets.js';
import {normalizeModelBinding} from './ModelBinding.js';
import {buildModelObject,disposeModelObject,updateModelPose} from './ModelRender.js';

const finite=(v,f)=>Number.isFinite(Number(v))?Number(v):f;
export function normalizeLevelScene3D(value={}){
 return {fullColor:value?.fullColor===true,tileStyle:value?.tileStyle==='lab-blue'?'lab-blue':'artwork',tileDepth:Math.max(16,Math.min(256,finite(value?.tileDepth,80))),enabled:value?.enabled===true,showTiles:value?.showTiles!==false,
  perspective:value?.perspective!==false,light:Math.max(.1,Math.min(4,finite(value?.light,1))),
  background:/^#[0-9a-f]{6}$/i.test(value?.background||'')?value.background:'#172333'};
}
export function levelSceneCamera(view,perspective=true){
 const width=Math.max(1,finite(view.width,1)),height=Math.max(1,finite(view.height,1));
 const x=finite(view.x,0)+width/2,y=finite(view.y,0)+height/2;
 const opticalZoom=Math.max(1,finite(view.opticalZoom,1));
 // Narrow the lens without dollying toward the set; retain depth scale.
 const tangent=Math.tan(35*Math.PI/360),distance=height*opticalZoom/(2*tangent);
 return {x,y,width,height,distance,perspective,opticalZoom,fov:Math.atan(tangent/opticalZoom)*360/Math.PI};
}
// Authoring coordinates remain level pixels. Negative depth is behind gameplay.
export function projectLevelSceneRect(rect,view,perspective=true){
 const c=levelSceneCamera(view,perspective),depth=Math.min(c.distance*.8,finite(rect.depth,0));
 const scale=perspective?c.distance/(c.distance-depth):1;
 return {x:c.x+(rect.x-c.x)*scale,y:c.y+(rect.y-c.y)*scale,w:rect.w*scale,h:rect.h*scale};
}
// Laboratory bays are far apart. Do not build/update rigs for unseen prototypes.
// Keep a body-sized margin for moving appendages and preserve paired choreography.
export function creaturePlacementInView(p,view,perspective=false){
 if(!p.model?.ref?.startsWith('studio-session-creature-')||p.pairedHead||p.thrownSaw||p.liftSaw)return true;
 const r=projectLevelSceneRect(p,view,perspective),margin=Math.max(160,r.w,r.h);
 return r.x+r.w+margin>=view.x&&r.x-margin<=view.x+view.width&&r.y+r.h+margin>=view.y&&r.y-margin<=view.y+view.height;
}
// Static generated lab scenery is authored in known bounds. Keep distant
// bays out of the live scene instead of building all 884 tiles of props
// at once. A generous margin covers near-plane depth and camera changes;
// hand-positioned/scaled or animated placements retain the normal path.
export function generatedLabSceneryInView(p,view,perspective=false){
 // The continuous wall's authored scale is precisely the rectangle aspect
 // compensation, so the normal view bounds remain valid even in tall shafts.
 const fit=['Frozen Core — Continuous service shaft','Frozen Core — Glacial shaft lining'].includes(p.model?.ref)&&p.anchor==='center'&&p.w>0&&p.h>0&&p.model.scale?.length===3&&
  p.model.scale.every((v,i)=>Math.abs(v-[Math.max(1,p.w/p.h),Math.max(1,p.h/p.w),1][i])<1e-6);
 if(p.labTheme!==true||p.actor||p.pose||p.model?.clip||p.rotation||
    p.model?.position?.some(x=>x!==0)||p.model?.rotation?.some(x=>x!==0)||(p.model?.scale?.some(x=>x!==1)&&!fit))return true;
 const r=projectLevelSceneRect(p,view,perspective),margin=Math.max(256,r.w*.26,r.h*.26);
 return r.x+r.w+margin>=view.x&&r.x-margin<=view.x+view.width&&r.y+r.h+margin>=view.y&&r.y-margin<=view.y+view.height;
}
export class LevelScene3D {
 constructor({library=modelAssets}={}){this.library=library;this.entries=new Map();this.creatureVariants=new Map();this.creatureTexturePool=new ModelTexturePool();this.renderer=null;this.failed=false;}
 init(){
  if(this.renderer||this.failed)return Boolean(this.renderer);
  try{
   this.renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});this.renderer.setPixelRatio(1);this.renderer.localClippingEnabled=true;
   this.renderer.outputColorSpace=T.SRGBColorSpace;
   this.scene=new T.Scene();this.frozenAtmosphere=new FrozenCoreRoomAtmosphere();this.labLighting=new LabSceneLighting(this.scene);this.terrain=new LevelTerrain3D(this.scene);this.labDoorScene=new LabDoorScene3D(this.scene);this.ambient=new T.HemisphereLight(0xddeeff,0x524236,2);this.key=new T.DirectionalLight(0xfff0da,2.5);this.key.position.set(-300,700,500);this.scene.add(this.ambient,this.key);
  }catch(error){this.failed=true;console.warn('3D level rendering unavailable; using artwork fallback',error);}
  return Boolean(this.renderer);
 }
 draw(ctx,view,settings,placements,time=0){
  const drawn=new Set();if(!this.init())return drawn;
  const c=levelSceneCamera(view,settings.perspective),active=new Set();
  this.renderer.setSize(Math.min(1920,Math.ceil(c.width*c.opticalZoom)),Math.min(1080,Math.ceil(c.height*c.opticalZoom)),false);
  const camera=settings.perspective?new T.PerspectiveCamera(c.fov,c.width/c.height,.1,c.distance+100000):new T.OrthographicCamera(-c.width/2,c.width/2,c.height/2,-c.height/2,.1,c.distance+100000);
  camera.position.set(c.x,-c.y,c.distance);camera.lookAt(c.x,-c.y,0);camera.updateMatrixWorld();
  this.ambient.color.set(0xddeeff);this.ambient.groundColor.set(0x524236);this.ambient.intensity=2*settings.light;this.key.intensity=2.5*settings.light;this.key.position.set(c.x-300,-c.y+700,500);
  this.scene.background=new T.Color(settings.background);
  this.key.color.set(settings.tileStyle==='lab-blue'?0xc2e8ff:0xfff0da);
  this.labLighting?.update(c,settings,this.ambient,this.key);
  this.frozenAtmosphere.apply(this.scene,c,settings,this.ambient,this.key);
  const authoredProps=new Set((settings.world?.data?.frozenCoreCampaign?.foregroundProps||[]).map(p=>p.id));
  const propFootprints=new Set(),size=settings.world?.tileSize||32;
  // Suppress the generic collision block ONLY when its replacement model is
  // actually loaded and present in the current room. Missing assets keep a
  // visible solid obstacle rather than producing an invisible collision.
  for(const p of placements){
   if(!authoredProps.has(p.id)||!p.model?.ref||!this.library.get(p.model.ref))continue;
   for(let y=Math.round(p.y/size);y<Math.round((p.y+p.h)/size);y++)
    for(let x=Math.round(p.x/size);x<Math.round((p.x+p.w)/size);x++)
     propFootprints.add(x+':'+y);
  }
  this.terrain.update(settings.world,view,{...settings,propFootprints});
  this.labDoorScene.update(settings.world,view,settings);
  for(const p of placements){
   if(!creaturePlacementInView(p,view,settings.perspective)||!generatedLabSceneryInView(p,view,settings.perspective)){drawn.add(p.key??p);continue;}
   const binding=normalizeModelBinding(p.model);if(!binding)continue;
   const model=this.library.get(binding.ref);if(!model)continue;
   if(model.kind==='rtg-native-character'){
    const asset=getNativeCharacter(binding.ref);if(!asset)continue;
    const key=p.key??p;active.add(key);let e=this.entries.get(key);
    if(e?.asset!==asset){if(e)this.release(key);const native=new NativeGameplayCharacter(asset);e={native,asset,group:native.object};this.entries.set(key,e);this.scene.add(e.group);}
    const height=asset.bounds.max.y-asset.bounds.min.y,scale=p.h/Math.max(.01,height);
    // Anchor to the gameplay feet, keeping jumping/crouching pose changes from resizing the mesh.
    e.group.scale.setScalar(scale);
    const yaw=p.facing<0?-Math.PI/2:Math.PI/2;
    if(Number.isFinite(p.nativeRoll))e.group.rotation.set(0,yaw,p.nativeRoll,'ZYX');
    else e.group.rotation.set(0,yaw,0,'XYZ');
    e.group.position.set(p.x+p.w/2,-p.y-p.h-asset.bounds.min.y*scale,Number(p.depth)||0);
    const footSupport=p.labFootPlant&&p.locomotion==='run'&&p.animationState==='run'?
     labFootSupport(settings.world,p.x+p.w/2,p.y+p.h,p.facing<0?-1:1):null;
    e.native.update(footSupport?{...p,footSupport}:p,ref=>this.library.get(ref));drawn.add(key);continue;
   }
   const key=p.key??p;active.add(key);let entry=this.entries.get(key);
   if(entry?.model!==model){
    const sameCreature=entry?.ref?.startsWith('studio-session-creature-')&&entry.ref.replace(/-lod[12]$/,'')===binding.ref.replace(/-lod[12]$/,'');
    if(entry){if(sameCreature)this.parkCreatureVariant(key);else this.release(key);}
    entry=this.takeCreatureVariant(key,model);
    if(!entry){const root=buildModelObject(model,{texturePool:binding.ref.startsWith('studio-session-creature-')?this.creatureTexturePool:null,gpuSkinning:binding.ref.startsWith('rtg-enemy-')||binding.ref.startsWith('studio-session-creature-')}),center=new T.Group(),turn=new T.Group(),group=new T.Group();center.add(root);turn.add(center);group.add(turn);this.scene.add(group);
    const box=p.modelBounds?new T.Box3(new T.Vector3().fromArray(p.modelBounds.min),new T.Vector3().fromArray(p.modelBounds.max)):new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),origin=box.getCenter(new T.Vector3());root.position.copy(origin).negate();
    entry={root,center,turn,group,model,size,ref:binding.ref};this.entries.set(key,entry);
    }
   }
   const {root,center,turn,group,size}=entry;
   const yaw=p.actor?(p.facing<0?-Math.PI/2:Math.PI/2):0;
   const modelWidth=p.actor?size.z:size.x;
   const scale=Math.min(Math.max(1,p.w)/Math.max(.001,modelWidth),Math.max(1,p.h)/Math.max(.001,size.y));
   group.position.set(p.x+p.w/2,p.anchor==='bottom'?-p.y-p.h+size.y*scale/2:-p.y-p.h/2,Math.min(c.distance*.8,finite(p.depth,0)));group.rotation.z=-finite(p.rotation,0)*Math.PI/180;group.scale.setScalar(scale);
   turn.rotation.set(binding.rotation[0],binding.rotation[1]+yaw,binding.rotation[2]);turn.scale.fromArray(binding.scale);center.position.fromArray(binding.position);
   if(authoredProps.has(p.id)){
    // A hospital bed is authored lengthwise along local Z. Turn it across
    // the walk lane, not into the wall. Every other prop faces the side view.
    const sideways=binding.ref==='Dark Props — Hospital bed';
    const w=sideways?size.z:size.x,d=sideways?size.x:size.z;
    const sx=p.w/Math.max(.001,w),sy=p.h/Math.max(.001,size.y);
    const sz=Math.min(sy,Math.max(20,Math.min(48,p.w*.70))/Math.max(.001,d));
    group.scale.set(sx,sy,sz);group.position.set(p.x+p.w/2,-p.y-p.h*.5,finite(p.depth,0));
    turn.rotation.set(0,sideways?Math.PI/2:0,0);turn.scale.setScalar(1);center.position.set(0,0,0);
   }
   const clip=model.animations.find(a=>a.id===binding.clip||a.name===binding.clip);
   entry.poseTime=finite(p.time,time)*binding.speed;
   if(p.pose)updateModelPose(root,model,{pose:p.pose});
   else if(clip)updateModelPose(root,model,{clip:clip.id,time:entry.poseTime});
   else if(entry.clip)updateModelPose(root,model);
   entry.clip=clip;
   if(p.componentDamage)applyCreatureDamageVisuals(root,model,p.componentDamage);
   const alpha=Math.max(0,Math.min(1,finite(p.alpha,1)));
   for(const material of root.userData.materials||[]){if(material.userData.levelAlpha===undefined){material.userData.levelAlpha=material.opacity;material.userData.levelTransparent=material.transparent;}if(!material.userData.levelColor)material.userData.levelColor=material.color.clone();material.color.copy(material.userData.levelColor);if(p.tint?.amount)material.color.lerp(new T.Color(p.tint.color),Math.max(0,Math.min(1,p.tint.amount)));if(p.flash)material.color.lerp(new T.Color('#ffffff'),.5);material.opacity=material.userData.levelAlpha*alpha;material.transparent=material.userData.levelTransparent||alpha<1;}
   if(model.name==='Blue Lab — Reactor core')for(const material of root.userData.materials||[])if(material.name==='Reactor plasma')material.emissiveIntensity=.55+.09*Math.sin(time*1.8);
   applyResidualAnchorVisual(root,model,p.anchorState);
   drawn.add(key);
  }
  for(const entry of this.entries.values())hideCaitVisuals(entry);
  for(const p of placements){if(p.extendedContact){const c=p.extendedContact;alignExtendedContact(this.entries.get(p.key??p),this.entries.get(c.partner),this.entries.get(c.companion),c);}}
  for(const p of placements){if(p.pairedHead)alignDDTHead(this.entries.get(p.key??p),this.entries.get(p.pairedHead.partner),p.pairedHead,p.time);}
  for(const p of placements){if(p.thrownSaw){const victim=this.entries.get(p.key??p),attacker=this.entries.get(p.thrownSaw.partner);alignThrowKickLanding(victim,attacker,p.thrownSaw,p.time);alignThrownSaw(victim,attacker,p.thrownSaw,p.time);}}
  for(const p of placements){if(p.liftSaw)alignLiftChest(this.entries.get(p.key??p),this.entries.get(p.liftSaw.partner),p.liftSaw,p.time);}
  for(const key of this.entries.keys())if(!active.has(key))this.release(key);
  this.renderer.render(this.scene,camera);ctx.drawImage(this.renderer.domElement,view.x,view.y,c.width,c.height);ctx.labDoors3D=settings.showDoors!==false;return drawn;
 }
 // Bound inactive GPU variants globally, not per actor. Keep only recently
 // switched visible creatures; leaving the view releases every variant.
 parkCreatureVariant(key){
  const entry=this.entries.get(key);if(!entry)return;
  this.scene.remove(entry.group);this.entries.delete(key);this.creatureVariants.set(entry,key);
  while(this.creatureVariants.size>4){const oldest=this.creatureVariants.keys().next().value;this.creatureVariants.delete(oldest);disposeModelObject(oldest.root);}
 }
 takeCreatureVariant(key,model){
  for(const [entry,owner]of this.creatureVariants)if(owner===key&&entry.model===model){this.creatureVariants.delete(entry);this.entries.set(key,entry);this.scene.add(entry.group);return entry;}
  return null;
 }
 release(key){
  const e=this.entries.get(key);if(e){disposeCaitVisuals(e);this.scene.remove(e.group);if(e.native)e.native.dispose();else disposeModelObject(e.root);this.entries.delete(key);}
  for(const [entry,owner]of this.creatureVariants)if(owner===key){this.creatureVariants.delete(entry);disposeModelObject(entry.root);}
 }
 dispose(){this.frozenAtmosphere?.dispose();this.frozenAtmosphere=null;for(const key of new Set([...this.entries.keys(),...this.creatureVariants.values()]))this.release(key);this.labLighting?.dispose();this.labLighting=null;this.labDoorScene?.dispose();this.labDoorScene=null;this.terrain?.dispose();this.terrain=null;this.renderer?.dispose();this.renderer=null;}
}
