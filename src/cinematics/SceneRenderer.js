import {createCharacterSurfaceDetails} from './CharacterSurfaceDetails.js';
import {planningGeometry} from './PlanningGeometry.js';
import {createGarageExhaust} from './GarageExhaust.js';
import {createSceneVehicles,disposeSceneVehicles} from './SceneVehicles.js';
import {createCharacterLighting} from '../ui/characterStudio/lighting.js';
import * as T from '../ui/characterStudio/vendor/three.module.js';
import {GLTFLoader} from '../ui/characterStudio/vendor/GLTFLoader.js';
import {buildScenery,disposeScenery} from './SceneScenery.js';
import {applyCharacterPerformance,applyGarageIdle,applyMapPlanning} from './CharacterPerformance.js';
const CHARACTER_URLS={robLab:new URL('../ui/characterStudio/characters/self-portrait/lab-coat.glb',import.meta.url),rob:new URL('../ui/characterStudio/characters/self-portrait/self-portrait.glb',import.meta.url),cait:new URL('../ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb',import.meta.url)};
export class CinematicSceneRenderer{
 constructor(){
  this.canvas=document.createElement('canvas');this.renderer=new T.WebGLRenderer({canvas:this.canvas,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  this.renderer.setPixelRatio(1);this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.25;
  this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
  this.scene=new T.Scene();this.lighting=createCharacterLighting(T,this.renderer,this.scene);this.lighting.apply({preset:'overcast',quality:'low',exposure:1.1});this.scene.getObjectByName('Character lighting').visible=false;this.camera=new T.PerspectiveCamera(37,16/9,.05,180);
  this.scene.add(new T.HemisphereLight('#c6d6df','#655447',2.4));
  this.key=new T.DirectionalLight('#ffe1bc',3.2);this.key.position.set(-3,5,4);this.key.castShadow=true;this.key.shadow.mapSize.set(512,512);Object.assign(this.key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25});this.key.shadow.normalBias=.015;this.scene.add(this.key);
  const rim=new T.DirectionalLight('#a4c4d3',1.4);rim.position.set(3,3,-4);this.scene.add(rim);
  this.surfaceDetails=createCharacterSurfaceDetails();this.actors=new Map();this.pending=new Map();this.setting=null;this.lastFrame=null;this.ready=false;
 }
 async prepare(cast=['rob','cait','robLab']){
  this.vehiclePromise ||= createSceneVehicles().then(cars=>{this.cars=cars;this.exhaust=createGarageExhaust();cars.get('rtg001').add(this.exhaust);for(const car of cars.values())this.scene.add(car);});
  await Promise.all(cast.map(name=>{
   if(this.actors.has(name))return;
   if(!this.pending.has(name))this.pending.set(name,(async()=>{
    const gltf=await new GLTFLoader().loadAsync(CHARACTER_URLS[name].href),root=gltf.scene,bones=new Map();
    root.traverse(o=>{if(o.isBone)bones.set(o.name,o);if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m.map)m.map.anisotropy=2;}});
    this.surfaceDetails.apply(root);
    const rest=new Map([...bones].map(([name,b])=>[name,{position:b.position.clone(),quaternion:b.quaternion.clone(),scale:b.scale.clone()}]));
    const actor={root,bones,rest,mixer:new T.AnimationMixer(root),clips:new Map(gltf.animations.map(c=>[c.name,c]))};root.traverse(o=>{if(o.isMesh){o.userData.fullGeometry=o.geometry;o.userData.planningGeometry=planningGeometry(o);}});this.actors.set(name,actor);this.scene.add(root);
   })().catch(error=>{this.pending.delete(name);throw error;}));
   return this.pending.get(name);
  }));
  await this.vehiclePromise;this.ready=true;
 }
 animateActor(actorKey,actor,direction,opening,planning){const name=actorKey==='robLab'?'rob':actorKey;actor.root.visible=direction.cast.includes(name)&&(name!=='rob'||actorKey===((opening||planning)?'robLab':'rob'));if(!actor.root.visible)return;actor.root.position.set(direction.cast.length===1?0:name==='rob'?-.65:.65,0,0);actor.root.rotation.y=name==='rob'?.15:-.15;applyCharacterPerformance(actor,{...direction,seated:direction.seated||direction.driving},name);if(opening){actor.root.position.set(name==='rob'?-2.35:-1.6,0,-2.5);actor.root.rotation.y=Math.PI;applyGarageIdle(actor,direction.time,name);}if(planning){actor.root.position.set(name==='rob'?-.55:.55,-.18,.88);actor.root.rotation.y=Math.PI;applyMapPlanning(actor,direction.time,name);}}
 render(direction,width=960,height=540){
  if(!this.ready||direction.cast.some(name=>!this.actors.has(name)))return null;
  const w=Math.max(64,Math.min(1280,Math.round(width))),h=Math.max(64,Math.min(1280,Math.round(height))),frame=direction.time;
  const key=JSON.stringify([direction.setting,direction.shotId,direction.camera,direction.focus,direction.speaker,direction.performance,direction.driving,direction.seated,direction.cast,frame,w,h]);if(this.lastFrame===key)return this.canvas;
  if(this.setting!==direction.setting){if(this.scenery){this.scene.remove(this.scenery);disposeScenery(this.scenery);}this.scenery=buildScenery(direction.setting);this.scene.add(this.scenery);this.setting=direction.setting;const indoor=this.scenery.userData.indoor;this.scene.background=new T.Color(indoor?'#343d40':'#778e9b');this.scene.fog=new T.Fog(indoor?'#343d40':'#778e9b',indoor?14:12,indoor?50:55);}
  const opening=direction.setting==='providence-garage',planning=direction.setting==='map-table';
  const shadowSize=direction.renderScale<.85?256:512;
  if(this.key.shadow.mapSize.x!==shadowSize){this.key.shadow.map?.dispose();this.key.shadow.map=null;this.key.shadow.mapSize.set(shadowSize,shadowSize);}
  const shadowExtent=planning?1.5:6;Object.assign(this.key.shadow.camera,{left:-shadowExtent,right:shadowExtent,top:shadowExtent,bottom:-shadowExtent});this.key.shadow.camera.updateProjectionMatrix();
  this.scene.background.set(opening?'#634d70':this.scenery.userData.indoor?'#343d40':'#778e9b');this.scene.fog.color.copy(this.scene.background);this.scene.fog.near=opening?55:this.scenery.userData.indoor?14:12;this.scene.fog.far=opening?230:this.scenery.userData.indoor?50:55;
  this.key.position.set(opening?-8:-3,opening?12:5,opening?-18:4);this.key.intensity=opening?3.5:3.2;this.key.color.set(opening?'#ffb372':'#ffe1bc');
  for(const [name,car] of this.cars||[]){const vehicle=opening?'rtg001':direction.vehicle==='none'?null:['garage','lab'].includes(direction.setting)?'m3':['road','city','forest','summit','speedway'].includes(direction.setting)?'subaru':null;car.visible=name===vehicle;car.position.set(vehicle==='m3'?1.9:0,0,vehicle==='m3'?-1.9:-3.5);car.rotation.y=vehicle==='m3'?-.25:0;if(opening){car.position.set(2.55,0,-4.0);car.rotation.y=Math.PI;}}
  for(const [actorKey,actor] of this.actors)this.animateActor(actorKey,actor,direction,opening,planning);
  for(const actor of this.actors.values())actor.root.traverse(o=>{if(o.isMesh){const closeGeometry=o.userData.planningGeometry;o.geometry=planning&&closeGeometry?closeGeometry:o.userData.fullGeometry;o.visible=!planning||!!closeGeometry?.index?.count;}});
  const sit=direction.seated?.43:0,focus=direction.focus==='rob'?-.65:.65,drift=Math.sin(direction.shotTime*.12)*.06;
  let position,target;
  if(planning){position=[0,2.22,.08];target=[0,.8,.02];}
  else if(opening){position=[-.15,1.28,.15];target=[-.1,1.85,-14.3];}
  else if(direction.driving){position=[0,1.25,-2.5];target=[0,1.02,-3.5];}
  else if(direction.camera==='close'){position=[focus+drift,1.58-sit,2.05];target=[focus,1.43-sit,0];}
  else if(direction.camera==='insert'){
   position=direction.setting==='summit'?[0,2.8,4.8]:[2.8,2.0,2.7];target=direction.setting==='summit'?[0,3,-16]:[0,.8,-1.2];
  }else if(!direction.cast.length){position=[2,2.5,6];target=[0,1,-2];}
  else if(direction.camera==='menu'){position=[3.2,1.8,5.8];target=[0,1,0];}
  else{position=[drift,1.55,4.6];target=[0,1.0-sit*.45,0];}
  if(direction.camera==='insert'&&direction.propTarget){target=direction.propTarget;position=direction.prop==='wheel'?[target[0]-1.4,target[1]+.25,target[2]+.3]:[target[0]+.5,target[1]+.65,target[2]+1.35];}
  this.camera.position.set(...position);this.camera.lookAt(...target);this.camera.aspect=w/h;
  // Portrait keeps both characters in frame rather than cropping a landscape shot.
  this.camera.fov=planning?40:opening?62:direction.driving?52:w<h?50:37;if(w<h&&direction.camera!=='close'&&!planning)this.camera.position.z+=2;
  this.camera.far=opening?280:90;this.camera.updateProjectionMatrix();if(this.canvas.width!==w||this.canvas.height!==h)this.renderer.setSize(w,h,false);
  this.scenery.userData.animate?.(direction.time);if(opening)this.exhaust.userData.animate(direction.time);
  this.scenery.traverse(o=>{if(o.userData.flame)o.scale.y=1+Math.sin(direction.time*9)*.13;});
  this.renderer.render(this.scene,this.camera);this.lastFrame=key;return this.canvas;
 }
 dispose(){this.exhaust?.userData.dispose();this.exhaust?.removeFromParent();this.lighting.dispose();if(this.cars)disposeSceneVehicles(this.cars);if(this.scenery)disposeScenery(this.scenery);const textures=new Set(),materials=new Set(),geometries=new Set();for(const a of this.actors.values()){a.mixer.stopAllAction();a.root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.userData.fullGeometry)geometries.add(o.userData.fullGeometry);if(o.userData.planningGeometry)geometries.add(o.userData.planningGeometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});}textures.forEach(t=>{if(!this.surfaceDetails.owns(t))t.dispose();});this.surfaceDetails.dispose();materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());this.renderer.dispose();this.renderer.forceContextLoss();this.actors.clear();this.pending.clear();}
}
