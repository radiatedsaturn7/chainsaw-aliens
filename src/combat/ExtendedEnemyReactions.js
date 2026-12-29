import * as T from '../vendorBridge/three.js';
import {setKeyframe} from '../model3d/ModelRig.js';
import {EXTENDED_FINISHERS} from './ExtendedFinishers.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function addExtendedEnemyReactions(model){
 for(const f of EXTENDED_FINISHERS){
  const id='combat-'+f.id,duration=f.duration+3;model.animations.push({id,name:id,duration,fps:30,loop:false,tracks:{}});
  for(let i=0;i<=Math.ceil(duration*30);i++){
   const t=Math.min(duration,i/30),dead=ease((t-f.impact)/.65),struggle=(1-dead)*Math.sin(t*16)*.1;
   for(const j of model.joints){
    const pos=[...j.position],rot=[0,0,0],scale=[1,1,1],name=j.name;
    if(name==='chest')rot[0]=-.1+struggle;
    if(name==='head')rot[0]=-.1-struggle;
    if(/Arm/.test(name))rot[0]=-1+struggle*3;
    if(/Elbow/.test(name))rot[0]=-.45;
    if(/Knee/.test(name))rot[0]=-.12-Math.abs(struggle);
    if(f.id==='gut-rise'){if(name==='chest')rot[0]=-.25*ease(t/.3);if(name==='head')rot[0]=-.4*ease((t-.6)/.7);}
    if(['impale-snap-boot','cait-handoff-snap'].includes(f.id)&&name==='head'){
     const snap=ease((t-(f.id==='impale-snap-boot'?1.1:2.25))/.12);rot[1]=snap*.9;rot[2]=snap*.65;rot[0]=snap*.35;
    }
    if(f.id==='impale-snap-boot'&&t>=1.18){if(/Arm/.test(name))rot[0]=.15;if(/Elbow/.test(name))rot[0]=.1;if(name==='chest')rot[0]=-.12;}
    if(f.id==='own-arm'&&/^(leftArm|leftElbow|leftHand)$/.test(name)&&t>=.42)scale.fill(.001);
    if(f.id==='sweep-impale'){
     const fall=ease((t-.52)/.6);
     if(name==='body'){rot[0]=-1.48*fall;pos[1]=j.position[1]*(1-fall)+.22*fall;}
     if(/Leg/.test(name))rot[0]=.6*Math.sin(fall*Math.PI)*(name.startsWith('left')?1:-1);
     if(/Arm/.test(name))rot[0]=-.8*(1-fall)+.25*fall;
    }else if(dead>0){
     if(name==='body'){rot[0]=-1.48*dead;pos[1]=j.position[1]*(1-dead)+.22*dead;}
     if(/Arm/.test(name))rot[0]=.3*dead;
    }
    if(f.id==='rock-paper-scissors'&&t<f.impact){
     if(name==='chest'||name==='head')rot[0]=0;
     if(name==='rightArm')rot[0]=-1.15+(t>1.1&&t<2.75?Math.cos((t-1.25)*Math.PI*4)*.18:0);
     if(name==='rightElbow')rot[0]=-.55;
     if(name==='leftArm'||name==='leftElbow')rot[0]=0;
     // Zombie holds a closed rock; Rob opens paper on the reveal.
     if(/Finger/.test(name))rot[0]=1.5;
    }
    if((f.id.startsWith('cait-handoff')||f.caitStylized)&&t<1.7){if(/Leg/.test(name))rot[0]=Math.sin(t*18+(name.startsWith('left')?0:Math.PI))*.35;}
    if(f.caitStylized){
     // Keep facing Cait during the handoff; use compact silhouettes, no wounds.
     if(name==='body')rot[1]=0;
     if(f.id==='cait-wall-kick'&&t>=f.impact&&t<f.impact+.85&&name==='body'){rot[0]=-.35;pos[1]=j.position[1];}
     if(['cait-head-toss','cait-head-crush','cait-high-head-kick'].includes(f.id)&&name==='head'&&t>=f.impact)scale.fill(.001);
     if(f.id==='cait-arm-pull'&&/^(left|right)(Arm|Elbow|Hand|Finger)/.test(name)&&t>=f.impact)scale.fill(.001);
     if(['cait-chest-punch','cait-heart-pull'].includes(f.id)&&name==='chest')rot[0]=-.22*ease((t-1.85)/.17)*(1-dead);
    }
    if(f.id==='cait-chest-punch'){
     const fall=ease((t-f.withdrawEnd)/.65);
     if(name==='body'){rot[0]=-1.48*fall;pos[1]=j.position[1]*(1-fall)+.22*fall;}
     if(/Arm/.test(name))rot[0]=.25*fall;
    }
    if(f.id==='cait-chest-split'){
     if(name==='body'){rot[0]=0;pos[1]=j.position[1];if(t>=f.impact)scale.fill(.001);}
     if(name==='chest')rot[0]=-.12*ease((t-1.8)/.15);
    }
    if(f.id==='cait-overhead-split'){
     const lifted=ease((t-1.7)/.6);
     if(name==='body'){rot[0]=-Math.PI/2*lifted;pos[1]=j.position[1];if(t>=f.impact)scale.fill(.001);}
     if(name==='chest'||name==='head')rot[0]=0;
     if(/Leg/.test(name))rot[0]=Math.sin(t*13+(name.startsWith('left')?0:Math.PI))*.15*lifted;
    }
    if(f.id==='cait-flying-mount'){
     const fall=ease((t-f.kickAt)/.45);
     if(name==='body'){rot[0]=-1.48*fall;pos[1]=j.position[1]*(1-fall)+.22*fall;}
     if(name==='chest'||name==='head')rot[0]=0;
     if(name==='head'){const pulse=f.punchTimes.reduce((v,hit)=>v+Math.max(0,1-Math.abs(t-hit)/.1),0);rot[0]=pulse*.15;if(t>=f.impact)scale.fill(.001);}
    }
    if(f.id==='cait-knee-stomp'){
     const fall=ease((t-f.kneeAt)/.65);
     if(name==='body'){rot[0]=1.48*fall;pos[1]=j.position[1]*(1-fall)+.22*fall;}
     if(name==='chest'||name==='head')rot[0]=0;
     if(name==='rightKnee')rot[0]=-.8*ease((t-f.kneeAt)/.15)*(1-fall*.5);
     if(name==='head'&&t>=f.impact)scale.fill(.001);
    }
    setKeyframe(model,id,j.id,t,{position:pos,rotation:new T.Quaternion().setFromEuler(new T.Euler(...rot)).toArray(),scale});
   }
  }
 }
 return model;
}
// Preserve the lower body while opening only the torso around the stomach cut.
export function finishUpperSplit(model){
 model.name=model.name.replace(/-vertical$/,'-upper-split');
 const pivot=1.0,root={id:'split-pelvis',name:'intact-lower-body',parent:null,position:[0,pivot,0],rotation:[0,0,0,1],scale:[1,1,1]};
 model.joints.push(root);
 for(const j of model.joints.slice(0,2))j.position=[0,pivot,0];
 for(const v of model.vertices){const w=ease((v.position[1]-pivot)/.22);v.weights=w===0?[{joint:root.id,weight:1}]:[{joint:v.weights[0].joint,weight:w},{joint:root.id,weight:1-w}];}
 const vertices=new Map(model.vertices.map(v=>[v.id,v]));
 model.faces=model.faces.filter(f=>f.material!=='combat-cut'||f.vertices.some(id=>vertices.get(id).position[1]>pivot));
 model.animations=[{id:'combat-death',name:'Stomach-up split',duration:3.5,fps:30,loop:false,tracks:{}}];
 for(const t of [0,.15,.4,.8,1.2,2.8,3.5])for(let i=0;i<3;i++){
  const j=model.joints[i],fall=ease((t-.3)/.9),open=ease(t/.45),side=i===0?-1:1;
  setKeyframe(model,'combat-death',j.id,t,{position:[i<2?side*.10*open:0,pivot-.65*fall,i<2?side*.22*open:0],rotation:new T.Quaternion().setFromEuler(new T.Euler(-1.2*fall+(i<2?side*.35*open:0),0,i<2?-side*.3*open:0)).toArray()});
 }
 return model;
}
export function severedHuskArm(source){
 const ids=new Set(source.joints.filter(j=>/^left(Arm|Elbow|Hand|Finger)/.test(j.name)).map(j=>j.id));
 const vertices=new Map(source.vertices.map(v=>[v.id,v]));
 const faces=source.faces.filter(f=>f.vertices.every(id=>vertices.get(id).weights?.some(w=>ids.has(w.joint)&&w.weight>.4)));
 const used=new Set(faces.flatMap(f=>f.vertices));
 return {...source,name:source.name+'-severed-arm',animations:[],joints:[],faces,vertices:source.vertices.filter(v=>used.has(v.id)).map(v=>({...v,weights:[],position:[v.position[0]+.235,v.position[1]-1.44,v.position[2]+.025]}))};
}
