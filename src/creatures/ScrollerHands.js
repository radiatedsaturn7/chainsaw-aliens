// Oversized, screen-worn human hands. Fingertips curl toward the palm; each
// finger's base stays inside the palm rather than becoming a detached segment.
export function sculptScrollerHands({joint,sweep,section:S,detail}){
 const add=(points,bone,segments=detail)=>sweep('skin',points.map(([p,r,weights])=>({...S(p,r,.9),...(weights?{weights}:{} )})),bone,'body',segments);
 for(const side of [-1,1]){
  const suffix=side<0?'L':'R',arm='arm'+suffix,hand=arm+'Hand',x=side*.17,y=1.09,z=.35;
  joint(hand,[x,y,z],arm+'Tip');
  add([[[x,y,z-.015],[.025,.022],[[arm+'Tip',.7],[hand,.3]]],[[x,y,z+.025],[.045,.023],[[arm+'Tip',.2],[hand,.8]]],[[x,y,z+.075],[.054,.024]],[[x,y,z+.105],[.047,.018]]],hand,detail+4);
  for(let i=0;i<4;i++){
   const fx=x+(i-1.5)*.027,fz=z+.095,length=[.078,.095,.088,.067][i],finger=arm+'Finger'+i;
   joint(finger,[fx,y,fz],hand);
   add([[[fx,y,fz-.012],[.014,.015],[[hand,.5],[finger,.5]]],[[fx,y,fz+.025],[.014,.014]],[[fx,y-.009,fz+length*.65],[.012,.012]],[[fx,y-.027,fz+length],[.009,.009]],[[fx,y-.031,fz+length+.006],[.001,.001]]],finger,8);
  }
  const thumb=arm+'Thumb',tx=x-side*.043;
  joint(thumb,[tx,y-.005,z+.035],hand);
  add([[[tx,y-.005,z+.025],[.019,.017],[[hand,.5],[thumb,.5]]],[[tx-side*.025,y-.012,z+.055],[.018,.015]],[[tx-side*.032,y-.025,z+.087],[.013,.012]],[[tx-side*.024,y-.037,z+.105],[.002,.002]]],thumb,8);
 }
}
export function bakeScrollerHands(model,definition,{key}){
 for(const clip of model.animations){
  const attack=definition.attacks.find(a=>'attack-'+a.id===clip.id);
  for(let i=0;i<=Math.ceil(clip.duration*30);i++){
   const time=Math.min(clip.duration,i/30),end=attack?attack.anticipation+attack.active:0;
   const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
   const close=attack&&['grab','lunge'].includes(attack.id)?ease((time-attack.anticipation)/.12)*(1-ease((time-end)/attack.recovery)):0;
   for(const side of ['L','R']){
    for(let finger=0;finger<4;finger++)key(clip.id,'arm'+side+'Finger'+finger,time,[(attack?.id==='grab'?.65:.25)*close*(1-finger*.06),0,0]);
    key(clip.id,'arm'+side+'Thumb',time,[.25*close,0,0]);
   }
  }
 }
}
