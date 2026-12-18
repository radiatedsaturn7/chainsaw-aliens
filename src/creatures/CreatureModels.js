import {bakeCreatureIdleVariation} from './CreatureIdleVariation.js';
import {bindDisplayAnatomySockets} from './DisplaySockets.js';
import {applyEmployeeSurfaceAtlas} from './EmployeeSurfaceAtlas.js';
import {applyWatcherOpticsAtlas} from './WatcherOpticsAtlas.js';
import {sculptDemolisherBearing} from './DemolisherBearings.js';
import {bakeExcavatorShutdown} from './ExcavatorShutdown.js';
import {bakeScrollerDefeat} from './ScrollerDefeat.js';
import {bindScrollerAnatomySockets} from './ScrollerSockets.js';
import {sculptDemolisherCore} from './DemolisherCore.js';
import {bakeDemolisherShutdown} from './DemolisherShutdown.js';
import {bakeWatcherShutdown} from './WatcherShutdown.js';
import {sculptWatcherHousing} from './WatcherHousing.js';
import {sculptWatcherLegLink} from './WatcherLegs.js';
import {sculptWatcherFoot} from './WatcherFeet.js';
import {sculptWatcherOptics} from './WatcherOptics.js';
import {bakeEmployeeTyping} from './EmployeeHands.js';
import {bakeUnfinishedMotion} from './UnfinishedMotion.js';
import {bakeAssemblerMotion,bakeAssemblerShutdown} from './AssemblerMotion.js';
import {bakeExtinguisherMotion,bakeExtinguisherShutdown} from './ExtinguisherMotion.js';
import {bakeBroadcasterMotion,bakeBroadcasterShutdown} from './BroadcasterMotion.js';
import {bakeConduitLocomotion,bakeConduitAttacks,bakeConduitShutdown} from './ConduitMotion.js';
import {bakeDisplayDormancy,bakeDisplayGait,bakeDisplayAttacks,bakeDisplayDefeat} from './DisplayMotion.js';
import {bakeCompactorCrush,bakeCompactorDrive,bakeCompactorCollection,bakeCompactorEjection,bakeCompactorShutdown} from './CompactorMotion.js';
import {compactCreatureAnimationTracks} from './CreatureAnimationPacking.js';
import {copyCreatureLodAnimations} from './CreatureLodAnimations.js';
import {bakeScrollerHands} from './ScrollerHands.js';
import {bakeScrollerGait,bakeScrollerAttacks,bakeScrollerScreenAttack} from './ScrollerMotion.js';
import {bakeLoaderLift,bakeLoaderDriveAndCrush,bakeLoaderShutdown} from './LoaderMotion.js';
import {bakeEmployeeCableLash,bakeEmployeeSpin,bakeEmployeeRolling,bakeEmployeeShutdown,bakeEmployeeDischarge} from './EmployeeMotion.js';
import {bakeCaretakerAttacks,bakeCaretakerShutdown,bakeCaretakerLocomotion} from './CaretakerMotion.js';
import {bakeExcavatorLanding} from './ExcavatorLandingAnimation.js';
import {bakeWatcherGait} from './WatcherGait.js';
import {bakeDemolisherGait} from './DemolisherGait.js';
import {demolisherAttackKnots,sampleDemolisherAttack} from './DemolisherMotion.js';
import {sculptResidual} from './ResidualSculpt.js';
import {applyCreatureSurfaceMaterials} from './CreatureSurfaceMaterials.js';
import * as T from '../vendorBridge/three.js';
import {createModelDocument} from '../model3d/ModelDocument.js';
import {addJoint,setKeyframe,jointMatrices,sampleAnimation} from '../model3d/ModelRig.js';
import {enemySculpt} from '../characters/EnemySculpt.js';
import {CREATURE_MATERIALS} from '../../assets/creatures/materials.js';
import {creatureDefinition} from './CreatureCatalog.js';
import {sculptRoster,animateRoster} from './RosterSculpt.js';
const cache=new Map();
// Authored contour sweeps, tapered housings and continuous shell surfaces. These
// inspection meshes are WIP; they are deliberately not registered as final enemies.
export function creatureInspectionModel(id,lod=0){
 const key=id+':'+lod;if(cache.has(key))return cache.get(key);
 if(!creatureDefinition(id))return null;
 const model=createModelDocument('creature-'+id);model.production={stage:'mesh-development',ready:false,lod};
 model.materials=(id==='residual'?['fabric','skin']:id==='broadcaster'?['paint','steel','rubber','skin']:['paint','steel','rubber']).map(name=>{const maps=CREATURE_MATERIALS[name];return {id:name,name:name+' surface',color:'#ffffff',texture:maps.baseColor,surfaceMaps:{normalMap:maps.normalMap,roughnessMap:maps.roughnessMap,metalnessMap:maps.metalnessMap,aoMap:maps.aoMap},automotive:{preset:'gltf-pbr',roughness:1,metalness:1}};});
 if(id!=='residual')model.materials.push({id:'optic',name:'Optical glass and work lights',color:'#7bc9d5',automotive:{preset:'gltf-pbr',roughness:.16,metalness:.15,emissive:'#397c86',emissiveIntensity:.65}});
 if(['residual','unfinished'].includes(id))for(const material of model.materials){material.automotive={...material.automotive,metalness:0,opacity:.34,alphaMode:'blend',doubleSided:true};material.color='#96b1be';}
 const joints={},partRanges=[];const detail=lod===0?12:lod===1?8:6;
 const joint=(name,p,parent='root')=>{const jid=addJoint(model,p,joints[parent]||null,name);joints[name]=jid;model.joints.at(-1).rotationLimits=creatureJointLimits(id,name);return jid;};
 joint('root',[0,0,0],null);const sculpt=enemySculpt(model,joints);
 const sweep=(material,sections,bone='root',component='shell',segments=detail)=>{
  const start=model.faces.length;sculpt(material,sections.map(s=>({...s,bone:s.bone||bone})),{segments:id==='employee'&&lod===2?(bone.startsWith('wheel')||sections.some(s=>s.shape===.3)?8:Math.max(4,Math.round(segments*.5))):Math.max(6,Math.round(segments*(lod===2?.75:1)))});
  for(let i=start;i<model.faces.length;i++){model.faces[i].component=component;model.faces[i].uvIsland='part-'+partRanges.length;}
  partRanges.push({component,start,count:model.faces.length-start});
 };
 const section=(p,r,shape=1)=>({p,r,shape});
 const rod=(a,b,r,material='steel',bone='root',component='shell')=>{if(id==='employee'&&lod>0){sweep(material,[section(a,[.001,.001]),section(a,[r,r]),section(b,[r,r]),section(b,[.001,.001])].map(s=>({...s,tangent:b.map((v,i)=>v-a[i])})),bone,component,bone.startsWith('wheel')?(lod===2?11:8):detail);return;}const v=new T.Vector3(...b).sub(new T.Vector3(...a)),p=new T.Vector3(...a);sweep(material,[section(a,[.001,.001]),section(p.clone().addScaledVector(v,.03).toArray(),[r*.85,r*.85]),section(p.clone().addScaledVector(v,.08).toArray(),[r,r]),section(p.clone().addScaledVector(v,.92).toArray(),[r,r]),section(b,[r*.84,r*.84]),section(b,[.001,.001])],bone,component);};
 const housing=(p,w,h,depth,bone='root',component='shell',material='paint')=>{
  const [x,y,z]=p;if(id==='employee'&&lod>0){sweep(material,[section([x,y,z-depth/2],[.001,.001],.3),section([x,y,z-depth/2],[w*.5,h*.5],.3),section([x,y,z+depth/2],[w*.5,h*.5],.3),section([x,y,z+depth/2],[.001,.001],.3)],bone,component,detail);return;}sweep(material,[section([x,y,z-depth/2],[.001,.001],.3),section([x,y,z-depth*.48],[w*.43,h*.43],.3),section([x,y,z-depth*.35],[w*.5,h*.5],.3),section([x,y,z+depth*.32],[w*.5,h*.5],.3),section([x,y,z+depth*.48],[w*.43,h*.43],.3),section([x,y,z+depth/2],[.001,.001],.3)],bone,component,detail+4);
 };
 const bolt=(p,bone='root',component='shell')=>rod(p,[p[0],p[1],p[2]+.035],.028,'steel',bone,component);
 const hose=(points,bone='root',component='shell',r=.025)=>sweep('rubber',points.map(p=>section(p,[r,r])),bone,component,8);
 if(id==='demolisher'){
  joint('chassis',[0,2.5,0]);joint('suspension',[0,4.45,0],'chassis');joint('pendulum',[0,4.35,0],'suspension');
  // Sculpted counterweight and stepped core casing, with a recessed service hatch.
  sculptDemolisherCore({sweep,section,detail,joint});
  for(const side of [-1,1]){
   const suffix=side<0?'L':'R',hip=[side*.55,2.48,0],knee=[side*.65,1.35,.1],ankle=[side*.67,.28,-.03];
   joint('drive'+suffix,hip,'chassis');joint('actuator'+suffix,knee,'drive'+suffix);joint('sole'+suffix,ankle,'actuator'+suffix);
   const upper='drive'+suffix,lower='actuator'+suffix,foot='sole'+suffix,tag=side<0?'left-actuator':'right-actuator';
   sweep('paint',[section(hip,[.2,.21],.35),section([side*.60,2.22,.01],[.26,.22],.35),section([side*.64,1.62,.08],[.16,.16],.35),section(knee,[.13,.15],.35)],upper,tag);
   sweep('paint',[section(knee,[.14,.16],.35),section([side*.66,1.16,.05],[.23,.18],.35),section([side*.67,.46,-.02],[.15,.14],.35),section(ankle,[.12,.13],.35)],lower,tag);
   housing([side*.67,.16,.14],.60,.25,.88,foot,tag);for(let i=0;i<4;i++)housing([side*.67,.05,-.18+i*.19],.58,.06,.07,foot,tag,'rubber');
   for(const [y,z,bone,r] of [[2.45,0,upper,.2],[1.35,.10,lower,.19],[.28,-.03,foot,.13]]){if(lod===2)rod([side*.67-.19,y,z],[side*.67+.19,y,z],r,'steel',bone,tag);else sculptDemolisherBearing({sweep,section,detail,side,y,z,bone,component:tag,radius:r});}
   rod([side*.72,2.23,.20],[side*.74,1.72,.23],.09,'steel',upper,tag);rod([side*.74,1.72,.23],[side*.73,1.38,.24],.045,'steel',upper,tag);
   rod([side*.74,1.19,.23],[side*.74,.74,.2],.075,'steel',lower,tag);rod([side*.74,.74,.2],[side*.72,.36,.15],.035,'steel',lower,tag);
   hose([[side*.46,2.45,-.1],[side*.40,2.15,-.2],[side*.45,1.78,-.22],[side*.53,1.42,-.1]],upper,tag,.045);
   hose([[side*.54,1.35,-.1],[side*.44,.98,-.2],[side*.48,.51,-.2],[side*.60,.30,-.08]],lower,tag,.035);
   // Continuous arch plates rise from the pelvis around the suspended head.
   sweep('paint',[section([side*.67,2.75,-.08],[.18,.19],.3),section([side*.84,3.25,-.10],[.14,.17],.3),section([side*.80,3.96,-.05],[.12,.15],.3),section([side*.45,4.40,0],[.13,.15],.3),section([side*.10,4.48,0],[.12,.15],.3)],'chassis','suspension');
   rod([side*.75,3.02,.12],[side*.72,3.63,.12],.07,'steel','chassis','suspension');
   for(const [y,x]of [[2.56,.55],[3.22,.84],[3.96,.80],[4.36,.46]])bolt([side*x,y,.14],'chassis','suspension');
   housing([side*.55,2.79,.34],.18,.12,.07,'chassis','core','optic');
  }
  for(let i=0;i<4;i++){
   const y=4.32-i*.12;const pts=[];for(let k=0;k<=12;k++){const a=k/12*Math.PI*2;pts.push([Math.sin(a)*.045,y+Math.cos(a)*.075,0]);}hose(pts,'pendulum','suspension',.016);
  }
  // Wrecking ball: forged contour with a raised equatorial weld and attachment boss.
  const rings=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;const radius=Math.max(.002,Math.sin(a)*.49)*(i===8?1.035:1);rings.push(section([0,3.35+Math.cos(a)*.49,0],[radius,radius]));}sweep('steel',rings,'pendulum','suspension',detail*2);
  housing([0,3.87,0],.16,.16,.16,'pendulum','suspension','steel');
 }else if(id==='watcher'){
  joint('hub',[0,.58,0]);joint('coreHatch',[0,.63,-.30],'hub');joint('optics',[0,.55,.22],'hub');joint('stalk',[0,.44,0],'hub');
  // Low continuous six-sided inspection chassis, with tiered armored lip.
  sculptWatcherHousing({sweep,section,detail});
  for(const side of [-1,1])for(let n=0;n<3;n++){
   const label=(side<0?'L':'R')+n,tag='legs',z=(n-1)*.31;
   const a=[side*.30,.63,z*.7],b=[side*.68,.75,z*1.35],c=[side*.88,.30,z*1.7],foot=[side*.91,.07,z*1.8];
   joint('socket'+label,a,'hub');joint('link'+label,b,'socket'+label);joint('pad'+label,c,'link'+label);
   for(const [from,to,bone,w] of [[a,b,'socket'+label,.08],[b,c,'link'+label,.065],[c,foot,'pad'+label,.045]]){
    sculptWatcherLegLink({sweep,section,hose,detail,from,to,bone,width:w});
   }
   sculptWatcherFoot({sweep,section,detail,foot,label});
  }
  sculptWatcherOptics({sweep,section,detail,model});
  rod([0,.45,0],[0,.18,.04],.04,'steel','stalk','optics');housing([0,.16,.06],.13,.09,.12,'stalk','optics','rubber');rod([0,.16,.12],[0,.16,.14],.04,'optic','stalk','optics');
 }else if(id!=='residual'){
  sculptRoster(id,{joint,sweep,section,housing,rod,hose,detail,model});
 }else{
  sculptResidual({joint,sweep,section,detail,model});
 }
 applyCreatureSurfaceMaterials(model,id);
 if(id==='watcher')applyWatcherOpticsAtlas(model);
 if(id==='employee')applyEmployeeSurfaceAtlas(model);
 model.componentRanges=partRanges;model.interactionSockets={};
 const bind=jointMatrices(model),vertices=new Map(model.vertices.map(v=>[v.id,v]));
 if(id==='employee')model.emissionSockets={electricity:{component:'power',joint:joints.body,position:new T.Vector3(0,1.47,.79).applyMatrix4(bind.get(joints.body).clone().invert()).toArray()}};
 if(id==='extinguisher')model.emissionSockets={spray:{component:'nozzle',joint:joints.nozzleTip,position:new T.Vector3(.15,1.25,1.25).applyMatrix4(bind.get(joints.nozzleTip).clone().invert()).toArray()}};
 model.collision={kind:'component-boxes',pendingValidation:true,shapes:[]};
 for(const c of creatureDefinition(id).components){
  const ids=new Set(model.faces.filter(f=>f.component===c.id).flatMap(f=>f.vertices));if(!ids.size)continue;
  const groups=new Map();
  for(const vid of ids){const v=vertices.get(vid),bone=v.weights[0].joint;if(!groups.has(bone))groups.set(bone,[]);groups.get(bone).push(v);}
  for(const [bone,points]of groups){
   const inverse=bind.get(bone).clone().invert(),box=new T.Box3();
   for(const v of points)box.expandByPoint(new T.Vector3(...v.position).applyMatrix4(inverse));
   const local=box.getCenter(new T.Vector3()).toArray(),size=box.getSize(new T.Vector3()).toArray();
   if(!model.interactionSockets[c.id])model.interactionSockets[c.id]={joint:bone,position:local,component:c.id};
   model.collision.shapes.push({component:c.id,joint:bone,center:local,size});
  }
 }
 if(id==='scroller')bindScrollerAnatomySockets(model);
 if(id==='display')bindDisplayAnatomySockets(model);
 if(id==='demolisher'){
  const center=new T.Vector3(0,3.35,0).applyMatrix4(bind.get(joints.pendulum).clone().invert()).toArray();
  const ball={component:'suspension',joint:joints.pendulum,center,size:[.98,.98,.98]};
  model.attackCollision=Object.fromEntries(['ball-sweep','overhead-impact','pendulum'].map(name=>[name,[ball]]));
  model.attackCollision.stomp=model.collision.shapes.filter(s=>s.joint===joints.soleR);
 }
 if(id==='watcher'){model.attackCollision={descend:model.collision.shapes, 'leg-strike':model.collision.shapes.filter(s=>[joints.linkL2,joints.linkR2,joints.padL2,joints.padR2].includes(s.joint))};}
 if(!['demolisher','watcher','residual'].includes(id)){
  const names=new Map(Object.entries(joints).map(([name,jid])=>[jid,name]));
  model.attackCollision=Object.fromEntries(creatureDefinition(id).attacks.map(a=>[a.id,model.collision.shapes.filter(shape=>{
   const n=names.get(shape.joint)||'',c=shape.component;
   if(id==='conduit'&&['emerge','constrict','lunge'].includes(a.id))return c==='front-link'&&!n.startsWith('wheel');
   if(['charge','chair-charge','ram','lunge','spin','push'].includes(a.id))return true;
   if(id==='caretaker')return ['restrain','drag'].includes(a.id)?c==='restraint-arm':c==='treatment-arm';
   if(id==='excavator')return c==='digging-arm';
   if(id==='extinguisher'&&a.id==='arm-strike')return n==='nozzleTip';
   if(id==='loader')return n==='carriage';
   if(id==='assembler'&&a.id==='arm-strike')return n==='fabricatorLTip'||n==='fabricatorRTip';
   if(['scroller','display'].includes(id)&&a.id==='grab')return /Hand|Finger|Thumb/.test(n);
   if(id==='scroller'||id==='display')return n.startsWith('arm');
   if(id==='compactor')return a.id==='crush'?n==='jaw':a.id==='collect'?n.endsWith('Claw'):c==='collector';
   if(id==='conduit')return a.id==='emerge'?c==='front-link':true;
   return ['weapon','grab'].includes(creatureDefinition(id).components.find(c=>c.id===shape.component)?.role);
  })]));
 }
 if(id==='loader')model.attackCollision.lift=[-1,1].map(side=>({component:'lift',joint:joints.carriage,center:new T.Vector3(side*.35,.2,1.31).applyMatrix4(bind.get(joints.carriage).clone().invert()).toArray(),size:[.16,.10,1.06]}));
 if(id==='loader')model.attackCollision.crush=model.attackCollision.lift;
 if(id==='caretaker'){const position=new T.Vector3(.3,1.3,.985).applyMatrix4(bind.get(joints.treatmentTip).clone().invert()).toArray();model.attackCollision.injection=[{component:'treatment-arm',joint:joints.treatmentTip,center:position,size:[.05,.05,.27]}];}
 if(id==='compactor')model.interactionSockets['scrap-outlet']={joint:joints.body,position:new T.Vector3(0,1.1,1.12).applyMatrix4(bind.get(joints.body).clone().invert()).toArray(),component:'chamber'};
 if(id==='assembler')model.attackCollision['arm-strike']=[-1,1].map(side=>({component:side<0?'arm-left':'arm-right',joint:joints['fabricator'+(side<0?'L':'R')+'Tip'],center:new T.Vector3(side*.4,1.31,.9).applyMatrix4(bind.get(joints['fabricator'+(side<0?'L':'R')+'Tip']).clone().invert()).toArray(),size:[.22,.24,.24]}));
 if(id==='assembler')model.interactionSockets['scrap-launcher']={joint:joints.fabricatorRTip,position:new T.Vector3(.4,1.28,1).applyMatrix4(bind.get(joints.fabricatorRTip).clone().invert()).toArray(),component:'arm-right'};
 if(!lod||!copyCreatureLodAnimations(creatureInspectionModel(id,0),model)){
  addCreatureAnimations(model,joints,id);
  compactCreatureAnimationTracks(model);
 }
 cache.set(key,model);return model;
}
// Mechanical hinge stops are authored independently from humanoid knee limits.
export function creatureJointLimits(id,name){
 const symmetric=(x,y,z)=>({min:[-x,-y,-z],max:[x,y,z]});
 if(['scroller','display'].includes(id)&&/Finger|Thumb/.test(name))return {min:[0,0,0],max:[1.2,0,0]};
 if(['scroller','display'].includes(id)&&name.startsWith('arm'))return name.endsWith('Tip')?{min:[0,-.1,-.1],max:[1.5,.1,.1]}:{min:[-1.4,-.2,-.2],max:[.6,.2,.2]};
 if(['scroller','display'].includes(id)&&name.startsWith('leg'))return name.endsWith('Foot')?symmetric(1.4,.35,.35):name.endsWith('Tip')?{min:[0,0,0],max:[1.8,0,0]}:{min:[-1.3,-.35,-.35],max:[.9,.35,.35]};
 if(['display','scroller'].includes(id)&&name==='body')return {min:[-1.65,-.8,-.4],max:[.65,.8,.4]};
 if(id==='employee'&&name==='body')return {...symmetric(.65,Math.PI,.4),rotationOrder:'YXZ'};
 if(id==='employee'&&name.startsWith('casterFork'))return symmetric(0,Math.PI,0);
 if(id==='employee'&&name.startsWith('cable'))return symmetric(Math.PI,Math.PI,Math.PI);
 if(id==='conduit'&&name.startsWith('segment'))return symmetric(0,.3,0);
 if(id==='excavator'&&name.startsWith('strut'))return symmetric(.9,.8,1.3);
 if(['loader','conduit'].includes(id)&&name.startsWith('steerwheel'))return symmetric(0,Math.PI/2,0);
 if(name.startsWith('wheel'))return symmetric(Math.PI*2,0,0);
 if(name==='root'||name==='suspension')return symmetric(0,0,0);
 if(id==='demolisher'){
  if(name==='chassis')return symmetric(1.35,.8,.4);
  if(name==='coreDoorL')return {min:[0,-1.3,0],max:[0,0,0]};
  if(name==='coreDoorR')return {min:[0,0,0],max:[0,1.3,0]};
  if(name==='pendulum')return symmetric(1.35,0,1.1);
  if(name.startsWith('drive'))return {min:[-.65,0,-.08],max:[.8,0,.08]};
  if(name.startsWith('actuator'))return {min:[-2.35,0,0],max:[0,0,0]};
  if(name.startsWith('sole'))return symmetric(1.2,.08,.12);
 }
 if(id==='watcher'){
  if(name==='hub')return symmetric(.25,.8,.4);
  if(name==='coreHatch')return {min:[-1.15,0,0],max:[0,0,0]};
  if(name==='optics')return symmetric(.5,.55,.05);
  if(name==='stalk')return symmetric(.3,.1,.1);
  if(name.startsWith('socket'))return symmetric(.35,.4,.8);
  if(name.startsWith('link'))return symmetric(.55,.1,.8);
  if(name.startsWith('pad'))return symmetric(.5,.1,.4);
 }
 if(name.startsWith('cuff'))return {min:[0,-.2,-.15],max:[2.3,.2,.15]};
 if(name.startsWith('hem'))return {min:[0,-.1,-.1],max:[2.3,.1,.1]};
 return symmetric(.65,.8,.4);
}
function addCreatureAnimations(model,joints,id){
 const definition=creatureDefinition(id),q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z)).toArray();
 const make=(name,duration,loop=false)=>{model.animations.push({id:name,name,duration,loop,fps:30,tracks:{},events:[]});return name;};
 const key=(clip,joint,time,rotation=[0,0,0],offset=[0,0,0])=>{const bind=model.joints.find(j=>j.id===joints[joint]);if(bind)setKeyframe(model,clip,bind.id,time,{rotation:q(...rotation),position:bind.position.map((v,i)=>v+offset[i])});};
 const body=id==='demolisher'?'chassis':id==='watcher'?'hub':'memory';
 for(const name of ['idle','alternate-idle','dormant','activation','locomotion','turn','alert','detection','light-hit','heavy-hit','stagger','chainsaw-contact','flame-contact','burning','damaged-locomotion','component-failure','defeat','post-defeat']){
  const loop=['idle','alternate-idle','dormant','locomotion','burning','damaged-locomotion','post-defeat'].includes(name),duration=name==='defeat'?1.8:2;
  make(name,duration,loop);
  for(let i=0;i<=8;i++){
   const t=i/8*duration,s=Math.sin(i/8*Math.PI*2),move=name.includes('locomotion'),hit=name.includes('hit')||name==='stagger',fall=name==='defeat'?i/8:name==='post-defeat'?1:0;
   key(name,body,t,[hit?s*.07:0,name==='turn'?i/8*.7:0,fall*.32],[0,-fall*(id==='demolisher'?1.7:.3)+(move?Math.abs(s)*.025:s*.007),0]);
   if(id==='demolisher'){
    key(name,'pendulum',t,[move?s*.12:s*.025,0,s*.03]);
    for(const side of ['L','R']){const sign=side==='L'?1:-1;key(name,'drive'+side,t,[(move?s*sign*.23:0)+fall*.55,0,0]);key(name,'actuator'+side,t,[(move?-Math.max(0,-s*sign)*.35:0)-fall*.8,0,0]);}
   }else if(id==='watcher'){
    key(name,'optics',t,[0,s*.18,0]);key(name,'stalk',t,[s*.07,0,0]);
    for(const side of ['L','R'])for(let n=0;n<3;n++){const sign=(n+(side==='L'?1:0))%2?1:-1;key(name,'socket'+side+n,t,[move?s*sign*.2:0,move?s*sign*.13:0,fall*(side==='L'?-.7:.7)]);}
   }else{key(name,'thorax',t,[s*.025,0,s*.012]);key(name,'face',t,[0,s*.15,0]);}
  }
 }
 for(const attack of definition.attacks){
  const duration=attack.anticipation+attack.active+attack.recovery,name=make('attack-'+attack.id,duration);
  model.animations.at(-1).events=[{time:attack.anticipation,type:'attack-window-open',attack:attack.id},{time:attack.anticipation+attack.active,type:'attack-window-close',attack:attack.id}];
  const knots=[[0,0],[attack.anticipation*.75,-.4],[attack.anticipation,0],[attack.anticipation+attack.active*.5,1],[attack.anticipation+attack.active,.65],[duration,0]];
  // Bake planted mechanical legs at 60 Hz, including exact contact boundaries.
  const times=id==='demolisher'?[...new Set([...demolisherAttackKnots(attack).map(k=>k[0]),...Array.from({length:Math.ceil(duration*60)+1},(_,i)=>Math.min(duration,i/60))])].sort((a,b)=>a-b):knots.map(k=>k[0]);
  for(const time of times){
   const index=Math.max(1,knots.findIndex(k=>k[0]>=time)),a=knots[index-1],b=knots[index],weight=a[1]+(b[1]-a[1])*(time-a[0])/(b[0]-a[0]);
   if(id==='demolisher'){
    const motion=sampleDemolisherAttack(attack,time),stomp=attack.id==='stomp';
    key(name,'chassis',time,[motion.bodyPitch,0,0],[0,-motion.drop,0]);
    key(name,'pendulum',time,[motion.ballPitch,0,motion.ballRoll]);
    for(const side of ['L','R']){key(name,'drive'+side,time,[0,0,0]);key(name,'actuator'+side,time,[0,0,0]);}
    const pose=sampleAnimation(model,name,time,{loop:false}),matrices=jointMatrices(model,pose);
    for(const side of ['L','R']){
     const hip=model.joints.find(j=>j.id===joints['drive'+side]),knee=model.joints.find(j=>j.id===joints['actuator'+side]),foot=model.joints.find(j=>j.id===joints['sole'+side]);
     const origin=new T.Vector3().setFromMatrixPosition(matrices.get(hip.id)),target=[side==='L'?-.67:.67,.28,-.03];
     if(stomp&&side==='R'){target[1]+=motion.footLift;target[2]+=motion.footLift*.4;}
     const dy=target[1]-origin.y,dz=target[2]-origin.z,l1=Math.hypot(knee.position[1],knee.position[2]),l2=Math.hypot(foot.position[1],foot.position[2]);
     // Analytic two-link IK in the mechanical hinge plane. Unlike iterative
     // near-straight solving, this keeps the planted foot above the floor.
     const bend=-Math.acos(Math.max(-1,Math.min(1,(dy*dy+dz*dz-l1*l1-l2*l2)/(2*l1*l2))));
     const restUpper=Math.atan2(-knee.position[2],-knee.position[1]),restLower=Math.atan2(-foot.position[2],-foot.position[1]);
     const upper=Math.atan2(-dz,-dy)-Math.atan2(l2*Math.sin(bend),l1+l2*Math.cos(bend))-restUpper;
     const lower=bend+restUpper-restLower,bodyPitch=motion.bodyPitch;
     key(name,'drive'+side,time,[upper-bodyPitch,0,0]);key(name,'actuator'+side,time,[lower,0,0]);key(name,'sole'+side,time,[-upper-lower,0,0]);
    }
   }
   if(id==='watcher'){if(attack.id==='leg-strike')for(const side of ['L','R']){key(name,'link'+side+'2',time,[-weight*.5,0,0]);key(name,'pad'+side+'2',time,[-weight*.4,0,0]);}key(name,'hub',time,[weight*.14,0,0],[0,attack.id==='descend'?-weight*.28:0,0]);key(name,'optics',time,[-weight*.35,0,0]);}
  }
 }
 if(id==='watcher'){
  bakeWatcherGait(model,joints);bakeWatcherShutdown(model,joints);make('overheated',.4,false);
  for(let i=0;i<=24;i++){const time=i/60,fold=Math.sin(Math.PI*time/.4);for(const side of ['L','R'])for(let n=0;n<3;n++){const sign=side==='L'?1:-1;key('overheated','socket'+side+n,time,[0,0,sign*fold*.5]);key('overheated','link'+side+n,time,[0,0,-sign*fold*.35]);key('overheated','pad'+side+n,time,[0,0,-sign*fold*.15]);}}
 }

 if(id==='demolisher'){bakeDemolisherGait(model,joints,{make,key,definition});bakeDemolisherShutdown(model,joints,{key});}
 if(!['demolisher','watcher','residual'].includes(id))animateRoster({id,model,joints,make,key,definition});
 if(id==='unfinished')bakeUnfinishedMotion(model,{key,make});
 if(id==='assembler'){bakeAssemblerMotion(model,definition,{key});bakeAssemblerShutdown(model,{key});}
 if(id==='extinguisher'){bakeExtinguisherMotion(model,definition,{key});bakeExtinguisherShutdown(model,{key});}
 if(id==='broadcaster'){bakeBroadcasterMotion(model,definition,{key});bakeBroadcasterShutdown(model,{key});}
 if(id==='conduit'){bakeConduitLocomotion(model,{key});bakeConduitAttacks(model,definition,{key});bakeConduitShutdown(model,{key});}
 if(id==='caretaker'){bakeCaretakerAttacks(model,definition,{key,joints});bakeCaretakerShutdown(model,{key});bakeCaretakerLocomotion(model,{key});}
 if(id==='display'){bakeDisplayDormancy(model,{key});bakeDisplayGait(model,definition,{key,joints});bakeDisplayAttacks(model,definition,{key,joints});bakeDisplayDefeat(model,{key});bakeScrollerHands(model,definition,{key});}
 if(id==='compactor'){bakeCompactorCrush(model,definition,{key});bakeCompactorDrive(model,definition,{key});bakeCompactorCollection(model,definition,{key,joints});bakeCompactorEjection(model,definition,{key});bakeCompactorShutdown(model,{key,joints});}
 if(id==='scroller'){bakeScrollerGait(model,definition,{key,joints});bakeScrollerAttacks(model,definition,{key,joints});bakeScrollerScreenAttack(model,definition,{key,joints});bakeScrollerDefeat(model,{key});bakeScrollerHands(model,definition,{key});}
 if(id==='loader'){bakeLoaderLift(model,definition,{key});bakeLoaderDriveAndCrush(model,definition,{key});bakeLoaderShutdown(model,{key});}
 if(id==='employee'){bakeEmployeeCableLash(model,definition,{key});bakeEmployeeSpin(model,definition,{key});bakeEmployeeRolling(model,definition,{key});bakeEmployeeShutdown(model,{key});bakeEmployeeDischarge(model,definition,{key});bakeEmployeeTyping(model,{key});}
 if(id==='excavator'){bakeExcavatorLanding(model,joints,{make,key});bakeExcavatorShutdown(model,joints,{key});}
 bakeCreatureIdleVariation(model,id);
}
