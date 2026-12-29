import {severedHuskArm} from '../combat/ExtendedEnemyReactions.js';
import {addCombatReactions,createEnemyDeathModel} from '../combat/EnemyCombatModels.js';
import {addCouchOccupant} from './CouchOccupant.js';
import {createHuskModel} from './HuskModel.js';
import {sculptBossHead} from './BossHeadSculpt.js';
import {ENEMY_TEXTURES} from '../../assets/enemies/material-textures.js';
import * as T from '../vendorBridge/three.js';
import {createModelDocument} from '../model3d/ModelDocument.js';
import {addJoint,setKeyframe} from '../model3d/ModelRig.js';
import {ENEMY_MODEL_STATES} from './EnemyModelCatalog.js';
const cache=new Map();
export function builtinEnemyModel(ref){
 if(ref==='rtg-enemy-husk-severed-arm'){if(!cache.has(ref))cache.set(ref,severedHuskArm(builtinEnemyModel('rtg-enemy-husk')));return cache.get(ref);}
 const death=/^(rtg-enemy-(?:husk|husk-fast|couchrobot))-death-(waist|vertical|diagonal|neck|collapse|burn|ddt|upper-split|arm-collapse|grounded)$/.exec(ref||'');
 if(death){if(!cache.has(ref))cache.set(ref,createEnemyDeathModel(builtinEnemyModel(death[1]),death[2]));return cache.get(ref);}
 const type=ref?.replace(/^rtg-enemy-/,'');
 if(!ref?.startsWith('rtg-enemy-')||!(ENEMY_MODEL_STATES[type]||type==='head-dead'))return null;
 if(cache.has(ref))return cache.get(ref);
 if(type==='husk'||type==='husk-fast'){const model=addCombatReactions(createHuskModel(type));cache.set(ref,model);return model;}
 const dead=type==='head-dead',kind=dead?'head':type,gold=kind==='husk-fast';
 const m=createModelDocument(ref);m.materials=Object.entries({shell:gold?'#ad8848':'#739bad',edge:gold?'#d7bc78':'#b1d2d8',dark:'#202c32',joint:'#3c4b51',skin:'#648e92',eye:gold?'#ef6829':'#8cecff',red:'#e64b31',brain:'#cf7587',groove:'#784151',cloth:'#b19449',seam:'#68552b',foam:'#cfbb74',tube:'#89ab48',tooth:'#cad3be'}).map(([id,color])=>({id,name:id,color:dead?gray(color):color,roughness:.75,metalness:['shell','edge','joint'].includes(id)?.55:0}));
 for(const material of m.materials){
  const texture=material.id==='cloth'||material.id==='foam'?ENEMY_TEXTURES.cloth:material.id==='skin'?ENEMY_TEXTURES.skin:material.id==='shell'?ENEMY_TEXTURES.blue:null;
  if(texture&&!dead){material.texture=texture;material.color=material.id==='skin'?'#a2b2ae':'#ffffff';}
  material.automotive={preset:'gltf-pbr',roughness:['skin','cloth','foam'].includes(material.id)?.9:.65,metalness:['shell','edge','joint'].includes(material.id)?.3:0};
 }
 const joints={};
 const joint=(name,p,parent='body')=>joints[name]=addJoint(m,p,joints[parent]||null,name);
 joint('body',[0,0,0],null);
 // Direct indexed geometry assembly keeps model construction linear in mesh size.
 const part=(mat,p,s,type='sphere',bone='body',rot=[0,0,0])=>{
  const g=type==='box'?new T.BoxGeometry(1,1,1):type==='cylinder'?new T.CylinderGeometry(.5,.5,1,10):type==='torus'?new T.TorusGeometry(.5,.08,6,18):new T.SphereGeometry(.5,12,8);
  if(type==='sphere'&&['cloth','foam'].includes(mat)){
   const a=g.attributes.position;for(let i=0;i<a.count;i++)for(let axis=0;axis<3;axis++){const v=a.getComponent(i,axis)*2;a.setComponent(i,axis,Math.sign(v)*Math.pow(Math.abs(v),.35)*.5);}g.computeVertexNormals();
  }
  const a=g.attributes.position,uv=g.attributes.uv,normals=g.attributes.normal,start=m.vertices.length,e=new T.Euler(...rot);
  for(let i=0;i<a.count;i++){const v=new T.Vector3().fromBufferAttribute(a,i).multiply(new T.Vector3(...s)).applyEuler(e).add(new T.Vector3(...p));m.vertices.push({id:`v-${m.nextId++}`,position:v.toArray(),weights:[{joint:joints[bone],weight:1}]});}
  const ids=g.index?.array||Array.from({length:a.count},(_,i)=>i);
  for(let i=0;i<ids.length;i+=3){const ii=Array.from(ids.slice(i,i+3));const vs=ii.map(j=>m.vertices[start+j]);if(new T.Vector3(...vs[1].position).sub(new T.Vector3(...vs[0].position)).cross(new T.Vector3(...vs[2].position).sub(new T.Vector3(...vs[0].position))).lengthSq()<1e-14)continue;m.faces.push({id:`f-${m.nextId++}`,vertices:vs.map(v=>v.id),uv:ii.map(j=>[uv.getX(j),uv.getY(j)]),material:mat,cornerNormals:ii.map(j=>new T.Vector3().fromBufferAttribute(normals,j).divide(new T.Vector3(...s)).applyEuler(e).normalize().toArray())});}g.dispose();
 };
 const rod=(mat,a,b,r,bone='body')=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),e=new T.Euler().setFromQuaternion(q);part(mat,a.map((v,i)=>(v+b[i])/2),[r,v.length(),r],'cylinder',bone,[e.x,e.y,e.z]);};
 if(kind==='head'){
  joint('head',[0,1,0]);joint('jaw',[0,.78,-.05],'head');joint('laser',[0,1,0],'head');
  sculptBossHead(m,joints);
 }else{
  const couch=true;
  addCouchOccupant(m,joints);
  if(couch){
   part('joint',[0,.78,0],[1.65,.16,.95],'box');
   part('cloth',[0,1.17,-.39],[1.57,.95,.29],'sphere');
   for(const x of [-.4,.4]){part('cloth',[x,.91,.07],[.76,.24,.83]);part('foam',[x,1.31,-.28],[.65,.57,.18]);for(const y of [1.20,1.40])part('seam',[x,y,-.175],[.065,.065,.025]);}
   for(const x of [-.78,.78]){part('cloth',[x,1.04,.04],[.31,.48,1.02]);part('foam',[x,1.24,.04],[.29,.10,.85]);}
   // Torn seams and exposed stuffing on the cushion fronts.
   for(const side of [-1,1])for(let i=0;i<8;i++){
    const x=side*(.13+i*.065);part(i%3?'seam':'foam',[x,.94,.465],[.055,.045+(i%3)*.016,.025],'sphere');
    rod('seam',[side*.79,1.12,-.28+i*.09],[side*.82,1.16,-.25+i*.09],.013);
   }
   // Flesh strands visibly merge the torso and dangling hands into upholstery.
   for(const side of [-1,1])for(let i=0;i<4;i++)rod('skin',[side*.18,1.07,.08],[side*(.33+i*.08),.95,.19+i*.07],.045);
   for(const side of [-1,1])for(const z of [-.30,.30]){
    const leg=`leg${side}_${z}`;joint(leg,[side*.68,.79,z]);
    rod('joint',[side*.68,.79,z],[side*.87,.42,z+.08],.07,leg);part('edge',[side*.87,.42,z+.08],[.12,.12,.12],'sphere',leg);rod('joint',[side*.87,.42,z+.08],[side*1.02,.06,z+.22],.055,leg);part('seam',[side*1.02,.045,z+.24],[.13,.075,.20],'sphere',leg);
   }
   for(let i=0;i<5;i++)part('dark',[(i-2)*.25,.67,.02],[.20,.35,.06],'torus');
  }
 }
 for(const [id,[name,duration]] of Object.entries(ENEMY_MODEL_STATES[kind])){
  const clip={id,name,duration,fps:24,loop:!['Death','Dead'].includes(name),tracks:{}};m.animations.push(clip);
  const steps=kind==='head'?5:name==='Attack'?6:4;
  for(let i=0;i<=steps;i++){
   const phase=i/steps*Math.PI*2,wave=Math.sin(phase),pulse=Math.sin(i/steps*Math.PI);
   const pose=(bone,angles=[0,0,0],offset=[0,0,0],scale=[1,1,1])=>{if(!joints[bone])return;const j=m.joints.find(j=>j.id===joints[bone]);setKeyframe(m,id,j.id,i/steps*duration,{position:j.position.map((v,k)=>v+offset[k]),rotation:new T.Quaternion().setFromEuler(new T.Euler(...angles)).toArray(),scale});};
   if(kind==='head'){
    const mouth=['FireBreath','Roar'].includes(name)?[.04,.30,.52,.32,.10,.04][i]:['Death','Dead'].includes(name)?.48:.025*(1+wave);
    pose('jaw',[mouth,0,0]);pose('head',[name==='Roar'?-.07*pulse:0,0,0],[0,['Death','Dead'].includes(name)?0:.012*wave,0]);pose('laser',[0,0,0],[0,0,0],name==='LaserEyes'?[1,1,1]:[.001,.001,.001]);
   }else if(kind==='couchrobot'){
    pose('chest',[name==='Shoot'?-.09*pulse:.025*wave,0,0]);pose('head',[name==='Shoot'?.12*pulse:0,0,0]);
    for(const side of [-1,1])for(const z of [-.30,.30])pose(`leg${side}_${z}`,[name==='Walk'?.20*Math.cos(phase+(side*z>0?0:Math.PI)):0,0,0]);
    pose('body',[0,0,0],[0,name==='Walk'?.025*Math.sin(phase*2):0,0]);
   }else{
    const stride=name==='Attack'?.35:['Brains','NoBrains'].includes(name)?.12:0;
    pose('leftLeg',[stride*Math.cos(phase),0,0]);pose('rightLeg',[-stride*Math.cos(phase),0,0]);
    pose('chest',[.26+(name==='Attack'?.05*pulse:0),0,0]);pose('head',[-.12,name==='NoBrains'?.10*wave:0,0]);
    pose('leftArm',[name==='Attack'?-.20*pulse:.06*wave,0,0]);pose('rightArm',[name==='Attack'?-.30*pulse:-.06*wave,0,0]);pose('body',[0,0,0],[0,.012*wave,0]);
   }
  }
 }
 if(kind==='couchrobot')addCombatReactions(m);
 cache.set(ref,m);return m;
}
function gray(hex){const n=parseInt(hex.slice(1),16),v=Math.round(((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)*.72);return '#'+v.toString(16).padStart(2,'0').repeat(3);}
