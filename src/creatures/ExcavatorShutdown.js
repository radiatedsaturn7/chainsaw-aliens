import {sampleAnimation,skinVertices,solveIK,setKeyframe} from '../model3d/ModelRig.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const floor=(model,pose)=>{let y=Infinity;for(const v of skinVertices(model,pose))y=Math.min(y,v.position[1]);return y;};
// Depressurize the support struts and lower the bucket onto the ground. Keep
// the four pad surfaces supported rather than rotating the entire chassis.
export function bakeExcavatorShutdown(model,joints,{key}){
 const feet=[];
 for(const side of [-1,1])for(const z of [-.65,.55]){
  const name='strut'+(side<0?'L':'R')+(z<0?'0':'1'),tip=joints[name+'Foot'];
  feet.push({name,target:[side*1.08,.13,z*1.4],mesh:{...model,vertices:model.vertices.filter(v=>v.position[1]<.2&&v.weights.some(w=>w.joint===tip&&w.weight>0))}});
 }
 const armIds=new Set(['boom','boomTip','bucket'].map(n=>joints[n])),arm={...model,vertices:model.vertices.filter(v=>v.weights.some(w=>armIds.has(w.joint)&&w.weight>0))};
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};const samples=name==='post-defeat'?1:60;
  for(let i=0;i<=samples;i++){
   const time=clip.duration*i/samples,t=name==='post-defeat'?1.8:time,settle=ease(t/1.2),drop=.14*settle;
   key(name,'body',time,[0,0,0],[0,-drop,0]);key(name,'boom',time);key(name,'boomTip',time,[.1*settle,0,0]);key(name,'bucket',time,[.12*settle,0,0]);
   for(const foot of feet){key(name,foot.name,time);key(name,foot.name+'Tip',time);key(name,foot.name+'Foot',time);}
   let pose=sampleAnimation(model,name,time,{loop:false});
   for(const foot of feet){
    const target=foot.target.slice();
    for(let pass=0;pass<4;pass++){
     pose=solveIK(model,pose,joints[foot.name+'Foot'],target,{chainLength:2,iterations:48,tolerance:.00001});
     target[1]+=.01-floor(foot.mesh,pose);
    }
   }
   for(const [id,transform]of Object.entries(pose))setKeyframe(model,name,id,time,transform);
   // Find the downward boom angle where the bucket first contacts the floor.
   let lo=-.3,hi=.55;
   for(let step=0;step<20;step++){
    const angle=(lo+hi)/2;key(name,'boom',time,[angle,0,0]);
    if(floor(arm,sampleAnimation(model,name,time,{loop:false}))<.012)hi=angle;else lo=angle;
   }
   key(name,'boom',time,[lo*ease((t-.15)/1.25),0,0]);
  }
 }
}
