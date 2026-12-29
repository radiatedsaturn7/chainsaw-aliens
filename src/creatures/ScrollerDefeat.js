import {sampleAnimation,skinVertices} from '../model3d/ModelRig.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
// A screen-heavy humanoid loses its knees, rolls backward, then settles.
// Keep the same final pose in both clips and lift the actual skinned surface
// above the floor rather than assuming its head or hands fit a body capsule.
export function bakeScrollerDefeat(model,{key}){
 for(const name of ['defeat','post-defeat']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};
  const count=name==='post-defeat'?1:108;
  for(let i=0;i<=count;i++){
   const time=clip.duration*i/count,t=name==='post-defeat'?1.8:time;
   const fall=ease((t-.16)/.94),settle=ease((t-1.1)/.4),buckling=ease(t/.24)*(1-fall);
   const relax=ease((t-.5)/.9);
   const pitch=-Math.PI/2*fall,offset=[0,-.2*buckling-.65*fall,-.38*fall];
   key(name,'body',time,[pitch,0,.06*fall*(1-settle)],offset);
   key(name,'head',time,[.38*(1-fall)+.08*fall,0,0]);
   for(const side of ['L','R']){
    const sign=side==='L'?1:-1,knee=.65*buckling+(.34+(side==='L'?.12:0))*fall;
    key(name,'leg'+side,time,[-knee*.5,0,0]);
    key(name,'leg'+side+'Tip',time,[knee,0,0]);
    key(name,'leg'+side+'Foot',time,[-knee*.5,0,0]);
    key(name,'arm'+side,time,[-.28*buckling-.12*fall+.32*relax,0,-sign*.18*fall]);
    key(name,'arm'+side+'Tip',time,[.25*buckling+.12*fall+1.03*relax,0,0]);
   }
   let floor=Infinity;for(const v of skinVertices(model,sampleAnimation(model,name,time,{loop:false})))floor=Math.min(floor,v.position[1]);
   offset[1]+=.008-floor;key(name,'body',time,[pitch,0,.06*fall*(1-settle)],offset);
  }
 }
}
