import {solveIK,setKeyframe} from '../model3d/ModelRig.js';
export function bakeExcavatorLanding(model,joints,{make,key}){
 make('falling',.6,true);make('landing',.55,false);
 model.animations.find(c=>c.id==='landing').events=[{time:0,type:'ground-impact'},{time:.55,type:'recovery-end'}];
 for(const name of ['falling','landing']){
  const duration=name==='falling'?.6:.55;
  for(let i=0;i<=Math.ceil(duration*60);i++){
   const time=Math.min(duration,i/60),p=time/duration;
   const compression=name==='landing'?Math.sin(Math.PI*Math.min(1,p/.35))*.10:0;
   const settle=name==='landing'&&p>.35?Math.sin((p-.35)/.65*Math.PI)*.025:0;
   const drop=compression+settle;
   key(name,'body',time,[0,0,0],[0,-drop,0]);key(name,'boom',time,[-.14-drop*.5,0,0]);key(name,'boomTip',time,[.12,0,0]);key(name,'bucket',time,[.12,0,0]);
   // Fixed foot targets absorb chassis compression through articulated struts.
   let pose={};const body=model.joints.find(j=>j.id===joints.body);pose[body.id]={position:body.position.map((v,a)=>v-(a===1?drop:0))};
   for(const j of model.joints.filter(j=>j.name.startsWith('strut')))pose[j.id]={rotation:[0,0,0,1]};
   for(const side of [-1,1])for(const z of [-.65,.55]){
    const n='strut'+(side<0?'L':'R')+(z<0?'0':'1');
    const lift=name==='falling'?.07:0;
    pose=solveIK(model,pose,joints[n+'Foot'],[side*1.08,.13+lift,z*1.4],{chainLength:2,iterations:32,tolerance:.0001});
   }
   for(const [id,transform]of Object.entries(pose))setKeyframe(model,name,id,time,transform);
  }
 }
}
