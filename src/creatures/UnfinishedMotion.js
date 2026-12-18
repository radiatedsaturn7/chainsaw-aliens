const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function bakeUnfinishedMotion(model,{key,make}){
 make('vanish',.8,false);
 for(const name of ['idle','dormant','activation','vanish']){
  const clip=model.animations.find(c=>c.id===name);clip.tracks={};if(name==='activation')clip.duration=.6;
  for(let i=0;i<=60;i++){
   const time=clip.duration*i/60,emerging=name==='activation'?1-ease(time/.6):name==='vanish'?ease(time/.8):0;
   const watching=name==='idle'?Math.sin(i/60*Math.PI*2)*.018:0;
   key(name,'body',time,[0,0,0],[0,.05*emerging,0]);key(name,'head',time,[-.10*emerging,watching,0]);
   for(const side of ['L','R']){
    key(name,'arm'+side,time,[.15*emerging,0,0]);key(name,'arm'+side+'Tip',time,[.08*emerging,0,0]);
    key(name,'leg'+side,time);key(name,'leg'+side+'Tip',time);
   }
  }
 }
}
