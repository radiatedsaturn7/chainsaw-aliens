import * as T from '../vendorBridge/three.js';
import {createModelDocument} from '../model3d/ModelDocument.js';
import {addJoint,setKeyframe} from '../model3d/ModelRig.js';
import {enemySculpt} from './EnemySculpt.js';
import {ENEMY_TEXTURES} from '../../assets/enemies/material-textures.js';
import {ENEMY_MODEL_STATES} from './EnemyModelCatalog.js';
export function createHuskModel(kind){
 const gold=kind==='husk-fast',m=createModelDocument('rtg-enemy-'+kind),j={};
 m.materials=[
  {id:'shell',name:'Chipped enamel fused to body',color:'#ffffff',texture:ENEMY_TEXTURES[gold?'gold':'blue'],automotive:{preset:'gltf-pbr',roughness:.73,metalness:.32}},
  {id:'skin',name:'Desiccated tissue',color:'#abb8ac',texture:ENEMY_TEXTURES.skin,automotive:{preset:'gltf-pbr',roughness:.91,metalness:0}},
  {id:'edge',name:'Worn armor edges',color:gold?'#a78b59':'#7c9298',automotive:{preset:'gltf-pbr',roughness:.62,metalness:.48}},
  {id:'dark',name:'Recesses and torn undersuit',color:'#182021',automotive:{preset:'gltf-pbr',roughness:.95,metalness:0}},
  {id:'gum',name:'Dark mouth tissue',color:'#593e3d',automotive:{preset:'gltf-pbr',roughness:.68,metalness:0}},
  {id:'tooth',name:'Uneven worn teeth',color:'#b8ac83',automotive:{preset:'gltf-pbr',roughness:.78,metalness:0}},
  {id:'eye',name:'Recessed eye',color:gold?'#b96b39':'#91bdc4',automotive:{preset:'gltf-pbr',roughness:.32,metalness:0,emissive:gold?'#4a1907':'#173b40',emissiveIntensity:.45}}
 ];
 const joint=(name,p,parent=null)=>j[name]=addJoint(m,p,parent?j[parent]:null,name);
 joint('body',[0,.87,0]);joint('chest',[0,1.14,-.025],'body');joint('head',[0,1.56,.065],'chest');joint('jaw',[0,1.64,.14],'head');
 const s=enemySculpt(m,j),R=(p,r,bone,extra={})=>({p,r,bone,...extra});
 s('shell',[
  R([0,.80,-.015],[.08,.075],'body'),R([0,.88,-.025],[.175,.125],'body'),R([0,1.00,-.045],[.14,.095],'body'),
  R([0,1.12,-.05],[.135,.105],'body',{weights:[['body',.5],['chest',.5]],material:'dark'}),
  R([0,1.25,-.035],[.205,.135],'chest'),R([0,1.37,-.025],[.235,.15],'chest'),R([0,1.44,-.03],[.245,.125],'chest'),
  R([0,1.50,-.02],[.14,.085],'chest'),R([0,1.54,.015],[.068,.06],'chest',{material:'skin'}),R([0,1.59,.055],[.06,.055],'head')
 ],{segments:20});
 // Asymmetric raised collar and rib plates follow the torso instead of floating spheres.
 for(const side of [-1,1]){
  s('edge',[R([side*.05,1.48,.07],[.008,.008],'chest'),R([side*.12,1.46,.095],[.025,.016],'chest'),R([side*.20,1.43,.065],[.015,.02],'chest'),R([side*.24,1.40,.025],[.003,.004],'chest')],{segments:8});
  for(let n=0;n<4;n++){const y=1.20+n*.046;
   s(n===1&&side<0?'skin':'edge',[R([side*.025,y,.09],[.004,.005],'chest'),R([side*.10,y+.015,.115],[.014,.012],'chest'),R([side*.18,y+.018,.07],[.01,.008],'chest'),R([side*.185,y+.025,.02],[.002,.003],'chest')],{segments:8});
  }
 }
 // Neck and cranium are a tapered continuous silhouette, with a narrow human face.
 s('skin',[R([0,1.55,.065],[.052,.05],'head'),R([0,1.61,.08],[.06,.062],'head'),R([0,1.65,.11],[.075,.08],'head'),R([0,1.70,.105],[.10,.09],'head'),R([0,1.77,.085],[.103,.097],'head'),R([0,1.84,.06],[.09,.085],'head'),R([0,1.885,.055],[.055,.055],'head'),R([0,1.899,.055],[.002,.002],'head')],{segments:24});
 // An irregular enamel cap and recessed temple seams leave the face exposed.
 s('shell',[R([0,1.80,.045],[.105,.088],'head'),R([0,1.85,.035],[.087,.079],'head'),R([0,1.89,.035],[.047,.044],'head'),R([0,1.901,.035],[.002,.002],'head')],{segments:20});
 const inset=(mat,x,y,z,w,h,bone='head')=>s(mat,[R([x,y,z-.012],[.001,.001],bone),R([x,y,z],[w,h],bone),R([x,y,z+.008],[w*.78,h*.75],bone),R([x,y,z+.012],[.001,.001],bone)],{segments:14});
 for(const side of [-1,1]){
  inset('dark',side*.052,1.744,.184,.037,.024);inset('eye',side*.052,1.744,.199,.011,.009);
  s('skin',[R([side*.018,1.767,.187],[.006,.007],'head'),R([side*.05,1.775,.187],[.012,.013],'head'),R([side*.089,1.763,.159],[.007,.006],'head')],{segments:8});
  s('skin',[R([side*.083,1.735,.155],[.007,.008],'head'),R([side*.085,1.70,.171],[.02,.012],'head'),R([side*.055,1.674,.187],[.006,.008],'head')],{segments:8});
 }
 // Small collapsed nose, deep mouth cavity, separate hinged lower jaw.
 s('skin',[R([0,1.765,.177],[.009,.008],'head'),R([0,1.72,.204],[.013,.02],'head'),R([0,1.703,.216],[.018,.012],'head'),R([0,1.695,.204],[.003,.003],'head')],{segments:8});
 inset('dark',0,1.657,.190,.065,.035);
 s('skin',[R([-.073,1.665,.136],[.009,.01],'jaw'),R([-.061,1.628,.173],[.018,.021],'jaw'),R([0,1.613,.195],[.026,.022],'jaw'),R([.061,1.628,.173],[.018,.021],'jaw'),R([.073,1.665,.136],[.009,.01],'jaw')],{segments:10});
 for(let i=-3;i<=3;i++)for(const lower of [false,true]){
  const x=i*.015,z=.201-Math.abs(i)*.003,y=lower?1.636:1.680,bone=lower?'jaw':'head';
  s('tooth',[R([x,y,z],[.006,.006],bone),R([x,y+(lower?1:-1)*(.016+(i%2)*.003),z+.003],[.004,.005],bone),R([x,y+(lower?1:-1)*.021,z+.001],[.001,.001],bone)],{segments:6});
 }
 for(const side of [-1,1]){
  const a=side<0?'left':'right';joint(a+'Arm',[side*.235,1.44,-.025],'chest');joint(a+'Elbow',[side*.29,1.12,.02],a+'Arm');joint(a+'Hand',[side*.31,.88,.095],a+'Elbow');joint(a+'Fingers',[side*.31,.80,.12],a+'Hand');
  s('shell',[
   R([side*.22,1.46,-.035],[.045,.06],a+'Arm'),R([side*.255,1.40,-.025],[.08,.085],a+'Arm'),R([side*.275,1.28,-.005],[.063,.062],a+'Arm'),
   R([side*.29,1.15,.015],[.042,.045],a+'Arm',{material:'skin'}),R([side*.29,1.12,.02],[.045,.045],a+'Arm',{weights:[[a+'Arm',.5],[a+'Elbow',.5]],material:'skin'}),
   R([side*.30,1.07,.035],[.048,.052],a+'Elbow'),R([side*.31,.98,.07],[.046,.046],a+'Elbow'),R([side*.31,.89,.093],[.028,.032],a+'Elbow'),
   R([side*.31,.87,.10],[.028,.033],a+'Hand',{material:'skin'}),R([side*.31,.82,.12],[.047,.027],a+'Hand'),R([side*.31,.795,.13],[.04,.022],a+'Hand')
  ],{segments:14});
  for(let f=0;f<4;f++){
   const x=side*.31+(f-1.5)*.021,len=.078-Math.abs(f-1.3)*.012;
   s('skin',[R([x,.81,.127],[.012,.012],a+'Fingers'),R([x,.78,.14],[.01,.011],a+'Fingers'),R([x,.81-len,.163],[.008,.009],a+'Fingers'),R([x,.80-len,.18],[.004,.006],a+'Fingers')],{segments:8});
   s('tooth',[R([x,.81-len,.173],[.006,.005],a+'Fingers'),R([x,.795-len,.185],[.001,.001],a+'Fingers')],{segments:6});
  }
  s('skin',[R([side*.28,.845,.10],[.014,.014],a+'Hand'),R([side*.255,.81,.12],[.012,.012],a+'Hand'),R([side*.25,.785,.16],[.005,.006],a+'Hand')],{segments:8});
  joint(a+'Leg',[side*.12,.87,-.02],'body');joint(a+'Knee',[side*.14,.49,.035],a+'Leg');joint(a+'Foot',[side*.145,.10,0],a+'Knee');
  s('shell',[R([side*.115,.90,-.02],[.085,.105],a+'Leg'),R([side*.12,.78,-.015],[.087,.10],a+'Leg'),R([side*.13,.62,.015],[.066,.07],a+'Leg'),R([side*.14,.51,.033],[.047,.05],a+'Leg',{material:'skin'}),R([side*.14,.49,.035],[.052,.05],a+'Leg',{weights:[[a+'Leg',.5],[a+'Knee',.5]],material:'skin'}),R([side*.14,.44,.025],[.05,.05],a+'Knee'),R([side*.145,.32,-.005],[.055,.058],a+'Knee'),R([side*.145,.13,-.005],[.034,.036],a+'Knee'),R([side*.145,.08,.025],[.038,.042],a+'Foot')],{segments:14});
  s('dark',[R([side*.145,.07,-.055],[.02,.024],a+'Foot'),R([side*.145,.065,-.01],[.049,.055],a+'Foot'),R([side*.145,.043,.09],[.058,.036],a+'Foot'),R([side*.145,.031,.20],[.054,.024],a+'Foot'),R([side*.145,.03,.24],[.002,.002],a+'Foot')],{segments:14});
 }
 // Exposed spine recessed into the back, with asymmetrical torn waist flaps.
 for(let i=0;i<6;i++)s('edge',[R([0,1.12+i*.055,-.16],[.001,.001],'chest'),R([0,1.13+i*.055,-.174],[.018,.014],'chest'),R([0,1.15+i*.055,-.16],[.001,.001],'chest')],{segments:8});
 for(const side of [-1,1])s('dark',[R([side*.13,.98,-.035],[.035,.012],'body'),R([side*.17,.85,-.015],[.045,.012],'body'),R([side*.19,.74+side*.03,.015],[.006,.004],'body')],{segments:8});
 m.gameplayFrame={center:[0,.95,0],extent:2.12};
 for(const [id,[name,duration]] of Object.entries(ENEMY_MODEL_STATES[kind])){
  const clip={id,name,duration,fps:24,loop:!['Attack','Grab','Bite'].includes(name),tracks:{}};m.animations.push(clip);
  const poses={
   Attack:[[0,0,0],[.18,-.65,.2],[.30,1,.6],[.43,.9,.3],[.62,0,0],[1,0,0]],
   Grab:[[0,0,0],[.23,.5,0],[.43,1,0],[.60,.9,1],[.76,.3,1],[1,0,0]],
   Bite:[[0,0,0],[.18,.25,1],[.35,1,1],[.52,.6,0],[.72,0,0],[1,0,0]]
  };
  const samples=poses[name]||Array.from({length:9},(_,i)=>[i/8,0,0]);
  for(const [t,action,curl] of samples){
   const wave=Math.sin(t*Math.PI*2),chase=['Brains','NoBrains'].includes(name),walking=chase?1:0;
   const pose=(bone,rot=[0,0,0],offset=[0,0,0])=>{const b=m.joints.find(b=>b.id===j[bone]);setKeyframe(m,id,b.id,t*duration,{position:b.position.map((v,i)=>v+offset[i]),rotation:new T.Quaternion().setFromEuler(new T.Euler(...rot)).toArray()});};
   pose('body',[0,0,.025*wave*walking],[0,chase?.018*Math.sin(t*Math.PI*4):.006*wave,0]);
   pose('chest',[.18+(name==='Bite'?.18*action:0),name==='Attack'?.28*action:0,.025*wave]);
   pose('head',[-.12-(name==='Bite'?.20*action:0),name==='NoBrains'?.25*wave:0,0],[0,0,name==='Bite'?.06*action:0]);
   pose('jaw',[name==='Bite'?.80*curl:name==='Grab'?.32*action:.06+.025*wave,0,0]);
   for(const side of [-1,1]){const a=side<0?'left':'right',stride=wave*side;
    pose(a+'Leg',[walking*.38*stride,0,0]);pose(a+'Knee',[-walking*.48*Math.max(0,-stride),0,0]);pose(a+'Foot',[walking*.18*stride,0,0]);
    const reach=name==='Attack'?(side>0?1.6*action:.3*action):name==='Grab'?1.3*action:name==='Bite'?1.05:walking?.30+.17*stride:.12;
    pose(a+'Arm',[-reach,side*(name==='Attack'?.55*action:0),side*(name==='Grab'?.22*action:.05)]);
    pose(a+'Elbow',[-(name==='Grab'?.55*curl:name==='Attack'?.35*Math.max(0,-action):name==='Bite'?.9:.18),0,0]);
    pose(a+'Hand',[-.15,0,name==='Attack'?side*.3*action:0]);pose(a+'Fingers',[-(name==='Grab'||name==='Bite'?.95*curl:.12),0,0]);
   }
  }
 }
 return m;
}
