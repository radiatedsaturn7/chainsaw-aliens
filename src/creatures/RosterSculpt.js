import {sculptEmployeeTorso} from './EmployeeTorsoSculpt.js';
import {sculptEmployeeHands} from './EmployeeHands.js';
import {sculptEmployeeHead} from './EmployeeHeadSculpt.js';
import {sculptEmployeeWorkstation} from './EmployeeWorkstation.js';
import {sculptEmployeeLegs} from './EmployeeLegSculpt.js';
import {sculptEmployeeChair} from './EmployeeChairSculpt.js';
import {sculptAssemblerChamber} from './AssemblerChamber.js';
import {sculptAssemblerTools} from './AssemblerTools.js';
import {sculptExtinguisherTracks} from './CreatureTracks.js';
import {sculptExtinguisherTanks} from './ExtinguisherTankSculpt.js';
import {sculptDisplayHands} from './DisplayHands.js';
import {sculptBroadcasterVocalSystem} from './BroadcasterVocalSculpt.js';
import {sculptDisplayFrame} from './DisplayFrame.js';
import {sculptScrollerHands} from './ScrollerHands.js';
import {sculptCaretakerPatient} from './CaretakerPatientSculpt.js';
// Authored silhouette studies for C04–C16. These meshes are explicitly WIP,
// use shared provisional surface tiles, and are not final production assets.
export function sculptRoster(id,api){
 const {joint,sweep,section:S,housing:H,rod:R,hose,detail,model}=api;
 const J=(n,p,parent='body')=>joint(n,p,parent);
 const shell=(points,radii,bone,tag,mat='paint')=>sweep(mat,points.map((p,i)=>S(p,radii[i],.55)),bone,tag,detail+4);
 const limb=(name,a,b,c,tag,parent='body',width=.09,upperMaterial='paint',lowerMaterial='steel')=>{
  J(name,a,parent);J(name+'Tip',b,name);
  if(id==='scroller'){
   const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),lower=name+'Tip';
   const rings=[
    [a,1,0],[mix(a,b,.32),1.05,0],[mix(a,b,.72),.80,.08],
    [mix(a,b,.90),.72,.28],[b,.73,.5],[mix(b,c,.12),.75,.72],
    [mix(b,c,.35),.85,.94],[mix(b,c,.72),.60,1],[c,.38,1]
   ];
   sweep(upperMaterial,rings.map(([p,r,w],index)=>({...S(p,[width*r,width*r*.9],.85),weights:[[name,1-w],[lower,w]].filter(([,weight])=>weight>0),material:index>=5?lowerMaterial:upperMaterial})),name,tag,detail+6);
   return;
  }
  shell([a,a.map((v,i)=>v*.7+b[i]*.3),b],[[width*.8,width],[width,width*.8],[width*.6,width*.6]],name,tag,upperMaterial);
  shell([b,b.map((v,i)=>(v+c[i])/2),c],[[width*.65,width*.65],[width*.85,width*.65],[width*.35,width*.4]],name+'Tip',tag,lowerMaterial);
  hose([a,a.map((v,i)=>(v+b[i])/2+(i===2?-.08:0)),b],name,tag,.024);
 };
 const wheels=(tag,zs=[-.55,.55],span=.6,r=.23)=>{for(const side of [-1,1])for(let i=0;i<zs.length;i++){
  const n='wheel'+(side<0?'L':'R')+i,p=[side*span,r,zs[i]];
  if(id==='loader'){J('steer'+n,p);J(n,p,'steer'+n);}else J(n,p);
  R([p[0]-.08,p[1],p[2]],[p[0]+.08,p[1],p[2]],r,'rubber',n,tag);
  R([p[0]-.09,p[1],p[2]],[p[0]+.09,p[1],p[2]],r*.48,'steel',n,tag);
 }};
 const torso=(tag,height=1.6,bone='body',surface=id==='display'?'plastic':id==='unfinished'?'rubber':'fabric')=>shell([[0,height-.9,0],[0,height-.6,0],[0,height-.3,0],[0,height-.08,0],[0,height,.02]],[[.15,.13],[.13,.12],[.23,.14],[.2,.12],[.065,.06]],bone,tag,surface);
 const head=(tag,p,bone,surface=id==='display'?'plastic':id==='unfinished'?'rubber':'skin')=>shell([[p[0],p[1]-.12,p[2]],[p[0],p[1],p[2]+.015],[p[0],p[1]+.13,p[2]],[p[0],p[1]+.18,p[2]-.015]],[[.065,.075],[.105,.09],[.09,.09],[.005,.005]],bone,tag,surface);
 const teeth=(bone,tag,y,z,count=5,direction=-1)=>{for(let i=0;i<count;i++)shell([[(i-(count-1)/2)*.13,y,z],[(i-(count-1)/2)*.13,y+direction*.13,z+.18]],[[.055,.05],[.008,.008]],bone,tag,'steel');};
 J('body',[0,.75,0],'root');
 if(id==='excavator'){
  H([0,1.05,-.2],1.3,.65,1.45,'body','core');H([0,1.35,-.45],.8,.22,.7,'body','core','steel');
  for(const s of [-1,1])for(const z of [-.65,.55]){const n='strut'+(s<0?'L':'R')+(z<0?'0':'1');limb(n,[s*.5,1.1,z],[s*.95,.63,z*1.2],[s*1.08,.13,z*1.4],'drive','body',.17);J(n+'Foot',[s*1.08,.13,z*1.4],n+'Tip');H([s*1.08,.09,z*1.4],.4,.16,.5,n+'Foot','drive','rubber');}
  limb('boom',[0,1.4,.4],[0,2,.9],[0,.95,1.7],'digging-arm','body',.17);J('bucket',[0,.95,1.7],'boomTip');
  shell([[0,.98,1.55],[0,.68,1.7],[0,.52,1.94],[0,.58,2.12]],[[.46,.13],[.48,.14],[.48,.14],[.4,.05]],'bucket','digging-arm','steel');teeth('bucket','digging-arm',.58,2.1);
  R([.19,1.5,.45],[.19,1.83,.9],.07,'steel','boom','digging-arm');
 }else if(id==='caretaker'){
  H([0,.52,0],.9,.5,1,'body','core');wheels('core',[-.4,.4],.45,.16);
  shell([[0,.7,-.3],[0,1.1,-.18],[0,1.6,-.25],[0,1.9,-.3]],[[.35,.13],[.35,.15],[.3,.13],[.25,.08]],'body','core');
  torso('core',1.65);J('patient',[0,1.78,0]);sculptCaretakerPatient({sweep,section:S,detail,hose});
  for(const s of [-1,1]){hose([[s*.13,1.6,.15],[s*.3,1.4,.18],[s*.28,1.1,.16]],'body','core',.045);H([0,1.2+s*.2,.17],.7,.08,.08,'body','core','steel');}
  limb('restraint',[-.42,1.55,-.15],[-.72,1.95,.25],[-.38,1.1,.65],'restraint-arm','body',.07);
  hose([[-.38,1.1,.65],[-.52,.97,.74],[-.38,.88,.8],[-.23,.97,.74]],'restraintTip','restraint-arm',.04);J('cuffContact',[-.38,.97,.74],'restraintTip');
  limb('treatment',[.42,1.25,-.2],[.72,1.78,.15],[.3,1.3,.85],'treatment-arm','body',.065);R([.3,1.3,.85],[.3,1.3,1.12],.025,'steel','treatmentTip','treatment-arm');J('needle',[.3,1.3,1.12],'treatmentTip');
 }else if(id==='employee'){
  sculptEmployeeChair(api);sculptEmployeeLegs(api);
  sculptEmployeeTorso(api);J('head',[0,1.57,.15]);sculptEmployeeHead(api);
  sculptEmployeeWorkstation(api);
  for(const s of [-1,1])limb('typing'+s,[s*.2,1.36,0],[s*.31,1.16,.12],[s*.16,1.155,.30],'power','body',.055,'fabric','skin');
  sculptEmployeeHands(api);
  for(let i=0;i<3;i++){
   const n='cable'+i,points=[[(i-1)*.18,.8,-.2],[(i-1)*.3,.42,-.5],[(i-1)*.32,.14,-.9],[(i-1)*.45,.1,-1.2]];
   J(n,points[0]);J(n+'Mid',points[1],n);J(n+'Tip',points[2],n+'Mid');
   const rings=[];for(let k=0;k<3;k++){const a=points[k],b=points[k+1],bone=k===0?n:k===1?n+'Mid':n+'Tip';rings.push({...S(a,[.035,.035]),bone},{...S(a.map((v,j)=>(v+b[j])/2),[.035,.035]),bone});}
   rings.push({...S(points[3],[.026,.026]),bone:n+'Tip'});sweep('rubber',rings,n,'cables',8);
  }
 }else if(id==='loader'){
  wheels('rear-drive',[-.65,.55],.62,.3);H([0,.65,-.25],1.25,.68,1.55,'body','power');H([0,1.06,-.65],1.05,.27,.5,'body','power','rubber');
  for(const s of [-1,1]){H([s*.4,1.3,.63],.12,1.9,.17,'body','lift','steel');hose([[s*.36,.55,.55],[s*.36,1.9,.55],[s*.28,2.17,.58],[s*.28,1.1,.72]],'body','lift',.025);}
  J('carriage',[0,.7,.73]);H([0,.7,.75],1,.2,.18,'carriage','lift','steel');
  for(const s of [-1,1])shell([[s*.35,.85,.78],[s*.35,.22,.83],[s*.35,.19,1.2],[s*.35,.16,1.85]],[[.08,.07],[.08,.08],[.08,.055],[.06,.02]],'carriage','lift','steel');
 }else if(['scroller','display','unfinished'].includes(id)){
  const tall=id==='unfinished',h=tall?2.8:1.64,tag=id==='scroller'?'body':id==='display'?'joints':'memory',skin=id==='display'?'exterior':tag;
  torso(skin,h);J('head',[0,h+.08,.04]);head(skin,[0,h+.1,.04],'head');
  for(const s of [-1,1]){limb('leg'+(s<0?'L':'R'),[s*.11,h-.85,0],[s*.13,(h-.85)*.5,.02],[s*.13,.08,.06],id==='display'?'exterior':tag,'body',.085,id==='display'?'plastic':id==='scroller'?'fabric':'paint',id==='display'?'plastic':id==='scroller'?'fabric':'steel');if(['scroller','display'].includes(id))J('leg'+(s<0?'L':'R')+'Foot',[s*.13,.08,.06],'leg'+(s<0?'L':'R')+'Tip');H([s*.13,.06,.12],.14,.11,.3,'leg'+(s<0?'L':'R')+(['scroller','display'].includes(id)?'Foot':'Tip'),id==='display'?'exterior':tag,'rubber');
   limb('arm'+(s<0?'L':'R'),[s*.21,h-.15,0],[s*.28,h-.5,.08],[s*.17,h-.55,id==='scroller'?.35:.1],skin,'body',.06,id==='display'?'plastic':id==='scroller'?'fabric':'paint',id==='display'?'plastic':id==='scroller'?'skin':'steel');
  }
  if(id==='scroller'){sculptScrollerHands(api);H([0,h-.19,.32],.27,.38,.06,'head','screen','rubber');H([0,h-.19,.36],.23,.33,.015,'head','screen','optic');hose([[0,h+.1,.05],[0,h-.1,.2],[0,h-.3,.32]],'head','screen',.065);}
  if(id==='display'){sculptDisplayHands(api);sculptDisplayFrame(api);model.damageLayers={exterior:{hideOnFailure:true}};for(const s of [-1,1])R([s*.23,h-.3,0],[s*.23,h-.25,0],.08,'steel','body','joints');}
  if(tall){model.faces=model.faces.filter((f,i)=>Math.sin(i*.79)+Math.cos(i*.11)<1.35);for(const v of model.vertices)v.position[0]+=Math.sin(Math.floor(v.position[1]*13))* .026;}
 }else if(id==='compactor'){
  wheels('collector',[-.6,.5],.74,.26);H([0,1.0,-.3],1.5,1.45,.9,'body','shell');
  H([0,1.05,.2],1.2,1.1,.16,'body','shell','rubber');J('core',[0,1.12,.34]);H([0,1.12,.34],.65,.42,.12,'core','chamber','steel');
  for(const x of [-.22,0,.22])R([x,1.0,.42],[x,1.26,.42],.045,'steel','core','chamber');J('jaw',[0,.5,.35]);H([0,.6,.62],1.4,.2,.7,'jaw','shell','steel');teeth('jaw','shell',.72,.85,8,1);
  H([0,1.7,.52],1.4,.16,.5,'body','shell','steel');teeth('body','shell',1.62,.7,8);
  for(const s of [-1,1]){limb('collector'+s,[s*.65,1.4,0],[s*.95,1.1,.55],[s*.6,.8,1],'collector','body',.12);J('collector'+s+'Claw',[s*.6,.8,1],'collector'+s+'Tip');H([s*.6,.8,1],.2,.4,.22,'collector'+s+'Claw','collector','steel');}
 }else if(id==='conduit'){
  for(let n=0;n<7;n++){
   const z=-1.35+n*.45,b='segment'+n,tag=n<2?'rear-link':n>4?'front-link':'control';J(b,[0,.35,z],n?'segment'+(n-1):'body');
   shell([[0,.35,z-.18],[0,.35,z-.13],[0,.35,z+.12],[0,.35,z+.2]],[[.21,.2],[.28,.24],[.28,.24],[.19,.17]],b,tag);
   for(const s of [-1,1]){const wheel='wheel'+(s<0?'L':'R')+n;J('steer'+wheel,[s*.27,.12,z],b);J(wheel,[s*.27,.12,z],'steer'+wheel);R([s*.21,.12,z],[s*.33,.12,z],.1,'rubber',wheel,tag);H([s*.335,.12,z],.018,.13,.024,wheel,tag,'steel');hose([[s*.15,.5,z-.24],[s*.21,.58,z],[s*.15,.5,z+.23]],b,tag,.022);}
   if(n){
    const previous='segment'+(n-1),rings=[];
    for(let k=0;k<=6;k++){const blend=k/6,r=k%2?.165:.18;rings.push({...S([0,.35,z-.29+k*.02],[r,r],.85),weights:[[previous,1-blend],[b,blend]].filter(([,w])=>w>0)});}
    sweep('rubber',rings,b,tag,detail+4);
   }
  }limb('tool',[0,.4,1.5],[0,.55,1.75],[0,.25,1.9],'front-link','segment6',.07);
 }else if(id==='broadcaster'){
  sculptBroadcasterVocalSystem(api);
  H([0,.65,0],.6,.9,.55,'body','amplifier','rubber');wheels('amplifier',[-.2,.2],.35,.18);
  for(const s of [-1,1]){const n='speaker'+(s<0?'L':'R'),tag=s<0?'speaker-left':'speaker-right',y=1.6+(s>0?.4:0);J(n,[s*.32,y,0]);
   sweep('paint',[S([s*.32,y,-.15],[.12,.12],.4),S([s*.32,y,.15],[.2,.2],.4),S([s*.32,y,.4],[.33,.28],.4),S([s*.32,y,.43],[.3,.25],.4),S([s*.32,y,.1],[.12,.12],.4)].map(r=>({...r,tangent:[0,0,1]})),n,tag,detail+4);
   const cone='diaphragm'+(s<0?'L':'R');J(cone,[s*.32,y,.2],n);
   sweep('rubber',[S([s*.32,y,.32],[.265,.22],.65),S([s*.32,y,.30],[.245,.20],.65),S([s*.32,y,.17],[.065,.065],.85),S([s*.32,y,.205],[.035,.035],1),S([s*.32,y,.22],[.001,.001],1)].map(r=>({...r,tangent:[0,0,1]})),cone,tag,detail+8);
   sweep('rubber',[[s*.32,y,0],[s*.2,1.1,-.2],[s*.1,.6,-.2]].map((p,i)=>({...S(p,[.055,.055]),weights:[[n,1-i/2],['body',i/2]].filter(([,w])=>w>0)})),n,tag,8);
  }hose([[0,1.9,.1],[.1,1.5,.2],[.12,1.1,.3]],'body','amplifier',.03);R([.12,1.1,.3],[.12,.95,.3],.06,'steel','body','amplifier');
 }else if(id==='extinguisher'){
  sculptExtinguisherTracks(api);shell([[0,.45,0],[0,.8,-.05],[0,1.45,0],[0,1.72,.1]],[[.45,.4],[.55,.42],[.42,.32],[.28,.22]],'body','core');
  sculptExtinguisherTanks(api);
  limb('nozzle',[.35,1.5,.1],[.5,1.15,.55],[.15,1.25,.95],'nozzle','body',.1);sweep('steel',[[.95,.075],[1.02,.09],[1.22,.09],[1.25,.085],[1.25,.06],[1.04,.06]].map(([z,r])=>({...S([.15,1.25,z],[r,r]),tangent:[0,0,1]})),'nozzleTip','nozzle',detail+6);sweep('rubber',[[-.3,.9,-.4],[-.6,.6,.1],[.15,1.25,.95]].map((p,i)=>({...S(p,[.07,.07]),weights:[['body',1-i/2],['nozzleTip',i/2]].filter(([,w])=>w>0)})),'body','nozzle',8);
 }else if(id==='assembler'){
  wheels('core',[-.55,.55],.65,.22);sculptAssemblerChamber(api);
  for(const s of [-1,1]){const n=s<0?'fabricatorL':'fabricatorR',tag=s<0?'arm-left':'arm-right';limb(n,[s*.5,1.4,-.15],[s*.9,2,.2],[s*.4,1.4,.8],tag,'body',.12);

   for(let i=0;i<3;i++)H([s*.42,.7+i*.24,-.58],.25,.18,.15,'body','core','steel');
  }
  sculptAssemblerTools(api);
 }
}

export function animateRoster({id,model,joints,make,key,definition}){
 const limbs=Object.keys(joints).filter(n=>/^(strut|leg|arm|restraint|treatment|typing|collector|fabricator|boom|nozzle)/.test(n)&&!n.endsWith('Tip')&&!n.endsWith('Foot'));
 for(const clip of model.animations){
  if(clip.id.startsWith('attack-'))continue;
  for(let i=0;i<=16;i++){
   const t=clip.duration*i/16,s=Math.sin(i/16*Math.PI*2),walking=clip.id.includes('locomotion'),fall=clip.id==='defeat'?i/16:clip.id==='post-defeat'?1:0;
   key(clip.id,'body',t,[fall*.55,0,fall*.3],[0,-fall*.3,0]);
   if(joints.head)key(clip.id,'head',t,[id==='scroller'?.38:0,s*.12,0]);
   limbs.forEach((n,k)=>{const v=walking?s*(k%2?1:-1):s*.06;key(clip.id,n,t,[v*.28,0,0]);if(joints[n+'Tip'])key(clip.id,n+'Tip',t,[Math.max(0,-v)*.4,0,0]);});
   for(let n=0;n<7;n++)if(joints['segment'+n])key(clip.id,'segment'+n,t,[0,walking?Math.sin(i/16*Math.PI*2-n*.6)*.1:0,0]);
   for(const n of Object.keys(joints).filter(n=>n.startsWith('wheel')))key(clip.id,n,t,[walking?-i/16*Math.PI*2:0,0,0]);
  }
 }
 for(const attack of definition.attacks){
  const name='attack-'+attack.id,d=attack.anticipation+attack.active+attack.recovery;
  for(const [t,v]of [[0,0],[attack.anticipation*.8,-.25],[attack.anticipation,0],[attack.anticipation+attack.active*.5,1],[attack.anticipation+attack.active,.8],[d,0]]){
   key(name,'body',t,[v*.12,attack.id==='spin'?v*1.1:0,0]);
   for(const n of limbs)key(name,n,t,[-v*.55,attack.id.includes('sweep')?v*.45:0,0]);
   if(id==='extinguisher'&&['suppress','pressure-blast'].includes(attack.id)){key(name,'nozzle',t,[v*.08,0,0]);key(name,'nozzleTip',t,[-v*.08,0,0]);}
   if(joints.bucket)key(name,'bucket',t,[v*.5,0,0]);
   if(id==='excavator'&&attack.id==='overhead'){
    key(name,'body',t,[0,0,0]);
    for(const n of limbs.filter(n=>n.startsWith('strut')))key(name,n,t,[0,0,0]);
    key(name,'boom',t,[v*.6,0,0]);key(name,'boomTip',t,[v*.12,0,0]);key(name,'bucket',t,[-v*.3,0,0]);
   }
   if(joints.carriage)key(name,'carriage',t,[0,0,0],[0,attack.id==='lift'?v*.7:0,0]);
   if(joints.jaw)key(name,'jaw',t,[-v*.6,0,0]);
   for(let n=0;n<7;n++)if(joints['segment'+n])key(name,'segment'+n,t,[0,v*Math.sin(n*.7)*.15,0]);
  }
 }
}
