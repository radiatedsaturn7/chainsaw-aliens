import {sampleFinisher} from './CombatChoreography.js';
import {createEnemyDeathModel} from './EnemyCombatModels.js';
import * as T from '../vendorBridge/three.js';
import {buildModelObject,disposeModelObject} from '../model3d/ModelRender.js';
import {caitFinisher} from './CaitFinishers.js';
// Detached props use the existing exterior mesh. No internal anatomy or wound meshes.
export function caitDetachedPart(model,part){
 if(part==='split-left'||part==='split-right'){
  const cut=createEnemyDeathModel(model,'vertical'),joint=cut.joints[part==='split-right'?1:0].id;
  const vertices=cut.vertices.filter(v=>v.weights[0].joint===joint),ids=new Set(vertices.map(v=>v.id));
  return {...cut,joints:[],animations:[],faces:cut.faces.filter(f=>f.material!=='combat-cut'&&f.vertices.every(id=>ids.has(id))),vertices:vertices.map(v=>({...v,weights:[],position:[v.position[0],v.position[1]-1,v.position[2]]}))};
 }
 if(part==='upper'||part==='lower'){
  const cut=createEnemyDeathModel(model,'waist'),joint=cut.joints[part==='upper'?1:0].id;
  const vertices=cut.vertices.filter(v=>v.weights[0].joint===joint),ids=new Set(vertices.map(v=>v.id));
  return {...cut,joints:[],animations:[],faces:cut.faces.filter(f=>f.material!=='combat-cut'&&f.vertices.every(id=>ids.has(id))),vertices:vertices.map(v=>({...v,weights:[],position:[v.position[0],v.position[1]-1.007,v.position[2]]}))};
 }
 const names=part==='head'?/^head$/:new RegExp('^'+part+'(Arm|Elbow|Hand|Finger)');
 const ids=new Set(model.joints.filter(j=>names.test(j.name)).map(j=>j.id));
 const vertices=new Map(model.vertices.map(v=>[v.id,v]));
 const faces=model.faces.filter(f=>f.vertices.every(id=>vertices.get(id).weights?.some(w=>ids.has(w.joint)&&w.weight>.4)));
 const used=new Set(faces.flatMap(f=>f.vertices)),selected=model.vertices.filter(v=>used.has(v.id));
 const box=new T.Box3();selected.forEach(v=>box.expandByPoint(new T.Vector3(...v.position)));const center=box.getCenter(new T.Vector3());
 return {...model,name:'cait-prop-'+part,joints:[],animations:[],faces,vertices:selected.map(v=>({...v,weights:[],position:new T.Vector3(...v.position).sub(center).toArray()}))};
}
export function caitHeartPropState(id,time){
 const f=caitFinisher(id);if(!f?.dropAt)return null;
 const start=f.contactAt??f.impact;
 return {visible:time>=start,held:time<f.dropAt,dropTime:Math.max(0,time-f.dropAt),pulse:1+.11*Math.sin(time*Math.PI*4)+.045*Math.sin(time*Math.PI*8)};
}
export function disposeCaitVisuals(entry){const fx=entry?.caitFX;if(!fx)return;for(const prop of Object.values(fx.parts))disposeModelObject(prop);fx.blob.geometry.dispose();fx.blob.material.dispose();fx.flash.geometry.dispose();fx.flash.material.dispose();fx.group.removeFromParent();delete entry.caitFX;}
export function hideCaitVisuals(entry){if(entry?.caitFX)entry.caitFX.group.visible=false;}
export function updateCaitVisuals(victim,companion,contact,point){
 const {id,time,projectile}=contact,f=caitFinisher(id);if(!f)return;
 let fx=victim.caitFX;
 if(!fx){const group=new T.Group(),blob=new T.Mesh(new T.IcosahedronGeometry(.09,1),new T.MeshStandardMaterial({color:0xb82032,roughness:.65})),flash=new T.Mesh(new T.SphereGeometry(.15,8,6),new T.MeshBasicMaterial({color:0xe2ff9d,transparent:true,depthWrite:false}));group.add(blob,flash);victim.root.add(group);fx=victim.caitFX={group,blob,flash,parts:{}};}
 fx.group.visible=true;fx.blob.visible=fx.flash.visible=false;Object.values(fx.parts).forEach(p=>p.visible=false);
 const place=(object,world)=>{if(!world)return;object.visible=true;object.position.copy(victim.root.worldToLocal(world.clone()));};
 const wrist=side=>companion?.native?.rig.bones.get('wrist_'+side)?.getWorldPosition(new T.Vector3());
 const held=(name,side)=>{let prop=fx.parts[name];if(!prop){prop=fx.parts[name]=buildModelObject(caitDetachedPart(victim.model,name));fx.group.add(prop);}place(prop,wrist(side));return prop;};
 const since=time-f.impact;
 if(since>=0&&since<.16){place(fx.flash,point(['cait-head-crush','cait-knee-stomp','cait-high-head-kick','cait-flying-mount'].includes(id)?'head':'chest',[0,.12,0]));fx.flash.scale.setScalar(1+since*5);fx.flash.material.opacity=(1-since/.16)*.7;}
 const heart=caitHeartPropState(id,time);
 if(fx.lastId!==id||time<(fx.lastTime??0)||heart?.held)fx.heartDrop=null;
 fx.lastId=id;fx.lastTime=time;
 if(heart?.visible){
  if(heart.held)place(fx.blob,wrist('R'));
  else{
   if(!fx.heartDrop){const hand=sampleFinisher(id,f.dropAt,'companion').hand;const world=companion?.native?.rig.root.localToWorld(new T.Vector3(...hand));fx.heartDrop=world?victim.root.worldToLocal(world):new T.Vector3(0,1.1,.55);}
   fx.blob.visible=true;fx.blob.position.copy(fx.heartDrop);fx.blob.position.y=Math.max(.085,fx.heartDrop.y-3.8*heart.dropTime*heart.dropTime);
   const floorTime=Math.sqrt(Math.max(0,fx.heartDrop.y-.085)/3.8),bounce=heart.dropTime-floorTime;
   if(bounce>0&&bounce<.22)fx.blob.position.y+=Math.sin(bounce/.22*Math.PI)*.035;
  }
  fx.blob.scale.set(heart.pulse,heart.pulse*1.08,heart.pulse);fx.blob.rotation.z=heart.held?0:Math.min(.7,heart.dropTime*1.4);
 }
 if(['cait-head-toss','cait-high-head-kick'].includes(id)&&time>=f.detachAt){
  const prop=held('head','R');
  if(time>=f.tossAt){
   const t=time-f.tossAt;prop.visible=projectile?!projectile.done:t<1.2;
   if(projectile){const world=victim.group.getWorldPosition(new T.Vector3());world.x+=projectile.dx;world.y+=projectile.dy;prop.position.copy(victim.root.worldToLocal(world));}
   else if(id==='cait-high-head-kick')prop.position.set(0,1.65+.95*t-1.5*t*t,-3.2*t);
   else prop.position.set(0,1.8+1.1*t-1.5*t*t,1.3+2.5*t);
   prop.rotation.set(t*7,t*3,.3);
  }else prop.rotation.set(0,Math.PI,0);
 }
 if(id==='cait-arm-pull'&&since>=0&&since<.65){for(const [part,side]of [['left','R'],['right','L']]){const prop=held(part,side);prop.rotation.set(side==='R'?1.1:1.35,0,side==='R'?-.15:.15);prop.position.y-=.12;prop.position.z+=.12;}}
 if(id==='cait-overhead-split'&&since>=0){
  for(const [name,side,sign]of [['upper','L',-1],['lower','R',1]]){
   let prop=fx.parts[name];if(!prop){prop=fx.parts[name]=buildModelObject(caitDetachedPart(victim.model,name));fx.group.add(prop);}
   prop.visible=true;const open=Math.min(1,since/.3),flight=Math.max(0,time-f.tossAt);
   // Local +Z/-Z projects to the two screen sides. Keep the halves horizontal.
   prop.position.set(0,.87-Math.min(1.77,flight*flight*3.8),sign*(.12*open+flight*1.8));
   prop.rotation.set(-Math.PI/2+sign*.6*Math.sin(Math.min(1,flight/.7)*Math.PI),0,0);
  }
 }

 if(id==='cait-chest-split'&&since>=0){
  const open=Math.min(1,since/.35),fall=Math.min(1,Math.max(0,(time-f.tossAt)/.6));
  for(const [name,sign]of [['split-left',-1],['split-right',1]]){
   let prop=fx.parts[name];if(!prop){prop=fx.parts[name]=buildModelObject(caitDetachedPart(victim.model,name));fx.group.add(prop);}
   prop.visible=true;prop.position.set(sign*.12*open,1-.76*fall,sign*(.3*open+.48*fall));
   prop.rotation.set(sign*1.45*fall,sign*.35*open,0);
  }
 }

 if(id==='cait-flying-mount'){
  const hit=f.punchTimes.find(t=>time>=t&&time<t+.1);
  if(hit!==undefined){place(fx.flash,point('head'));fx.flash.scale.setScalar(.75);fx.flash.material.opacity=(1-(time-hit)/.1)*.6;}
 }

}
