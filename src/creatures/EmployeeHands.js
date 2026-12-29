export function sculptEmployeeHands({joint,sweep,section:S,detail}){
 for(const side of [-1,1]){
  const parent='typing'+side+'Tip',hand='employeeHand'+side,x=side*.16;
  joint(hand,[x,1.155,.30],parent);
  sweep('skin',[[[x,1.155,.29],[.022,.018]],[[x,1.155,.32],[.037,.018]],[[x,1.153,.36],[.038,.016]],[[x,1.153,.372],[.032,.012]]].map(([p,r])=>S(p,r,.7)),hand,'power',detail+4);
  for(let i=0;i<4;i++){
   const fx=x+(i-1.5)*.018,z=.365,name='employeeFinger'+side+'_'+i,len=[.052,.065,.060,.045][i];joint(name,[fx,1.153,z],hand);
   sweep('skin',[[[fx,1.153,z],[.008,.009]],[[fx,1.151,z+len*.45],[.009,.009]],[[fx,1.144,z+len*.85],[.007,.007]],[[fx,1.140,z+len],[.004,.004]]].map(([p,r])=>S(p,r)),name,'power',8);
  }
  sweep('skin',[[[x-side*.025,1.15,.32],[.012,.012]],[[x-side*.044,1.145,.34],[.011,.011]],[[x-side*.052,1.14,.365],[.006,.006]]].map(([p,r])=>S(p,r)),hand,'power',8);
 }
}
export function bakeEmployeeTyping(model,{key}){
 // All seated reaction poses keep hands above the desk; the charge has its
 // separately authored, clearance-checked bracing motion.
 for(const clip of model.animations){
  if(clip.id==='attack-chair-charge')continue;
  for(const joint of model.joints.filter(j=>j.name.startsWith('typing')))delete clip.tracks[joint.id];
  for(const side of [-1,1])for(const time of [0,clip.duration]){key(clip.id,'typing'+side,time);key(clip.id,'typing'+side+'Tip',time);}
 }
 for(const name of ['idle','alternate-idle','dormant']){
  const clip=model.animations.find(c=>c.id===name);if(!clip)continue;
  // Keep the wrists on the keyboard while independent fingers lift and return.
  for(const joint of model.joints.filter(j=>j.name.startsWith('typing')))delete clip.tracks[joint.id];
  for(let n=0;n<=120;n++){
   const t=clip.duration*n/120;
   for(const side of [-1,1]){
    key(name,'typing'+side,t);key(name,'typing'+side+'Tip',t);
    for(let finger=0;finger<4;finger++){
     const phase=n/120*Math.PI*(name==='alternate-idle'?6:8)+finger*1.3+(side>0?1.7:0),lift=name==='dormant'?0:Math.max(0,Math.sin(phase))**2;
     key(name,'employeeFinger'+side+'_'+finger,t,[-.18*lift,0,0]);
    }
   }
  }
 }
}
